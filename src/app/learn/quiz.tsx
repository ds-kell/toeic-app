import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Choice, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { Card, Pill, T } from '@/components/ui';
import { TappableText, WordSheet } from '@/components/WordLookup';
import { LETTERS, QMAP, TOPIC_NAME } from '@/data/grammar';
import { haptic } from '@/lib/feedback';
import { quizKeys, shuffle, type QuizSource } from '@/lib/session';
import { useStore, XP } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function Quiz() {
  const c = useColors();
  const params = useLocalSearchParams<{ src?: QuizSource; topic?: string }>();
  const { state, answerQuestion } = useStore();
  const [keys] = useState(() => quizKeys(state, params.src ?? 'mix', params.topic));
  const questions = useMemo(() => keys.map((k) => QMAP[k]).filter(Boolean), [keys]);
  const orders = useMemo(() => questions.map(() => shuffle([0, 1, 2, 3])), [questions]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [lookup, setLookup] = useState<string | null>(null);

  if (!questions.length) {
    return <SessionDone icon="check" color={c.good} title="Không còn câu nào" lines={['Bạn đã sửa hết các câu làm sai. Tuyệt!']} />;
  }

  if (i >= questions.length) {
    const pct = Math.round((score / questions.length) * 100);
    return (
      <SessionDone
        icon={pct >= 80 ? 'trophy' : pct >= 50 ? 'star' : 'bolt'}
        color={pct >= 80 ? c.gold : pct >= 50 ? c.primary : c.fire}
        title={pct >= 80 ? 'Xuất sắc!' : pct >= 50 ? 'Khá tốt!' : 'Cố lên!'}
        lines={[
          `Đúng ${score}/${questions.length} câu (${pct}%)`,
          `+${score * XP.correct + (questions.length - score) * XP.wrong} XP`,
          ...(score < questions.length ? ['Câu sai đã được lưu vào "Ôn câu sai"'] : []),
        ]}
      />
    );
  }

  const q = questions[i];
  const answered = picked !== null;
  const ok = picked === q.answer;

  const pick = (orig: number) => {
    // Đã trả lời: chạm vào đáp án để tra nghĩa của nó
    if (answered) return setLookup(q.options[orig]);
    setPicked(orig);
    const right = orig === q.answer;
    if (right) {
      haptic.success();
      setScore((x) => x + 1);
    } else haptic.error();
    answerQuestion(q.topicId, q.key, right);
  };

  // Hiện câu có chỗ trống được tô màu khi đã trả lời
  const parts = q.q.split('-------');

  return (
    <LearnShell
      leaveNote="Các câu đã trả lời vẫn được ghi nhận, nhưng lần sau sẽ là một lượt luyện mới."
      progress={(i + (answered ? 1 : 0)) / questions.length}
      right={<T kind="sub">{`${i + 1}/${questions.length}`}</T>}
      footer={
        answered ? (
          <FeedbackBar
            ok={ok}
            title={ok ? 'Chính xác!' : `Đáp án: ${q.options[q.answer]}`}
            detail={q.explain}
            nextLabel={i + 1 < questions.length ? 'Tiếp tục' : 'Xem kết quả'}
            onNext={() => {
              setPicked(null);
              setI((x) => x + 1);
            }}
          />
        ) : null
      }
    >
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          <Pill label={TOPIC_NAME[q.topicId]} />
          {q.source ? <Pill label={q.source} color={c.fire} bg={c.warnSoft} /> : null}
        </View>
        <Card ring>
          <T style={{ fontSize: 18, lineHeight: 28 }}>
            <TappableText text={parts[0]} onWord={setLookup} />
            <T style={{ fontSize: 18, fontWeight: '800' }} color={answered ? (ok ? c.good : c.bad) : c.primary}>
              {answered ? ` ${q.options[q.answer]} ` : ' _______ '}
            </T>
            <TappableText text={parts[1] ?? ''} onWord={setLookup} />
          </T>
        </Card>
        {answered && q.vi ? (
          <Card tone="primary" style={{ gap: 4 }}>
            <T kind="caption" color={c.primary}>
              BẢN DỊCH
            </T>
            <T>{q.vi}</T>
          </Card>
        ) : (
          <T kind="sub" center style={{ fontSize: 12 }}>
            {answered ? 'Chạm vào đáp án hoặc từ trong câu để xem nghĩa' : 'Chạm vào từ bất kỳ để xem nghĩa'}
          </T>
        )}
        <View style={{ gap: space.sm }}>
          {orders[i].map((orig, pos) => (
            <Choice
              key={orig}
              letter={LETTERS[pos]}
              label={q.options[orig]}
              state={!answered ? 'idle' : orig === q.answer ? 'right' : orig === picked ? 'wrong' : 'dim'}
              onPress={() => pick(orig)}
            />
          ))}
        </View>
      </ScrollView>
      <WordSheet word={lookup} onClose={() => setLookup(null)} />
    </LearnShell>
  );
}
