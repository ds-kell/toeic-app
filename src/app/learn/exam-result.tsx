import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ExamDocs, ExamPicture } from '@/components/Exam';
import { Glow } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Choice, close, SessionDone } from '@/components/learn';
import { Graphic, PlayerBar, Transcript, type TranscriptLine } from '@/components/Listening';
import { Button, Card, Progress, SectionTitle, Segmented, T } from '@/components/ui';
import { WordSheet } from '@/components/WordLookup';
import { LETTERS, TOPIC_NAME } from '@/data/grammar';
import { PART2_GROUPS } from '@/data/listening';
import { isListening, mockTest, PART_NAME, PARTS, type MockGroup, type MockTest, type Part } from '@/data/mock';
import { estimateTotal, mmss, sumParts, type ExamResult } from '@/lib/exam';
import { useListeningPlayer } from '@/lib/listening';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

const WEAK = 0.7;
const range = ([a, b]: [number, number]) => `${a}–${b}`;

export default function ExamResultScreen() {
  const c = useColors();
  const { state } = useStore();
  const params = useLocalSearchParams<{ at?: string }>();
  const result = state.exams.find((r) => r.at === Number(params.at));
  if (!result) return <SessionDone icon="timer" color={c.sub} title="Không tìm thấy kết quả" lines={['Kết quả này không còn trong máy.']} />;
  return <Report result={result} test={mockTest(result.test)} />;
}

function Report({ result, test }: { result: ExamResult; test?: MockTest }) {
  const c = useColors();
  const [show, setShow] = useState<'wrong' | 'all'>('wrong');
  const [open, setOpen] = useState<string | null>(null);
  const [lookup, setLookup] = useState<string | null>(null);
  const est = estimateTotal(result);
  const [ok, n] = sumParts(result, PARTS);
  const blank = n - Object.keys(result.answers).length;
  const parts = PARTS.filter((p) => result.parts[p]);
  const ratio = (p: Part) => result.parts[p]![0] / result.parts[p]![1];
  const color = (x: number) => (x >= 0.8 ? c.good : x >= 0.5 ? c.warn : c.bad);
  const weak = parts.filter((p) => ratio(p) < WEAK).sort((a, b) => ratio(a) - ratio(b));

  const missed = (g: MockGroup) => g.questions.filter((q) => result.answers[q.num] !== q.answer).length;
  /** Dạng câu / chủ điểm sai nhiều nhất trong phần này */
  const worstTopic = (part: Part) => {
    const count = new Map<string, number>();
    for (const g of test?.groups ?? []) if (g.part === part && g.topic && missed(g)) count.set(g.topic, (count.get(g.topic) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1])[0]?.[0];
  };
  const practice = (part: Part): { title: string; go: () => void } => {
    const topic = worstTopic(part);
    if (part === 1) {
      const first = test?.groups.find((g) => g.part === 1 && missed(g));
      return { title: 'Xem lại tranh làm sai', go: () => (setShow('wrong'), setOpen(first?.id ?? null)) };
    }
    if (part === 2) {
      const name = PART2_GROUPS.find((g) => g.id === topic)?.name;
      return { title: name ? `Luyện "${name}"` : 'Luyện Part 2', go: () => router.push(topic ? `/learn/listening?part=2&group=${topic}` : '/learn/listening?part=2') };
    }
    if (part <= 4) return { title: `Luyện Part ${part}`, go: () => router.push(`/learn/listening?part=${part}`) };
    if (part === 5) return { title: topic ? `Luyện "${TOPIC_NAME[topic]}"` : 'Luyện Part 5', go: () => router.push(topic ? `/learn/quiz?src=topic&topic=${topic}` : '/learn/quiz?src=mix') };
    return { title: `Luyện Part ${part}`, go: () => router.push(`/learn/reading?part=${part}`) };
  };
  const groups = (test?.groups ?? []).filter((g) => show === 'all' || missed(g));

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <Glow />
        <Card ring style={{ gap: space.md }}>
          <View style={{ gap: 2 }}>
            <T kind="sub" center>
              Điểm ước lượng, không chính thức
            </T>
            <T kind="hero" center>
              {range(est.total)}
            </T>
            <T kind="sub" center>
              {`trên thang ${est.max}`}
            </T>
          </View>
          <View style={{ flexDirection: 'row' }}>
            {([['Nghe', est.listening, [1, 2, 3, 4]], ['Đọc', est.reading, [5, 6, 7]]] as const).map(([name, e, ps]) => e && (
              <View key={name} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
                <T kind="h2">{range(e)}</T>
                <T kind="sub">{`${name} · đúng ${sumParts(result, [...ps]).join('/')}`}</T>
              </View>
            ))}
          </View>
          <T kind="sub" center>
            {`${test?.title ?? 'Đề đã gỡ'} · đúng ${ok}/${n} · làm trong ${mmss(result.seconds)}${blank ? ` · bỏ trống ${blank}` : ''}${result.pauses ? ` · tạm dừng ${result.pauses} lần` : ''}${result.timedOut ? ' · hết giờ' : ''}`}
          </T>
        </Card>
        <T kind="sub">
          {test && !test.full
            ? 'Đề rút gọn có ít câu nên khoảng điểm rất rộng, chỉ để tham khảo. App tự quy đổi từ tỉ lệ câu đúng, không dùng bảng điểm của ETS.'
            : 'App tự quy đổi từ tỉ lệ câu đúng, không dùng bảng điểm của ETS. Điểm thi thật có thể nằm ngoài khoảng này.'}
        </T>

        <SectionTitle>Theo từng phần</SectionTitle>
        <Card style={{ gap: space.md }}>
          {parts.map((p) => (
            <View key={p} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T style={{ flex: 1 }}>{`Part ${p} · ${PART_NAME[p]}`}</T>
                <T kind="sub" style={{ fontWeight: '700' }}>
                  {result.parts[p]!.join('/')}
                </T>
              </View>
              <Progress value={ratio(p)} height={5} color={color(ratio(p))} />
            </View>
          ))}
        </Card>

        {weak.length ? <SectionTitle>Nên luyện thêm</SectionTitle> : null}
        {weak.slice(0, 3).map((p) => {
          const x = practice(p);
          return (
            <Card key={p} style={{ gap: space.sm }}>
              <T kind="h2">{`Part ${p} · ${PART_NAME[p]}`}</T>
              <T kind="sub">{`Đúng ${result.parts[p]!.join('/')} câu`}</T>
              <Button small variant="soft" icon={p === 1 ? 'search' : isListening({ part: p } as MockGroup) ? 'headphones' : 'pencil'} title={x.title} onPress={x.go} />
            </Card>
          );
        })}

        {test ? (
          <>
            <SectionTitle>Xem lại bài làm</SectionTitle>
            <Segmented<'wrong' | 'all'>
              value={show}
              onChange={setShow}
              options={[
                { value: 'wrong', label: `Câu sai (${n - ok})` },
                { value: 'all', label: `Tất cả (${n})` },
              ]}
            />
            {groups.length ? null : <T center>Không có câu nào sai.</T>}
            {groups.map((g) => (
              <ReviewCard key={g.id} group={g} answers={result.answers} missed={missed(g)} open={open === g.id} onToggle={() => setOpen(open === g.id ? null : g.id)} onWord={setLookup} />
            ))}
          </>
        ) : null}
      </ScrollView>
      <View style={{ padding: space.lg, paddingTop: space.sm }}>
        <Button title="Xong" onPress={close} />
      </View>
      <WordSheet word={lookup} onClose={() => setLookup(null)} />
    </SafeAreaView>
  );
}

type Answers = Record<number, number>;

function ReviewCard({ group, answers, missed, open, onToggle, onWord }: { group: MockGroup; answers: Answers; missed: number; open: boolean; onToggle: () => void; onWord: (w: string) => void }) {
  const c = useColors();
  const nums = group.questions.map((q) => q.num);
  const label = nums.length > 1 ? `Câu ${nums[0]}–${nums.at(-1)}` : `Câu ${nums[0]}`;
  const [first] = group.questions;
  const hint = group.title ?? (group.part === 1 ? 'Tranh' : group.docs ? group.docs[0][0] : first.q);
  return (
    <View style={{ gap: space.sm }}>
      <Card onPress={onToggle} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
        <Icon name={missed ? 'cross' : 'check'} size={20} color={missed ? c.bad : c.good} />
        <View style={{ flex: 1 }}>
          <T kind="h2" style={{ fontSize: 15 }}>{`${label} · Part ${group.part}${missed && nums.length > 1 ? ` · sai ${missed}` : ''}`}</T>
          <T kind="sub" numberOfLines={1}>
            {hint ?? ''}
          </T>
        </View>
        <Icon name="chevron" size={14} color={c.sub} style={{ transform: [{ rotate: open ? '90deg' : '0deg' }] }} />
      </Card>
      {open ? (
        <View style={{ gap: space.md, paddingBottom: space.md }}>
          <ExamPicture group={group} />
          {isListening(group) ? <ReviewAudio group={group} answers={answers} onWord={onWord} /> : null}
          {group.docs ? <ExamDocs group={group} answers={answers} review onWord={onWord} /> : null}
          {group.graphic ? <Graphic graphic={group.graphic} /> : null}
          {group.questions.map((q) => (
            <View key={q.num} style={{ gap: space.sm }}>
              {group.part > 2 ? (
                <>
                  <T kind="h2" style={{ lineHeight: 24 }}>{`${q.num}. ${q.q ?? ''}`}</T>
                  {q.vi ? <T kind="sub">{q.vi}</T> : null}
                  {q.options.map((o, k) => (
                    <Choice key={k} letter={LETTERS[k]} label={o} state={k === q.answer ? 'right' : k === answers[q.num] ? 'wrong' : 'dim'} onPress={() => {}} />
                  ))}
                </>
              ) : null}
              <Card tone={answers[q.num] === q.answer ? 'good' : 'bad'} style={{ padding: space.md, gap: 4 }}>
                {answers[q.num] === undefined ? <T style={{ fontWeight: '700' }}>Bỏ trống</T> : null}
                <T>{q.explain}</T>
              </Card>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const WHO: Record<string, string> = { W: 'NỮ', M: 'NAM', W2: 'NỮ 2', M2: 'NAM 2' };

function ReviewAudio({ group, answers, onWord }: { group: MockGroup; answers: Answers; onWord: (w: string) => void }) {
  const c = useColors();
  const [rate, setRate] = useState(1);
  const player = useListeningPlayer(group.id, rate, false);
  const [q] = group.questions;
  const spoken: TranscriptLine[] = q.options.map((en, k) => ({
    label: `${LETTERS[k]}${k === q.answer ? ' · ĐÁP ÁN ĐÚNG' : k === answers[q.num] ? ' · BẠN CHỌN' : ''}`,
    en,
    vi: q.optionsVi?.[k] || undefined,
    color: k === q.answer ? c.good : k === answers[q.num] ? c.bad : c.sub,
  }));
  const lines: TranscriptLine[] = group.lines
    ? group.lines.map((l) => ({ label: WHO[l.who] ?? l.who, en: l.en, vi: l.vi, color: l.who.startsWith('W') ? c.purple : c.primary }))
    : group.part === 2
      ? [{ label: 'CÂU HỎI', en: q.q ?? '', vi: q.vi }, ...spoken]
      : spoken;
  return (
    <>
      <PlayerBar player={player} rate={rate} onRate={setRate} />
      <Transcript lines={lines} player={player} onWord={onWord} />
    </>
  );
}
