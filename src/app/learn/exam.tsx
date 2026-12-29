import { useKeepAwake } from 'expo-keep-awake';
import { router, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import { AppState, BackHandler, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ClipPlayer, ExamDocs, ExamPicture, LetterRow } from '@/components/Exam';
import { Glow, HoloRing } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Choice, close, SessionDone } from '@/components/learn';
import { Graphic } from '@/components/Listening';
import { Button, Card, IconButton, Loading, Pill, Progress, T } from '@/components/ui';
import { LETTERS } from '@/data/grammar';
import { listeningAudio } from '@/data/listening';
import { mockTest, PART_NAME, questionsOf, type MockGroup, type MockTest, type Part } from '@/data/mock';
import { ask } from '@/lib/confirm';
import { answeredCount, clearExam, examLeft, gradeExam, listeningClips, listeningLeft, loadExam, mmss, newExam, readingQuestions, saveExamSession, started, type ExamSession } from '@/lib/exam';
import { haptic } from '@/lib/feedback';
import { stopSpeaking } from '@/lib/speech';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const HOW: Partial<Record<Part, string>> = {
  1: 'Xem tranh, nghe bốn câu và chọn câu tả đúng nhất. Các câu không hiện trên màn hình.',
  2: 'Nghe một câu hỏi và ba câu đáp, chọn câu đáp hợp nhất. Không có chữ trên màn hình.',
  3: 'Nghe hội thoại rồi trả lời ba câu hỏi hiện trên màn hình.',
  4: 'Nghe một người nói rồi trả lời ba câu hỏi hiện trên màn hình.',
};

export default function Exam() {
  const c = useColors();
  const params = useLocalSearchParams<{ test?: string }>();
  const test = mockTest(params.test);
  const [start, setStart] = useState<ExamSession | null>(null);

  useEffect(() => {
    if (!test) return;
    let on = true;
    loadExam().then((s) => on && setStart(s?.test === test.id ? s : newExam(test)));
    return () => {
      on = false;
    };
  }, [test]);

  if (!test) return <SessionDone icon="timer" color={c.sub} title="Không tìm thấy đề" lines={['Đề thi này không còn trong app.']} />;
  if (!start) return <Loading />;
  return <Runner test={test} initial={start} />;
}

function Runner({ test, initial }: { test: MockTest; initial: ExamSession }) {
  // Màn hình tự khoá sẽ cắt ngang phần nghe. Trình duyệt có thể từ chối giữ sáng, khi đó lúc thoát không có gì để nhả nên bỏ qua lỗi
  useKeepAwake(undefined, { suppressDeactivateWarnings: true });
  const c = useColors();
  const { saveExam } = useStore();
  const [s, setS] = useState(initial);
  const [running, setRunning] = useState(false);
  const [grid, setGrid] = useState(false);
  const live = useRef(initial);
  const done = useRef(false);

  const clips = useMemo(() => listeningClips(test), [test]);
  const reading = useMemo(() => readingQuestions(test), [test]);
  const total = useMemo(() => questionsOf(test).length, [test]);
  const clip = clips[s.clip];
  const inReading = !clip;
  const hasReading = reading.length > 0;
  const fresh = !started(test, s);
  const answered = answeredCount(test, s);

  // ---------- Lưu bài đang làm ----------
  useEffect(() => {
    live.current = s;
  }, [s]);
  const save = useEffectEvent(() => {
    const x = live.current;
    if (!done.current && started(test, x)) saveExamSession(x);
  });
  useEffect(() => save(), [s.answers, s.flags, s.clip, s.pos, running]);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => save(), 3000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => () => save(), []);

  // ---------- Đồng hồ, tạm dừng, nộp bài ----------
  const pause = () => {
    if (!running) return;
    setRunning(false);
    setGrid(false);
    setS((p) => ({ ...p, pauses: p.pauses + 1 }));
  };
  const onLeave = useEffectEvent(pause);
  useEffect(() => {
    // Rời app là tạm dừng: hệ điều hành sẽ ngắt tiếng, nên đồng hồ cũng phải dừng theo
    const app = AppState.addEventListener('change', (st) => {
      if (st === 'background') onLeave();
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!running) return false;
      onLeave();
      return true;
    });
    return () => {
      app.remove();
      back.remove();
    };
  }, [running]);

  const finish = (timedOut: boolean) => {
    if (done.current) return;
    done.current = true;
    clearExam();
    const r = gradeExam(test, live.current, timedOut);
    saveExam(r);
    haptic.success();
    router.replace(`/learn/exam-result?at=${r.at}`);
  };
  const timeUp = useEffectEvent(() => finish(true));

  // Phần nghe đi theo tiếng; chỉ phần đọc mới đếm theo đồng hồ
  useEffect(() => {
    if (!running || !inReading) return;
    let last = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      const spent = Math.min(5, (now - last) / 1000); // máy ngủ rồi thức dậy thì không trừ cả quãng ngủ
      last = now;
      setS((p) => ({ ...p, left: Math.max(0, p.left - spent) }));
    }, 1000);
    return () => clearInterval(t);
  }, [running, inReading]);
  useEffect(() => {
    if (inReading && hasReading && s.left <= 0) timeUp();
  }, [inReading, hasReading, s.left]);
  // Chỉ thi nghe: hết đoạn cuối là xong bài
  const listeningDone = useEffectEvent(() => finish(false));
  useEffect(() => {
    if (inReading && !hasReading) listeningDone();
  }, [inReading, hasReading]);

  const submit = () => {
    const blank = total - answered;
    const flagged = s.flags.length;
    const note = [blank ? `${blank} câu chưa làm` : '', flagged ? `${flagged} câu đang đánh dấu` : ''].filter(Boolean).join(', ');
    ask('Nộp bài?', note ? `Còn ${note}.` : 'Nộp xong sẽ không sửa được đáp án.', 'Nộp bài', () => finish(false));
  };
  const answer = (num: number, k: number) => setS((p) => ({ ...p, answers: { ...p.answers, [num]: k } }));

  if (inReading && !hasReading) return <Loading />;

  // ---------- Bìa: trước khi bắt đầu, hoặc đang tạm dừng ----------
  if (!running) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Glow />
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: space.lg, gap: space.lg }}>
          <View style={{ alignSelf: 'center' }}>
            <HoloRing size={92} fill={c.primarySoft}>
              <Icon name={fresh ? 'timer' : 'pause'} size={44} color={c.primary} />
            </HoloRing>
          </View>
          <View style={{ gap: 4 }}>
            <T kind="title" center>
              {fresh ? test.title : 'Đang tạm dừng'}
            </T>
            <T kind="sub" center>
              {fresh ? `${total} câu · khoảng ${Math.round(examLeft(test, s) / 60)} phút` : `${clip ? `Phần nghe, Part ${clip.part}` : 'Phần đọc'} · còn ${mmss(examLeft(test, s))} · đã làm ${answered}/${total} câu`}
            </T>
          </View>
          <Card style={{ gap: space.md }}>
            {(fresh
              ? [
                  ...(clips.length ? [['headphones', `Phần nghe khoảng ${Math.round(listeningLeft(clips, s) / 60)} phút: mỗi bài phát một lần, tự chuyển câu, không quay lại được.`]] : []),
                  ...(hasReading ? [['book', `Phần đọc ${test.readingMinutes} phút: quay lại câu trước và đánh dấu câu tuỳ ý, hết giờ tự nộp bài.`]] : []),
                  ['pause', 'Tạm dừng hoặc thoát app thì đồng hồ dừng lại, vào lại sẽ làm tiếp từ đúng chỗ đó.'],
                ]
              : [
                  ['timer', 'Đồng hồ đang dừng. Câu hỏi được che cho tới khi bạn làm tiếp.'],
                  ...(clip ? [['headphones', 'Bài nghe sẽ phát tiếp từ chỗ vừa dừng, không phát lại từ đầu.']] : []),
                ]
            ).map(([icon, text]) => (
              <View key={text} style={{ flexDirection: 'row', gap: space.md }}>
                <Icon name={icon as 'timer'} size={20} color={c.primary} />
                <T style={{ flex: 1 }}>{text}</T>
              </View>
            ))}
          </Card>
        </ScrollView>
        <View style={{ padding: space.lg, paddingTop: space.sm, gap: space.sm }}>
          <Button
            title={fresh ? 'Bắt đầu' : 'Làm tiếp'}
            icon="play"
            onPress={() => {
              stopSpeaking();
              setRunning(true);
            }}
          />
          {fresh ? null : <Button title="Kết thúc và chấm điểm" variant="ghost" onPress={submit} />}
          <Button title={fresh ? 'Để sau' : 'Thoát, làm tiếp sau'} variant="soft" onPress={close} />
        </View>
      </SafeAreaView>
    );
  }

  const left = clip ? listeningLeft(clips, s) : s.left;
  const low = !clip && left <= 300;
  const nums = clip?.group?.questions.map((q) => q.num);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm }}>
        <IconButton icon="pause" label="Tạm dừng" onPress={pause} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: low ? c.badSoft : c.card, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill }}>
          <Icon name={clip ? 'headphones' : 'timer'} size={16} color={low ? c.bad : c.text} />
          <T kind="h2" color={low ? c.bad : c.text} style={{ fontVariant: ['tabular-nums'] }}>
            {mmss(left)}
          </T>
        </View>
        <View style={{ flex: 1 }} />
        {clip ? (
          <T kind="sub">{nums ? (nums.length > 1 ? `Câu ${nums[0]}–${nums.at(-1)}` : `Câu ${nums[0]}`) : `Part ${clip.part}`}</T>
        ) : (
          <Pressable accessibilityRole="button" accessibilityLabel="Danh sách câu" onPress={() => setGrid((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} hitSlop={8}>
            <T kind="h2" color={c.primary}>
              {`${reading.filter(({ q }) => s.answers[q.num] !== undefined).length}/${reading.length}`}
            </T>
            <Icon name={grid ? 'close' : 'cards'} size={18} color={c.primary} />
          </Pressable>
        )}
      </View>

      {clip ? (
        <>
          <ClipPlayer
            key={clip.id}
            id={clip.id}
            from={s.at}
            onTick={(at) => setS((p) => ({ ...p, at }))}
            onEnd={() => setS((p) => ({ ...p, clip: p.clip + 1, at: 0 }))}
          />
          {clip.group ? <ListeningGroup key={`q-${clip.id}`} group={clip.group} at={s.at} answers={s.answers} onAnswer={answer} /> : <Directions part={clip.part} />}
          <View style={{ paddingHorizontal: space.lg, paddingBottom: space.md, paddingTop: space.sm, gap: 6 }}>
            <Progress value={s.at / listeningAudio(clip.id).dur} height={5} />
            <T kind="sub" center>
              {clip.group ? 'Chỉ phát một lần, tự chuyển câu' : 'Đang đọc hướng dẫn'}
            </T>
          </View>
        </>
      ) : grid ? (
        <Grid
          items={reading}
          s={s}
          onPick={(pos) => {
            setS((p) => ({ ...p, pos }));
            setGrid(false);
          }}
          onSubmit={submit}
        />
      ) : (
        <ReadingQuestion
          items={reading}
          s={s}
          onAnswer={answer}
          onMove={(pos) => setS((p) => ({ ...p, pos }))}
          onFlag={(num) => setS((p) => ({ ...p, flags: p.flags.includes(num) ? p.flags.filter((x) => x !== num) : [...p.flags, num] }))}
          onSubmit={submit}
        />
      )}
    </SafeAreaView>
  );
}

// ---------- Phần nghe ----------

function Directions({ part }: { part: Part }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: space.lg, gap: space.md }}>
      <View style={{ alignSelf: 'center' }}>
        <HoloRing size={84} fill={c.primarySoft}>
          <Icon name="headphones" size={40} color={c.primary} />
        </HoloRing>
      </View>
      <T kind="title" center>{`Part ${part} · ${PART_NAME[part]}`}</T>
      <T center>{HOW[part] ?? ''}</T>
    </View>
  );
}

function ListeningGroup({ group, at, answers, onAnswer }: { group: MockGroup; at: number; answers: Record<number, number>; onAnswer: (num: number, k: number) => void }) {
  const c = useColors();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef<number[]>([]);
  // Câu hỏi đang được đọc: mốc thời gian gồm từng lời thoại rồi tới từng câu hỏi
  const reading = group.lines ? listeningAudio(group.id).starts.findLastIndex((x) => x <= at + 0.1) - group.lines.length : -1;
  useEffect(() => {
    if (reading > 0) scroll.current?.scrollTo({ y: Math.max(0, (tops.current[reading] ?? 0) - space.md), animated: true });
  }, [reading]);

  const [q] = group.questions;
  if (group.part <= 2) {
    return (
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: group.part === 2 ? 'center' : undefined, padding: space.lg, gap: space.lg }}>
        <ExamPicture group={group} />
        {group.part === 2 ? (
          <View style={{ alignItems: 'center', gap: space.md }}>
            <Icon name="headphones" size={56} color={c.primary} />
            <T kind="title">{`Câu ${q.num}`}</T>
          </View>
        ) : null}
        <T kind="sub" center>
          {group.part === 1 ? 'Câu nào tả đúng tranh nhất?' : 'Câu đáp nào hợp nhất?'}
        </T>
        <LetterRow count={q.options.length} picked={answers[q.num]} onPick={(k) => onAnswer(q.num, k)} />
      </ScrollView>
    );
  }
  return (
    <ScrollView ref={scroll} contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
      <Pill label={`Part ${group.part}`} />
      {group.graphic ? <Graphic graphic={group.graphic} /> : null}
      {group.questions.map((x, i) => (
        <View
          key={x.num}
          onLayout={(e) => {
            tops.current[i] = e.nativeEvent.layout.y;
          }}
          style={{ gap: space.sm }}
        >
          <T kind="h2" color={i === reading ? c.primary : c.text} style={{ lineHeight: 24 }}>{`${x.num}. ${x.q}`}</T>
          <Options q={x} picked={answers[x.num]} onAnswer={onAnswer} />
        </View>
      ))}
    </ScrollView>
  );
}

function Options({ q, picked, onAnswer }: { q: MockGroup['questions'][number]; picked?: number; onAnswer: (num: number, k: number) => void }) {
  return q.options.map((o, k) => (
    <Choice
      key={k}
      letter={LETTERS[k]}
      label={o}
      state={picked === k ? 'selected' : 'idle'}
      onPress={() => {
        haptic.tap();
        onAnswer(q.num, k);
      }}
    />
  ));
}

// ---------- Phần đọc ----------

type ReadingItem = ReturnType<typeof readingQuestions>[number];

function ReadingQuestion({
  items,
  s,
  onAnswer,
  onMove,
  onFlag,
  onSubmit,
}: {
  items: ReadingItem[];
  s: ExamSession;
  onAnswer: (num: number, k: number) => void;
  onMove: (pos: number) => void;
  onFlag: (num: number) => void;
  onSubmit: () => void;
}) {
  const c = useColors();
  const { q, group } = items[s.pos];
  const picked = s.answers[q.num];
  const flagged = s.flags.includes(q.num);
  const [before, after] = group.part === 5 ? (q.q ?? '').split('-------') : [];
  return (
    <>
      {group.docs ? (
        <>
          <ScrollView key={group.id} style={{ flex: 1.2 }} contentContainerStyle={{ padding: space.lg, gap: space.md }}>
            <ExamDocs group={group} answers={s.answers} current={q.num} />
          </ScrollView>
          <View style={{ height: 1, backgroundColor: c.line }} />
        </>
      ) : null}
      <ScrollView key={q.num} style={{ flex: 1 }} contentContainerStyle={{ padding: space.lg, gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          <Pill label={`CÂU ${q.num}`} style={{ alignSelf: 'center' }} />
          <T kind="sub" style={{ flex: 1 }}>{`Part ${group.part}`}</T>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: flagged }}
            hitSlop={8}
            onPress={() => {
              haptic.tap();
              onFlag(q.num);
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill, backgroundColor: flagged ? c.warnSoft : c.card }}
          >
            <Icon name={flagged ? 'bookmarkFill' : 'bookmark'} size={16} color={flagged ? c.warn : c.sub} />
            <T kind="sub" color={flagged ? c.warn : c.sub} style={{ fontWeight: '700' }}>
              {flagged ? 'Đã đánh dấu' : 'Đánh dấu'}
            </T>
          </Pressable>
        </View>
        {group.part === 5 ? (
          <Card ring style={{ marginBottom: space.sm }}>
            <T style={{ fontSize: 18, lineHeight: 28 }}>
              {before}
              <T style={{ fontSize: 18, fontWeight: '800' }} color={c.primary}>
                {picked !== undefined ? q.options[picked] : '_______'}
              </T>
              {after}
            </T>
          </Card>
        ) : q.q ? (
          <T kind="h2" style={{ lineHeight: 24 }}>
            {q.q}
          </T>
        ) : null}
        <Options q={q} picked={picked} onAnswer={onAnswer} />
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.sm, padding: space.lg, paddingTop: space.sm }}>
        <Button title="Câu trước" variant="soft" style={{ flex: 1 }} disabled={s.pos === 0} onPress={() => onMove(s.pos - 1)} />
        {s.pos + 1 < items.length ? (
          <Button title="Câu sau" style={{ flex: 1 }} onPress={() => onMove(s.pos + 1)} />
        ) : (
          <Button title="Nộp bài" style={{ flex: 1 }} onPress={onSubmit} />
        )}
      </View>
    </>
  );
}

function Grid({ items, s, onPick, onSubmit }: { items: ReadingItem[]; s: ExamSession; onPick: (pos: number) => void; onSubmit: () => void }) {
  const c = useColors();
  return (
    <>
      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
        {([5, 6, 7] as const).map((part) => (
          <View key={part} style={{ gap: space.sm }}>
            <T kind="h2">{`Part ${part} · ${PART_NAME[part]}`}</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
              {items.map(({ q, group }, pos) => {
                if (group.part !== part) return null;
                const on = s.answers[q.num] !== undefined;
                const flagged = s.flags.includes(q.num);
                return (
                  <Pressable
                    key={q.num}
                    accessibilityRole="button"
                    accessibilityLabel={`Câu ${q.num}${on ? ', đã làm' : ', chưa làm'}${flagged ? ', đã đánh dấu' : ''}`}
                    onPress={() => onPick(pos)}
                    style={{ width: 46, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? c.primary : c.card, borderWidth: pos === s.pos ? 2 : 1, borderColor: pos === s.pos ? c.fire : c.line }}
                  >
                    <T kind="sub" color={on ? c.onPrimary : c.text} style={{ fontWeight: '700' }}>
                      {q.num}
                    </T>
                    {flagged ? (
                      <View style={{ position: 'absolute', top: -5, right: -5, width: 18, height: 18, borderRadius: 9, backgroundColor: c.warnSoft, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="bookmarkFill" size={12} color={c.warn} />
                      </View>
                    ) : null}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
        <T kind="sub">Ô đậm là câu đã làm, dấu ở góc là câu đã đánh dấu.</T>
      </ScrollView>
      <View style={{ padding: space.lg, paddingTop: space.sm }}>
        <Button title="Nộp bài" onPress={onSubmit} />
      </View>
    </>
  );
}
