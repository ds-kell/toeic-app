import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Choice } from '@/components/learn';
import { Glow, HoloRing } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Button, Card, Pill, Progress, SectionTitle, T } from '@/components/ui';
import { GRAMMAR, LETTERS, QMAP, TOPIC_NAME } from '@/data/grammar';
import { haptic } from '@/lib/feedback';
import { shuffle } from '@/lib/session';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const TOTAL = 30;
const SECONDS = 15 * 60;

/** Lấy câu rải đều các chủ điểm như đề thật. */
function buildTest(): string[] {
  const per = GRAMMAR.map((t) => shuffle(t.questions.map((_, i) => `${t.id}#${i}`)));
  const out: string[] = [];
  for (let round = 0; out.length < TOTAL; round++) {
    let added = false;
    for (const list of shuffle(per)) {
      if (list[round] && out.length < TOTAL) {
        out.push(list[round]);
        added = true;
      }
    }
    if (!added) break;
  }
  return shuffle(out);
}

function ask(title: string, msg: string, ok: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${msg}`)) onOk();
    return;
  }
  Alert.alert(title, msg, [
    { text: 'Ở lại', style: 'cancel' },
    { text: ok, onPress: onOk },
  ]);
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function MockTest() {
  const c = useColors();
  const { answerQuestion, saveTest } = useStore();
  const [keys] = useState(buildTest);
  const orders = useMemo(() => keys.map(() => shuffle([0, 1, 2, 3])), [keys]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [i, setI] = useState(0);
  const [left, setLeft] = useState(SECONDS);
  const [result, setResult] = useState<{ correct: number; seconds: number } | null>(null);
  const [showGrid, setShowGrid] = useState(false);
  const [review, setReview] = useState<number | null>(null);
  const [started] = useState(() => Date.now());
  const submitted = useRef(false);

  const submit = useCallback(() => {
    if (submitted.current) return;
    submitted.current = true;
    let correct = 0;
    keys.forEach((k, idx) => {
      const q = QMAP[k];
      const ok = answers[idx] === q.answer;
      if (ok) correct++;
      answerQuestion(q.topicId, q.key, ok);
    });
    const seconds = Math.min(SECONDS, Math.round((Date.now() - started) / 1000));
    saveTest({ at: Date.now(), correct, total: keys.length, seconds });
    haptic.success();
    setResult({ correct, seconds });
  }, [answers, keys, answerQuestion, saveTest, started]);

  // Luôn giữ bản submit mới nhất (có đáp án mới nhất) cho bộ đếm giờ
  const submitRef = useRef(submit);
  useEffect(() => {
    submitRef.current = submit;
  }, [submit]);

  // Đếm theo mốc hết giờ thật → đúng cả khi app bị đưa xuống nền rồi mở lại
  useEffect(() => {
    if (result) return;
    const deadline = started + SECONDS * 1000;
    const t = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(remaining);
      if (remaining === 0) submitRef.current();
    }, 500);
    return () => clearInterval(t);
  }, [result, started]);

  const answeredCount = Object.keys(answers).length;

  // ---------- Kết quả ----------
  if (result) {
    const pct = Math.round((result.correct / keys.length) * 100);
    const byTopic = new Map<string, { ok: number; n: number }>();
    keys.forEach((k, idx) => {
      const q = QMAP[k];
      const r = byTopic.get(q.topicId) ?? { ok: 0, n: 0 };
      byTopic.set(q.topicId, { ok: r.ok + (answers[idx] === q.answer ? 1 : 0), n: r.n + 1 });
    });
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
        <Glow />
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
          <Card ring style={{ alignItems: 'center', gap: space.sm }}>
            <HoloRing size={84} fill={c.g ? c.cardAlt : 'transparent'}>
              <Icon name="trophy" size={44} color={pct >= 80 ? c.gold : pct >= 60 ? c.primary : c.fire} />
            </HoloRing>
            <T kind="hero">
              {result.correct}/{keys.length}
            </T>
            <T kind="sub">
              {pct}% · làm trong {fmt(result.seconds)} · {keys.length - answeredCount} câu bỏ trống
            </T>
            <T center style={{ marginTop: 4 }}>
              {pct >= 85 ? 'Rất tốt! Part 5 đang ở mức mục tiêu 800+.' : pct >= 65 ? 'Khá ổn. Tập trung vào các chủ điểm còn yếu bên dưới.' : 'Cần luyện thêm. Làm lại từng chủ điểm ở tab Ngữ pháp nhé.'}
            </T>
          </Card>

          <SectionTitle>Theo chủ điểm</SectionTitle>
          <Card style={{ gap: space.md }}>
            {[...byTopic.entries()]
              .sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n)
              .map(([id, r]) => (
                <View key={id} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T style={{ flex: 1 }}>{TOPIC_NAME[id]}</T>
                    <T kind="sub" style={{ fontWeight: '700' }}>
                      {r.ok}/{r.n}
                    </T>
                  </View>
                  <Progress value={r.ok / r.n} height={5} color={r.ok / r.n >= 0.8 ? c.good : r.ok / r.n >= 0.5 ? c.warn : c.bad} />
                </View>
              ))}
          </Card>

          <SectionTitle>Xem lại đáp án</SectionTitle>
          {keys.map((k, idx) => {
            const q = QMAP[k];
            const mine = answers[idx];
            const ok = mine === q.answer;
            const open = review === idx;
            return (
              <Card key={k} onPress={() => setReview(open ? null : idx)} style={{ gap: space.sm, paddingVertical: space.md }}>
                <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
                  <Icon name={ok ? 'check' : 'cross'} size={18} color={ok ? c.good : c.bad} style={{ marginTop: 2 }} />
                  <T style={{ flex: 1 }} numberOfLines={open ? undefined : 2}>
                    {idx + 1}. {q.q}
                  </T>
                </View>
                {open ? (
                  <View style={{ gap: 4, paddingLeft: 26 }}>
                    <T kind="sub">
                      Bạn chọn: <T kind="sub" color={ok ? c.good : c.bad} style={{ fontWeight: '700' }}>{mine === undefined ? '(bỏ trống)' : q.options[mine]}</T>
                    </T>
                    {!ok ? (
                      <T kind="sub">
                        Đáp án: <T kind="sub" color={c.good} style={{ fontWeight: '700' }}>{q.options[q.answer]}</T>
                      </T>
                    ) : null}
                    <T kind="sub">{q.explain}</T>
                    {q.vi ? <T kind="sub" style={{ fontStyle: 'italic' }}>{`Dịch: ${q.vi}`}</T> : null}
                    {q.source ? <T kind="sub" style={{ fontSize: 11 }}>{q.source}</T> : null}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </ScrollView>
        <View style={{ padding: space.lg, paddingTop: 0 }}>
          <Button title="Hoàn thành" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  // ---------- Làm bài ----------
  const q = QMAP[keys[i]];
  const parts = q.q.split('-------');
  const low = left <= 60;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm }}>
        <Pressable onPress={() => ask('Thoát bài thi?', 'Bài làm sẽ không được lưu.', 'Thoát', () => router.back())} hitSlop={12} accessibilityLabel="Thoát">
          <Icon name="close" size={22} color={c.sub} />
        </Pressable>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: low ? c.badSoft : c.card, paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.pill }}>
          <Icon name="timer" size={16} color={low ? c.bad : c.text} />
          <T kind="h2" color={low ? c.bad : c.text} style={{ fontVariant: ['tabular-nums'] }}>
            {fmt(left)}
          </T>
        </View>
        <View style={{ flex: 1 }} />
        <Pressable onPress={() => setShowGrid((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }} hitSlop={8}>
          <T kind="h2" color={c.primary}>
            {answeredCount}/{keys.length}
          </T>
          <Icon name="cards" size={18} color={c.primary} />
        </Pressable>
      </View>

      {showGrid ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: space.lg, paddingBottom: space.sm }}>
          {keys.map((_, idx) => {
            const done = answers[idx] !== undefined;
            const cur = idx === i;
            return (
              <Pressable
                key={idx}
                onPress={() => {
                  setI(idx);
                  setShowGrid(false);
                }}
                style={{
                  width: 38,
                  height: 34,
                  borderRadius: radius.sm,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: done ? c.primary : c.card,
                  borderWidth: cur ? 2 : 0,
                  borderColor: c.fire,
                }}
              >
                <T kind="sub" color={done ? c.onPrimary : c.text} style={{ fontWeight: '700' }}>
                  {idx + 1}
                </T>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Pill label={`CÂU ${i + 1}`} />
          <T kind="sub">{TOPIC_NAME[q.topicId]}</T>
        </View>
        <Card ring>
          <T style={{ fontSize: 18, lineHeight: 28 }}>
            {parts[0]}
            <T style={{ fontSize: 18, fontWeight: '800' }} color={c.primary}>
              {answers[i] !== undefined ? ` ${q.options[answers[i]]} ` : ' _______ '}
            </T>
            {parts[1]}
          </T>
        </Card>
        <View style={{ gap: space.sm }}>
          {orders[i].map((orig, pos) => (
            <Choice
              key={orig}
              letter={LETTERS[pos]}
              label={q.options[orig]}
              state={answers[i] === orig ? 'selected' : 'idle'}
              onPress={() => {
                haptic.tap();
                setAnswers((a) => ({ ...a, [i]: orig }));
                if (i + 1 < keys.length) setTimeout(() => setI(i + 1), 180);
              }}
            />
          ))}
        </View>
        {answers[i] !== undefined ? (
          <T kind="sub" center>
            Đã chọn {LETTERS[orders[i].indexOf(answers[i])]} · chọn lại để đổi đáp án
          </T>
        ) : null}
      </ScrollView>

      <View style={{ flexDirection: 'row', gap: space.sm, padding: space.lg, paddingTop: space.sm }}>
        <Button title="Câu trước" variant="soft" style={{ flex: 1 }} disabled={i === 0} onPress={() => setI(i - 1)} />
        {i + 1 < keys.length ? (
          <Button title="Câu sau" variant="soft" style={{ flex: 1 }} onPress={() => setI(i + 1)} />
        ) : null}
        <Button
          title="Nộp bài"
          color={c.fire}
          style={{ flex: 1 }}
          onPress={() =>
            answeredCount < keys.length
              ? ask('Nộp bài?', `Còn ${keys.length - answeredCount} câu chưa làm.`, 'Nộp', submit)
              : submit()
          }
        />
      </View>
    </SafeAreaView>
  );
}
