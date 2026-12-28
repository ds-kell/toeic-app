import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Choice, close, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { Graphic, PlayerBar, Transcript } from '@/components/Listening';
import { Button, Card, Pill, T } from '@/components/ui';
import { WordSheet } from '@/components/WordLookup';
import { LETTERS } from '@/data/grammar';
import { PART2_GROUPS, type ListeningQA, type ListeningTalk } from '@/data/listening';
import { haptic } from '@/lib/feedback';
import { nextTalk, pickPart2, talksOf, useListeningPlayer } from '@/lib/listening';
import { useStore, XP } from '@/lib/store';
import { space, useColors } from '@/theme';

const WHO: Record<string, string> = { W: 'NỮ', M: 'NAM', W2: 'NỮ 2', M2: 'NAM 2' };

export default function Listening() {
  const params = useLocalSearchParams<{ part?: string; group?: string; set?: string }>();
  return params.part === '3' || params.part === '4' ? (
    <TalkSession key={params.set ?? params.part} part={params.part === '3' ? 3 : 4} set={params.set} />
  ) : (
    <QASession group={params.group} />
  );
}

function Result({ part, score, total, next }: { part: number; score: number; total: number; next?: { title: string; go: () => void } }) {
  const c = useColors();
  const pct = Math.round((score / total) * 100);
  return (
    <SessionDone
      icon={pct >= 80 ? 'trophy' : pct >= 50 ? 'star' : 'bolt'}
      color={pct >= 80 ? c.gold : pct >= 50 ? c.primary : c.fire}
      title={pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Khá tốt!' : 'Cố lên!'}
      lines={[`Listening Part ${part}`, `Đúng ${score}/${total} câu (${pct}%)`, `+${score * XP.correct + (total - score) * XP.wrong} XP`]}
      actions={
        <>
          {next ? <Button title={next.title} icon="play" onPress={next.go} /> : null}
          <Button title="Hoàn thành" variant="soft" onPress={close} />
        </>
      }
    />
  );
}

// ---------- Part 2 ----------

function QASession({ group }: { group?: string }) {
  const { state, finishListening } = useStore();
  // Chốt danh sách câu khi mở phiên, không tính lại khi state đổi
  const [items, setItems] = useState(() => pickPart2(state.listening, group));
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [rate, setRate] = useState(1);
  const c = useColors();

  if (!items.length) return <SessionDone icon="headphones" color={c.sub} title="Chưa có câu nào" lines={['Không tìm thấy dạng câu hỏi này.']} />;
  if (i >= items.length) {
    const again = () => {
      setItems(pickPart2(state.listening, group));
      setI(0);
      setScore(0);
    };
    return <Result part={2} score={score} total={items.length} next={{ title: 'Luyện tiếp', go: again }} />;
  }
  return (
    <QAQuestion
      key={items[i].id}
      item={items[i]}
      index={i}
      total={items.length}
      rate={rate}
      onRate={setRate}
      onAnswer={(ok) => {
        finishListening(items[i].id, ok ? 1 : 0, 1);
        if (ok) setScore((s) => s + 1);
      }}
      onNext={() => setI((x) => x + 1)}
    />
  );
}

function QAQuestion({
  item,
  index,
  total,
  rate,
  onRate,
  onAnswer,
  onNext,
}: {
  item: ListeningQA;
  index: number;
  total: number;
  rate: number;
  onRate: (r: number) => void;
  onAnswer: (ok: boolean) => void;
  onNext: () => void;
}) {
  const c = useColors();
  const player = useListeningPlayer(item.id, rate, true);
  const [picked, setPicked] = useState<number | null>(null);
  const [lookup, setLookup] = useState<string | null>(null);
  const answered = picked !== null;
  const ok = picked === item.answer;

  const pick = (k: number) => {
    player.pause();
    setPicked(k);
    if (k === item.answer) haptic.success();
    else haptic.error();
    onAnswer(k === item.answer);
  };

  return (
    <LearnShell
      leaveNote="Các câu đã trả lời vẫn được ghi nhận, nhưng lần sau sẽ là một lượt luyện mới."
      progress={(index + (answered ? 1 : 0)) / total}
      right={<T kind="sub">{`${index + 1}/${total}`}</T>}
      footer={
        answered ? (
          <FeedbackBar
            ok={ok}
            title={ok ? 'Chính xác!' : `Đáp án: ${LETTERS[item.answer]}`}
            detail={item.explain}
            nextLabel={index + 1 < total ? 'Câu tiếp theo' : 'Xem kết quả'}
            onNext={onNext}
          />
        ) : null
      }
    >
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <T kind="title">Nghe và chọn câu đáp</T>
        <PlayerBar player={player} rate={rate} onRate={onRate} />
        {answered ? (
          <>
            <Pill label={PART2_GROUPS.find((g) => g.id === item.group)?.name ?? ''} />
            <Transcript
              player={player}
              onWord={setLookup}
              lines={[
                { label: 'CÂU HỎI', en: item.q, vi: item.vi },
                ...item.options.map((o, k) => ({
                  label: `${LETTERS[k]}${k === item.answer ? ' · ĐÁP ÁN ĐÚNG' : k === picked ? ' · BẠN CHỌN' : ''}`,
                  en: o,
                  vi: k === item.answer ? item.answerVi : undefined,
                  color: k === item.answer ? c.good : k === picked ? c.bad : c.sub,
                })),
              ]}
            />
          </>
        ) : (
          item.options.map((_, k) => <Choice key={k} big letter={LETTERS[k]} label={`Câu đáp ${LETTERS[k]}`} state="idle" onPress={() => pick(k)} />)
        )}
      </ScrollView>
      <WordSheet word={lookup} onClose={() => setLookup(null)} />
    </LearnShell>
  );
}

// ---------- Part 3, 4 ----------

function TalkSession({ part, set }: { part: 3 | 4; set?: string }) {
  const c = useColors();
  const { state } = useStore();
  const [talk, setTalk] = useState(() => (set ? talksOf(part).find((x) => x.id === set) : nextTalk(part, state.listening)));
  const [rate, setRate] = useState(1);
  const [result, setResult] = useState<number | null>(null);

  if (!talk) return <SessionDone icon="headphones" color={c.sub} title="Chưa có bài nghe" lines={['Không tìm thấy bài nghe này.']} />;
  if (result !== null) {
    const next = nextTalk(part, state.listening, talk.id);
    const go = () => {
      setTalk(next);
      setResult(null);
    };
    return <Result part={part} score={result} total={talk.questions.length} next={next ? { title: 'Bài tiếp theo', go } : undefined} />;
  }
  return <Talk key={talk.id} part={part} talk={talk} rate={rate} onRate={setRate} onDone={setResult} />;
}

function Talk({ part, talk, rate, onRate, onDone }: { part: 3 | 4; talk: ListeningTalk; rate: number; onRate: (r: number) => void; onDone: (score: number) => void }) {
  const c = useColors();
  const { finishListening } = useStore();
  const player = useListeningPlayer(talk.id, rate, false);
  const [picks, setPicks] = useState<(number | null)[]>(() => talk.questions.map(() => null));
  const [checked, setChecked] = useState(false);
  const [lookup, setLookup] = useState<string | null>(null);
  const count = picks.filter((p) => p !== null).length;
  const total = talk.questions.length;
  const score = talk.questions.filter((q, i) => picks[i] === q.answer).length;

  const check = () => {
    player.pause();
    setChecked(true);
    if (score === total) haptic.success();
    else haptic.error();
    finishListening(talk.id, score, total);
  };

  return (
    <LearnShell
      leaveNote="Bài nghe này chưa làm xong, lần sau phải làm lại từ đầu."
      progress={count / total}
      right={<T kind="sub">{`${count}/${total}`}</T>}
      footer={
        checked ? (
          <Button title={`Đúng ${score}/${total} · Tiếp tục`} onPress={() => onDone(score)} />
        ) : (
          <Button title={count < total ? `Còn ${total - count} câu chưa chọn` : 'Kiểm tra'} disabled={count < total} onPress={check} />
        )
      }
    >
      {/* Thanh phát đứng yên, câu hỏi cuộn bên dưới */}
      <View style={{ paddingHorizontal: space.lg, paddingBottom: space.sm, gap: space.sm }}>
        <PlayerBar player={player} rate={rate} onRate={onRate} />
      </View>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingTop: space.sm, gap: space.lg }}>
        <View style={{ gap: 4 }}>
          <Pill label={`Part ${part}`} />
          {/* Tên bài lộ nội dung nên chỉ hiện sau khi làm xong */}
          <T kind="title">{checked ? talk.title : part === 3 ? 'Nghe hội thoại' : 'Nghe bài nói'}</T>
          {checked ? null : <T kind="sub">Đọc lướt 3 câu hỏi trước, rồi bấm nghe.</T>}
        </View>
        {talk.graphic ? <Graphic graphic={talk.graphic} /> : null}
        {talk.questions.map((q, i) => (
          <View key={i} style={{ gap: space.sm }}>
            <T kind="h2" style={{ lineHeight: 24 }}>{`${i + 1}. ${q.q}`}</T>
            {checked ? <T kind="sub">{q.vi}</T> : null}
            {q.options.map((o, k) => (
              <Choice
                key={k}
                letter={LETTERS[k]}
                label={o}
                state={!checked ? (picks[i] === k ? 'selected' : 'idle') : k === q.answer ? 'right' : k === picks[i] ? 'wrong' : 'dim'}
                onPress={() => {
                  haptic.tap();
                  setPicks((p) => p.map((x, j) => (j === i ? k : x)));
                }}
              />
            ))}
            {checked ? (
              <Card tone={picks[i] === q.answer ? 'good' : 'bad'} style={{ padding: space.md }}>
                <T>{q.explain}</T>
              </Card>
            ) : null}
          </View>
        ))}
        {checked ? (
          <View style={{ gap: space.sm }}>
            <T kind="h2">Lời thoại</T>
            <Transcript
              player={player}
              onWord={setLookup}
              lines={talk.lines.map((l) => ({ label: WHO[l.who] ?? l.who, en: l.en, vi: l.vi, color: l.who.startsWith('W') ? c.purple : c.primary }))}
            />
          </View>
        ) : null}
      </ScrollView>
      <WordSheet word={lookup} onClose={() => setLookup(null)} />
    </LearnShell>
  );
}
