import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { Choice, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { LetterFill } from '@/components/LetterFill';
import { Button, Card, IconButton, Pill, T } from '@/components/ui';
import { WordPicture } from '@/components/WordPicture';
import { haptic, speak } from '@/lib/feedback';
import { buildVocabQuiz, lettersCorrect, normalizeAnswer, requeue, VOCAB_MODES, type VocabMode, type VocabQuestion } from '@/lib/session';
import { useStore, XP } from '@/lib/store';
import { tipOf } from '@/data/vocab';
import { radius, space, useColors } from '@/theme';

const PROMPT: Record<VocabMode, string> = {
  meaning: 'Chọn nghĩa đúng',
  reverse: 'Chọn từ tiếng Anh đúng',
  listen: 'Nghe và chọn từ đúng',
  letters: 'Điền chữ còn thiếu',
  spell: 'Gõ từ tiếng Anh',
};

/** Các chế độ có phát âm tự động khi hiện câu hỏi */
const AUTO_SPEAK: VocabMode[] = ['listen', 'letters', 'spell'];

export default function VocabQuiz() {
  const c = useColors();
  const params = useLocalSearchParams<{ mode?: VocabMode | 'mix'; topic?: string }>();
  const { state, answerVocab } = useStore();
  const [initial] = useState(() => buildVocabQuiz(state, params.mode ?? 'mix', params.topic));
  // Hàng đợi: câu sai được chèn lại sau vài câu, tới khi đúng mới thôi
  const [queue, setQueue] = useState<VocabQuestion[]>(initial);
  const [cleared, setCleared] = useState(0); // số câu gốc đã trả lời đúng (cho thanh tiến độ)
  const [picked, setPicked] = useState<string | null>(null); // id đã chọn / chữ đã gõ / chữ đã điền
  const [typed, setTyped] = useState('');
  // Ô chữ đã điền, gắn với key câu hỏi → sang câu mới tự rỗng, không cần reset trong effect
  // revealed: chỗ che do nút Gợi ý điền sẵn (khoá, không gỡ được)
  const [fill, setFill] = useState<{ key: string; slots: (number | null)[]; revealed: number[] } | null>(null);
  const [firstTry, setFirstTry] = useState(0); // đúng ngay lần đầu
  const attempts = useRef(0);
  const missed = useRef(new Set<string>()); // key câu gốc từng trả lời sai

  const q = queue[0];
  const total = initial.length;
  const words = new Set(initial.map((x) => x.word.id)).size;

  useEffect(() => {
    if (!q) return;
    if (AUTO_SPEAK.includes(q.mode)) {
      const t = setTimeout(() => speak(q.word.word), 300);
      return () => clearTimeout(t);
    }
  }, [q]);

  if (initial.length < 4) {
    return <SessionDone icon="info" color={c.primary} title="Chưa đủ từ" lines={['Cần ít nhất 4 từ để tạo bài luyện.']} />;
  }

  if (!q) {
    const pct = Math.round((firstTry / total) * 100);
    return (
      <SessionDone
        icon={pct >= 80 ? 'trophy' : 'star'}
        color={pct >= 80 ? c.gold : c.primary}
        title={pct >= 80 ? 'Tuyệt vời!' : 'Hoàn thành!'}
        lines={[
          `${words} từ · mỗi từ luyện ${Math.round(total / words)} lần`,
          `Đúng ngay lần đầu ${firstTry}/${total} (${pct}%)`,
          `+${firstTry * XP.vocabCorrect} XP`,
          ...(firstTry < total ? ['Từ trả lời sai được đưa vào hàng ôn tập'] : []),
        ]}
      />
    );
  }

  const baseKey = q.key.split('~')[0];
  const slots = fill?.key === q.key ? fill.slots : (q.hidden ?? []).map(() => null);
  const revealed = fill?.key === q.key ? fill.revealed : [];
  const setSlots = (s: (number | null)[]) => setFill({ key: q.key, slots: s, revealed });
  const canHint = q.mode === 'letters' && !!q.hidden && slots.some((s) => s === null);

  /** Gợi ý: điền đúng chữ vào một chỗ trống bất kỳ. Nếu ô chữ cần dùng đang nằm sai chỗ khác thì gỡ ra lấy lại. */
  const hint = () => {
    const hidden = q.hidden;
    const tiles = q.tiles;
    if (!hidden || !tiles) return;
    const empty = slots.flatMap((s, k) => (s === null ? [k] : []));
    if (!empty.length) return;
    const k = empty[Math.floor(Math.random() * empty.length)];
    const chars = [...q.word.word];
    const need = chars[hidden[k]].toLowerCase();
    const next = [...slots];
    const used = new Set(next.filter((s): s is number => s !== null));
    let tile = tiles.findIndex((t, ti) => !used.has(ti) && t.toLowerCase() === need);
    if (tile < 0) {
      // Mọi ô chữ này đã bị dùng → ít nhất một ô đang ở chỗ sai (không phải chỗ gợi ý)
      const j = next.findIndex((s, sk) => s !== null && !revealed.includes(sk) && tiles[s].toLowerCase() === need && chars[hidden[sk]].toLowerCase() !== need);
      if (j < 0) return;
      tile = next[j] as number;
      next[j] = null;
    }
    next[k] = tile;
    haptic.light();
    setFill({ key: q.key, slots: next, revealed: [...revealed, k] });
  };
  const answered = picked !== null;
  const isRight = (value: string) =>
    q.mode === 'spell'
      ? normalizeAnswer(value) === normalizeAnswer(q.word.word)
      : q.mode === 'letters'
        ? lettersCorrect(q.word.word, q.hidden ?? [], value.split('\u0000'))
        : value === q.word.id;
  const ok = answered && isRight(picked);
  const lettersValue = slots.map((s) => (s === null ? '' : q.tiles?.[s] ?? '')).join('\u0000');
  const lettersComplete = q.mode === 'letters' && slots.length > 0 && slots.every((s) => s !== null);

  const submit = (value: string) => {
    if (answered) return;
    setPicked(value);
    const right = isRight(value);
    // Dùng gợi ý vẫn tính là đúng, nhưng không tính "đúng ngay lần đầu";
    // gợi ý hết mọi chữ thì coi như chưa nhớ từ (ôn lại sớm)
    const hinted = q.mode === 'letters' && revealed.length > 0;
    const remembered = right && !(q.mode === 'letters' && revealed.length >= (q.hidden?.length ?? 0) && revealed.length > 0);
    if (right) {
      haptic.success();
      if (!missed.current.has(baseKey) && !hinted) setFirstTry((s) => s + 1);
    } else {
      haptic.error();
      missed.current.add(baseKey);
    }
    if (q.mode === 'meaning' || q.mode === 'reverse') speak(q.word.word);
    answerVocab(q.word.id, remembered);
  };

  const next = () => {
    const right = ok;
    setPicked(null);
    setTyped('');
    setQueue((cur) => {
      const [head, ...rest] = cur;
      if (right) return rest;
      attempts.current += 1;
      return requeue(rest, head, attempts.current);
    });
    if (right) setCleared((x) => x + 1);
  };

  const modeTitle = VOCAB_MODES.find((m) => m.id === q.mode)?.title ?? '';
  const retry = q.key.includes('~');

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LearnShell
        progress={(cleared + (ok ? 1 : 0)) / total}
        right={<T kind="sub">{`${cleared}/${total}`}</T>}
        footer={
          answered ? (
            <FeedbackBar
              ok={ok}
              title={ok ? 'Chính xác!' : 'Chưa đúng, lát nữa làm lại nhé'}
              detail={`${q.word.word} ${q.word.ipa ? q.word.ipa + ' ' : ''}— ${q.word.vi}`}
              tip={ok ? undefined : tipOf(q.word)}
              nextLabel={queue.length > 1 || !ok ? 'Tiếp tục' : 'Xem kết quả'}
              onNext={next}
            />
          ) : q.mode === 'spell' ? (
            <Button title="Kiểm tra" onPress={() => submit(typed)} disabled={!typed.trim()} />
          ) : q.mode === 'letters' ? (
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button title="Gợi ý" icon="bulb" variant="soft" color={c.gold} onPress={hint} disabled={!canHint} style={{ flex: 1 }} />
              <Button title="Kiểm tra" onPress={() => submit(lettersValue)} disabled={!lettersComplete} style={{ flex: 2 }} />
            </View>
          ) : null
        }
      >
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Pill label={modeTitle.toUpperCase()} color={c.purple} bg={c.purpleSoft} />
              {retry ? <Pill label="LÀM LẠI" color={c.warn} bg={c.warnSoft} /> : null}
            </View>
            <T kind="title">{PROMPT[q.mode]}</T>
          </View>

          {/* Đề bài */}
          {q.mode === 'meaning' ? (
            <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
              <T kind="hero">{q.word.word}</T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                {q.word.ipa ? <T kind="sub">{q.word.ipa}</T> : null}
                <IconButton icon="speaker" label="Nghe" onPress={() => speak(q.word.word)} size={18} />
              </View>
            </Card>
          ) : q.mode === 'reverse' ? (
            <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
              <T kind="title" center color={c.primary}>
                {q.word.vi}
              </T>
              <WordPicture word={q.word} size={q.word.emoji ? 80 : 108} />
              {!q.word.emoji && q.word.pos ? <Pill label={q.word.pos} style={{ alignSelf: 'center' }} /> : null}
            </Card>
          ) : q.mode === 'letters' ? (
            <Card style={{ alignItems: 'center', gap: space.sm }}>
              <WordPicture word={q.word} size={q.word.emoji ? 80 : 108} />
              <T kind="h2" color={c.primary} center>
                {q.word.vi}
              </T>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                {q.word.pos && q.word.pos !== 'phr' ? <Pill label={q.word.pos} /> : null}
                {q.word.ipa ? <T kind="sub">{q.word.ipa}</T> : null}
                <IconButton icon="speaker" label="Nghe" onPress={() => speak(q.word.word)} size={18} />
                <IconButton icon="headphones" label="Nghe chậm" onPress={() => speak(q.word.word, 0.55)} size={18} />
              </View>
            </Card>
          ) : (
            <View style={{ alignItems: 'center', gap: space.md }}>
              <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
                <IconButton icon="speaker" label="Nghe lại" size={40} onPress={() => speak(q.word.word)} />
                <IconButton icon="headphones" label="Nghe chậm" size={24} onPress={() => speak(q.word.word, 0.55)} />
              </View>
              <T kind="sub">Chạm loa để nghe lại · tai nghe = đọc chậm</T>
              {q.mode === 'spell' ? (
                <Card style={{ alignSelf: 'stretch', alignItems: 'center', gap: 4 }}>
                  <WordPicture word={q.word} size={q.word.emoji ? 80 : 108} />
                  <T kind="h2" color={c.primary} center>
                    {q.word.vi}
                  </T>
                  {q.word.pos && q.word.pos !== 'phr' ? <T kind="sub">{q.word.pos}</T> : null}
                </Card>
              ) : null}
            </View>
          )}

          {/* Đáp án */}
          {q.mode === 'letters' && q.hidden && q.tiles ? (
            <LetterFill
              key={q.key}
              word={q.word.word}
              hidden={q.hidden}
              tiles={q.tiles}
              slots={slots}
              onChange={setSlots}
              revealed={revealed}
              result={answered ? (ok ? 'right' : 'wrong') : undefined}
            />
          ) : q.mode === 'spell' ? (
            <TextInput
              key={q.key}
              value={answered ? picked ?? '' : typed}
              onChangeText={setTyped}
              editable={!answered}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              returnKeyType="done"
              onSubmitEditing={() => typed.trim() && submit(typed)}
              placeholder="Gõ từ tiếng Anh…"
              placeholderTextColor={c.sub}
              style={{
                backgroundColor: answered ? (ok ? c.goodSoft : c.badSoft) : c.card,
                borderColor: answered ? (ok ? c.good : c.bad) : c.line,
                borderWidth: 1.5,
                borderRadius: radius.md,
                padding: space.lg,
                fontSize: 20,
                fontWeight: '600',
                color: c.text,
                textAlign: 'center',
              }}
            />
          ) : (
            <View style={{ gap: space.sm }}>
              {q.options.map((o) => (
                <Choice
                  key={o.id}
                  big={q.mode !== 'meaning'}
                  label={q.mode === 'meaning' ? o.vi : o.word}
                  state={!answered ? 'idle' : o.id === q.word.id ? 'right' : o.id === picked ? 'wrong' : 'dim'}
                  onPress={() => submit(o.id)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      </LearnShell>
    </KeyboardAvoidingView>
  );
}
