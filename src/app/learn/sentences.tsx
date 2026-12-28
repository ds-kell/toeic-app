import { useLocalSearchParams } from 'expo-router';
import { Fragment, useEffect, useRef, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Build, type Result, Tile } from '@/components/Build';
import { FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { MarkedSentence } from '@/components/MarkedSentence';
import { Button, Card, Pill, T } from '@/components/ui';
import { findSentenceSet, markedWord, shownForm } from '@/data/sentences';
import { haptic, speak, speakNext } from '@/lib/feedback';
import { buildSentenceSession, retryStep, type SentenceStep, tileOf } from '@/lib/sentences';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

const TITLE: Record<SentenceStep['kind'], string> = {
  read: 'Đọc và nghe câu',
  fill: 'Điền từ vào chỗ trống',
  build: 'Dịch câu sang tiếng Anh',
};

export default function SentenceSession() {
  const c = useColors();
  const params = useLocalSearchParams<{ set?: string }>();
  const { state, answerVocab, finishSentence } = useStore();
  const set = findSentenceSet(params.set);
  const [steps] = useState(() => (set ? buildSentenceSession(state, set) : []));
  const [queue, setQueue] = useState<SentenceStep[]>(steps);
  const [doneCount, setDoneCount] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [missedIds, setMissedIds] = useState<string[]>([]); // câu từng làm sai trong phiên
  const [dragging, setDragging] = useState(false);
  const attempts = useRef(0);

  if (!set) return <SessionDone icon="info" color={c.primary} title="Không tìm thấy bộ câu" lines={['Hãy quay lại và chọn một bộ khác.']} />;

  const step = queue[0];
  if (!step) {
    const total = steps.filter((s) => s.kind === 'read').length;
    const good = total - missedIds.length;
    return (
      <SessionDone
        icon="trophy"
        color={c.gold}
        title="Xong bộ câu!"
        lines={[`Đúng ngay lần đầu ${good}/${total} câu`, missedIds.length ? 'Câu từng sai sẽ được ưu tiên ở lần ôn sau' : 'Không sai câu nào, tuyệt vời!']}
      />
    );
  }

  const answer = (ok: boolean, detail?: string) => {
    if (result) return;
    if (ok) haptic.success();
    else haptic.error();
    const id = step.sentence.id;
    const missed = missedIds.includes(id) || !ok;
    if (!ok && !missedIds.includes(id)) setMissedIds((m) => [...m, id]);
    // Ráp đúng cả câu là bước cuối của câu đó
    if (step.kind === 'build' && ok) finishSentence(id, !missed);
    speak(step.sentence.en);
    setResult({ ok, detail });
  };

  const next = () => {
    const wrong = !!result && !result.ok;
    setResult(null);
    if (wrong) {
      attempts.current += 1;
      const again = retryStep(step, attempts.current);
      setQueue(([, ...rest]) => [...rest, again]);
    } else {
      setDoneCount((n) => n + 1);
      setQueue(([, ...rest]) => rest);
    }
  };

  return (
    <LearnShell
      leaveNote="Câu đã ráp đúng vẫn được lưu, phần còn lại lần sau học tiếp."
      progress={(doneCount + (result?.ok ? 1 : 0)) / steps.length}
      right={<T kind="sub">{`${doneCount}/${steps.length}`}</T>}
      footer={
        step.kind === 'read' ? (
          <Button title="Tiếp tục" onPress={next} />
        ) : result ? (
          <FeedbackBar ok={result.ok} title={result.ok ? 'Chính xác!' : 'Chưa đúng, lát nữa làm lại nhé'} detail={result.detail} nextLabel="Tiếp tục" onNext={next} />
        ) : null
      }
    >
      <ScrollView scrollEnabled={!dragging} contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        <View style={{ gap: 6 }}>
          {step.key.includes('~') ? <Pill label="LÀM LẠI" color={c.warn} bg={c.warnSoft} style={{ alignSelf: 'flex-start' }} /> : null}
          <T kind="title">{TITLE[step.kind]}</T>
        </View>
        {step.kind === 'read' ? (
          <Read key={step.key} step={step} />
        ) : step.kind === 'fill' ? (
          <Fill
            key={step.key}
            step={step}
            result={result}
            onAnswer={(right) => {
              // Từng từ được chấm riêng: từ điền sai (nếu đã học) quay về hàng ôn
              step.sentence.words.forEach((m, i) => answerVocab(m.id, right[i]));
              answer(
                right.every(Boolean),
                step.sentence.words.map((m) => `${markedWord(m).word} — ${markedWord(m).vi}`).join('\n'),
              );
            }}
          />
        ) : (
          <Build key={step.key} ex={step.ex} result={result} onAnswer={answer} onDragChange={setDragging} />
        )}
      </ScrollView>
    </LearnShell>
  );
}

function Read({ step }: { step: SentenceStep }) {
  const { sentence } = step;
  useEffect(() => speakNext(sentence.en), [sentence]);
  return (
    <>
      <Card ring style={{ gap: space.md }}>
        <MarkedSentence sentence={sentence} size={20} />
        <T kind="sub">{sentence.vi}</T>
      </Card>
      <Card style={{ gap: space.sm }}>
        {sentence.words.map((m) => {
          const w = markedWord(m);
          return (
            <T key={m.at}>
              <T style={{ fontWeight: '700' }}>{w.word}</T>
              {` — ${w.vi}`}
            </T>
          );
        })}
      </Card>
    </>
  );
}

function Fill({ step, result, onAnswer }: { step: Extract<SentenceStep, { kind: 'fill' }>; result: Result; onAnswer: (right: boolean[]) => void }) {
  const c = useColors();
  const { sentence, tiles } = step;
  // slots[i] = chỉ số ô chữ đang nằm ở chỗ trống thứ i
  const [slots, setSlots] = useState<(number | null)[]>(() => sentence.words.map(() => null));
  const target = slots.indexOf(null); // chỗ trống sẽ nhận ô chữ bấm tiếp theo
  const right = sentence.words.map((m, i) => slots[i] !== null && tiles[slots[i]!] === tileOf(shownForm(sentence, m)));
  const put = (slot: number, tile: number | null) => setSlots((s) => s.map((v, i) => (i === slot ? tile : v)));

  return (
    <View style={{ gap: space.lg }}>
      <Card ring style={{ gap: space.sm }}>
        <T style={{ fontSize: 19, lineHeight: 32 }}>
          {sentence.words.map((m, i) => {
            const prev = sentence.words[i - 1];
            const tile = slots[i];
            const answer = shownForm(sentence, m);
            const color = result ? (right[i] ? c.good : c.bad) : c.primary;
            return (
              <Fragment key={m.at}>
                {sentence.en.slice(prev ? prev.at + prev.len : 0, m.at)}
                <Text
                  accessibilityRole="button"
                  accessibilityLabel={tile === null ? `Chỗ trống ${i + 1}` : `Gỡ ${tiles[tile]}`}
                  onPress={result || tile === null ? undefined : () => { haptic.tap(); put(i, null); }}
                  style={{ fontWeight: '700', color, backgroundColor: !result && i === target ? c.primarySoft : undefined, textDecorationLine: tile === null ? 'none' : 'underline' }}
                >
                  {result ? answer : tile === null ? ' ______ ' : tiles[tile]}
                </Text>
              </Fragment>
            );
          })}
          {sentence.en.slice(Math.max(...sentence.words.map((m) => m.at + m.len)))}
        </T>
        <T kind="sub">{sentence.vi}</T>
      </Card>
      {!result ? (
        <T kind="sub" center>
          Bấm ô chữ để điền lần lượt · chạm từ trong câu để gỡ ra
        </T>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' }}>
        {tiles.map((t, i) => (
          <Tile key={t} label={t} used={slots.includes(i)} disabled={!!result || target < 0} onPress={() => put(target, i)} />
        ))}
      </View>
      {!result ? <Button title="Kiểm tra" onPress={() => onAnswer(right)} disabled={target >= 0} /> : null}
    </View>
  );
}
