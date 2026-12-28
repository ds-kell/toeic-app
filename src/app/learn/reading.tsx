import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, Fragment, useRef, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Choice, close, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { Button, Card, Pill, T } from '@/components/ui';
import { TappableText, WordSheet } from '@/components/WordLookup';
import { LETTERS } from '@/data/grammar';
import { nextSet, READING_BY_ID, setLabel, type ReadingSet } from '@/data/reading';
import { haptic } from '@/lib/feedback';
import { useStore, XP } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

/** Một đoạn văn: chữ chạm được để tra nghĩa, chỗ trống [131] và vị trí chèn [1]–[4] được tô màu. */
function Paragraph({ text, set, current, answers, onWord }: { text: string; set: ReadingSet; current: number; answers: (number | null)[]; onWord: (w: string) => void }) {
  const c = useColors();
  const parts = text.split(/\[(\d+)\]/);
  return (
    <T style={{ fontSize: 16, lineHeight: 25 }}>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <TappableText key={i} text={p} onWord={onWord} />;
        const n = Number(p);
        const qi = set.questions.findIndex((q) => q.num === n && !q.q);
        if (qi < 0) {
          // Vị trí chèn câu của Part 7
          return (
            <T key={i} style={{ fontSize: 16, fontWeight: '800' }} color={c.fire}>
              {` [${p}] `}
            </T>
          );
        }
        const q = set.questions[qi];
        const picked = answers[qi];
        if (picked !== null && picked !== undefined) {
          return (
            <T key={i} style={{ fontSize: 16, fontWeight: '800' }} color={picked === q.answer ? c.good : c.bad}>
              {` ${q.options[q.answer]} `}
            </T>
          );
        }
        return (
          <T key={i} style={{ fontSize: 16, fontWeight: '800', backgroundColor: qi === current ? c.primarySoft : undefined }} color={qi === current ? c.primary : c.sub}>
            {` (${n}) _______ `}
          </T>
        );
      })}
    </T>
  );
}

export default function Reading() {
  const c = useColors();
  const params = useLocalSearchParams<{ set?: string; part?: string }>();
  const { state, answerReading, finishReading } = useStore();
  const [set] = useState(() => (params.set ? READING_BY_ID[params.set] : nextSet(params.part === '6' ? 6 : 7, state.reading)));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => set?.questions.map(() => null) ?? []);
  const [lookup, setLookup] = useState<string | null>(null);
  const qScroll = useRef<ComponentRef<typeof ScrollView>>(null);

  if (!set) {
    return <SessionDone icon="book" color={c.sub} title="Chưa có bài đọc" lines={['Không tìm thấy bài đọc này.']} />;
  }

  const total = set.questions.length;
  const score = answers.filter((a, k) => a === set.questions[k].answer).length;

  if (i >= total) {
    const pct = Math.round((score / total) * 100);
    const next = nextSet(set.part, { ...state.reading, [set.id]: true }, set.id);
    return (
      <SessionDone
        icon={pct >= 80 ? 'trophy' : pct >= 50 ? 'star' : 'bolt'}
        color={pct >= 80 ? c.gold : pct >= 50 ? c.primary : c.fire}
        title={pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Khá tốt!' : 'Cố lên!'}
        lines={[`Part ${set.part} · ${set.source}`, `Đúng ${score}/${total} câu (${pct}%)`, `+${score * XP.correct + (total - score) * XP.wrong} XP`]}
        actions={
          <>
            {next ? <Button title="Bài tiếp theo" icon="play" onPress={() => router.replace(`/learn/reading?set=${next.id}`)} /> : null}
            <Button title="Hoàn thành" variant="soft" onPress={close} />
          </>
        }
      />
    );
  }

  const q = set.questions[i];
  const picked = answers[i];
  const answered = picked !== null;
  const ok = picked === q.answer;

  const pick = (k: number) => {
    if (answered) return setLookup(q.options[k].split(/\s+/).length === 1 ? q.options[k] : null);
    const right = k === q.answer;
    if (right) haptic.success();
    else haptic.error();
    setAnswers((a) => a.map((x, j) => (j === i ? k : x)));
    answerReading(right);
    if (i + 1 === total) finishReading(set.id, score + (right ? 1 : 0), total);
  };

  return (
    <LearnShell
      leaveNote="Bài đọc này chưa làm xong, lần sau phải làm lại từ câu đầu."
      progress={(i + (answered ? 1 : 0)) / total}
      right={<T kind="sub">{`${i + 1}/${total}`}</T>}
      footer={
        answered ? (
          <FeedbackBar
            ok={ok}
            title={ok ? 'Chính xác!' : `Đáp án: ${LETTERS[q.answer]}. ${q.options[q.answer]}`}
            detail={q.explain}
            nextLabel={i + 1 < total ? 'Câu tiếp theo' : 'Xem kết quả'}
            onNext={() => {
              setI((x) => x + 1);
              qScroll.current?.scrollTo({ y: 0, animated: false });
            }}
          />
        ) : null
      }
    >
      {/* Nửa trên: bài đọc */}
      <ScrollView style={{ flex: 1.2 }} contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          <Pill label={`Part ${set.part}`} />
          <Pill label={set.source} color={c.fire} bg={c.warnSoft} />
          <Pill label={setLabel(set)} color={c.sub} bg={c.card} />
        </View>
        {set.docs.map((doc, d) => (
          <Card key={d} style={{ gap: space.sm }}>
            {doc.map((p, k) => (
              <Paragraph key={k} text={p} set={set} current={i} answers={answers} onWord={setLookup} />
            ))}
          </Card>
        ))}
        <T kind="sub" center style={{ fontSize: 12 }}>
          Chạm vào từ bất kỳ để xem nghĩa
        </T>
      </ScrollView>

      {/* Nửa dưới: câu hỏi hiện tại */}
      <View style={{ height: 1, backgroundColor: c.line }} />
      <ScrollView ref={qScroll} style={{ flex: 1 }} contentContainerStyle={{ padding: space.lg, gap: space.sm }}>
        <T kind="caption" color={c.primary}>{`CÂU ${q.num}`}</T>
        {q.q ? (
          <T kind="h2" style={{ lineHeight: 24 }}>
            <TappableText text={q.q} onWord={setLookup} />
          </T>
        ) : null}
        {q.options.map((opt, k) => (
          <Fragment key={k}>
            <Choice
              letter={LETTERS[k]}
              label={opt}
              state={!answered ? 'idle' : k === q.answer ? 'right' : k === picked ? 'wrong' : 'dim'}
              onPress={() => pick(k)}
            />
          </Fragment>
        ))}
        {answered ? (
          <View style={{ backgroundColor: c.primarySoft, borderRadius: radius.md, padding: space.md, gap: 4 }}>
            <T kind="caption" color={c.primary}>
              BẢN DỊCH
            </T>
            <T>{q.vi}</T>
          </View>
        ) : null}
      </ScrollView>
      <WordSheet word={lookup} onClose={() => setLookup(null)} />
    </LearnShell>
  );
}
