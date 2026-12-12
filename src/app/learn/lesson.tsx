import { useLocalSearchParams } from 'expo-router';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { Choice, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { Icon, type IconName } from '@/components/Icon';
import { LetterFill } from '@/components/LetterFill';
import { ReorderTiles } from '@/components/ReorderTiles';
import { Button, Card, IconButton, Pill, T } from '@/components/ui';
import { haptic, speak } from '@/lib/feedback';
import { buildLesson, EXERCISE_TITLE, meaningMatches, retry, shortVi, type Exercise } from '@/lib/lesson';
import { lettersCorrect, normalizeAnswer, shuffle } from '@/lib/session';
import { type Grade } from '@/lib/srs';
import { useStore } from '@/lib/store';
import { type Word } from '@/data/vocab';
import { grammarOf } from '@/data/word-grammar';
import { noteOf } from '@/data/word-notes';
import { radius, space, useColors } from '@/theme';

type Result = { ok: boolean; detail?: string } | null;

export default function LessonScreen() {
  const c = useColors();
  const params = useLocalSearchParams<{ topic?: string }>();
  const { state, answerVocab, gradeCard } = useStore();
  const [lesson] = useState(() => buildLesson(state, params.topic));
  const [queue, setQueue] = useState<Exercise[]>(lesson.exercises);
  const [doneCount, setDoneCount] = useState(0);
  const [result, setResult] = useState<Result>(null);
  const [correct, setCorrect] = useState(0);
  const [dragging, setDragging] = useState(false); // đang kéo ô chữ → khoá cuộn
  const mistakes = useRef<Record<string, number>>({});
  const graded = useRef(false);

  const ex = queue[0];
  const finished = !ex && lesson.exercises.length > 0;

  // Hết bài: chấm thẻ ôn ngắt quãng theo số lần sai của từng từ
  useEffect(() => {
    if (!finished || graded.current) return;
    graded.current = true;
    for (const w of lesson.newWords) gradeCard(w.id, (mistakes.current[w.id] ?? 0) >= 2 ? 1 : 2);
    for (const w of lesson.reviewWords) {
      const m = mistakes.current[w.id] ?? 0;
      gradeCard(w.id, (m === 0 ? 2 : m === 1 ? 1 : 0) as Grade);
    }
  }, [finished, lesson, gradeCard]);

  if (!lesson.exercises.length) {
    return <SessionDone icon="info" color={c.primary} title="Chưa có gì để học" lines={['Bạn đã học hết từ mới hôm nay và chưa có từ nào đến hạn ôn.', 'Có thể tăng số từ mới mỗi ngày trong Hồ sơ → Cài đặt.']} />;
  }

  if (finished) {
    const scored = doneCount - lesson.newWords.length; // trừ thẻ giới thiệu
    const hard = [...lesson.newWords, ...lesson.reviewWords].filter((w) => (mistakes.current[w.id] ?? 0) > 0);
    return (
      <SessionDone
        icon="trophy"
        color={c.gold}
        title="Xong bài học!"
        lines={[
          `${lesson.newWords.length} từ mới · ${lesson.reviewWords.length} từ ôn`,
          `Trả lời đúng ${correct}/${scored} lượt`,
          ...(hard.length ? [`Cần chú ý: ${hard.map((w) => w.word).join(', ')}`] : ['Không sai từ nào, tuyệt vời!']),
        ]}
      />
    );
  }

  const total = doneCount + queue.length;
  const word = 'word' in ex ? ex.word : null;

  const answer = (ok: boolean, detail?: string) => {
    if (result) return;
    if (ok) {
      haptic.success();
      setCorrect((n) => n + 1);
    } else {
      haptic.error();
      if (word) mistakes.current[word.id] = (mistakes.current[word.id] ?? 0) + 1;
    }
    if (word && ex.kind !== 'intro') {
      answerVocab(word.id, ok);
      if (ex.kind !== 'listen' && ex.kind !== 'spell') speak(word.word);
    }
    setResult({ ok, detail });
  };

  const next = () => {
    const wrong = result && !result.ok && ex.kind !== 'match'; // bài nối sai không phải làm lại
    setResult(null);
    setDoneCount((n) => n + 1);
    setQueue(([cur, ...rest]) => (wrong ? [...rest, retry(cur)] : rest));
  };

  const detail = word ? `${word.word}${word.ipa ? ' ' + word.ipa : ''} — ${word.vi}` : undefined;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LearnShell
        progress={(doneCount + (result ? 1 : 0)) / total}
        right={<T kind="sub">{`${doneCount + 1}/${total}`}</T>}
        footer={
          ex.kind === 'intro' ? (
            <Button title="Tiếp tục" onPress={next} />
          ) : result ? (
            <FeedbackBar ok={result.ok} title={result.ok ? 'Chính xác!' : 'Chưa đúng, lát nữa làm lại nhé'} detail={result.detail ?? detail} tip={!result.ok && word ? noteOf(word.word).t : undefined} nextLabel="Tiếp tục" onNext={next} />
          ) : null
        }
      >
        <ScrollView scrollEnabled={!dragging} contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 6 }}>
            {ex.kind === 'intro' ? <Pill label="TỪ MỚI" color={c.gold} bg={c.gold + '22'} /> : null}
            <T kind="title">{EXERCISE_TITLE[ex.kind]}</T>
          </View>
          <Body key={ex.uid} ex={ex} result={result} onAnswer={answer} onDragChange={setDragging} />
        </ScrollView>
      </LearnShell>
    </KeyboardAvoidingView>
  );
}

// ---------- Nội dung từng dạng bài ----------

function Body({
  ex,
  result,
  onAnswer,
  onDragChange,
}: {
  ex: Exercise;
  result: Result;
  onAnswer: (ok: boolean, detail?: string) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  switch (ex.kind) {
    case 'intro':
      return <Intro word={ex.word} />;
    case 'meaning':
    case 'reverse':
    case 'listen':
    case 'blank':
      return <WordChoice ex={ex} result={result} onAnswer={onAnswer} />;
    case 'transEnVi':
      return <TransEnVi ex={ex} result={result} onAnswer={onAnswer} />;
    case 'buildWord':
    case 'buildSentence':
      return <Build ex={ex} result={result} onAnswer={onAnswer} onDragChange={onDragChange} />;
    case 'typeBlank':
    case 'spell':
      return <Typing ex={ex} result={result} onAnswer={onAnswer} />;
    case 'write':
      return <WriteWord ex={ex} result={result} onAnswer={onAnswer} />;
    case 'match':
      return <Match words={ex.words} onAnswer={onAnswer} />;
  }
}

function useSpeakOnMount(text: string, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const t = setTimeout(() => speak(text), 300);
    return () => clearTimeout(t);
  }, [text, enabled]);
}

function NoteSection({ icon, title, children }: { icon: IconName; title: string; children: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <Icon name={icon} size={14} color={c.primary} />
        <T kind="caption" color={c.primary}>
          {title}
        </T>
      </View>
      {children}
    </View>
  );
}

/** Thẻ từ mới: từ + nghĩa, dạng từ, mẫu câu, đồng/trái nghĩa, cấu tạo, họ từ, ví dụ, cách dùng, cách nhớ (mục nào không có thì ẩn). */
function Intro({ word }: { word: Word }) {
  const c = useColors();
  useSpeakOnMount(word.word);
  const note = noteOf(word.word);
  const hasContext = !!(word.ex || note.n);
  const gram = grammarOf(word.word, word.pos);
  return (
    <View style={{ gap: space.lg }}>
      <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
        {word.emoji ? <T style={{ fontSize: 56, lineHeight: 66 }}>{word.emoji}</T> : null}
        <T kind="hero" center>
          {word.word}
        </T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
          {word.ipa ? <T kind="sub">{word.ipa}</T> : null}
          {word.pos && word.pos !== 'phr' ? <Pill label={word.pos} /> : null}
          <IconButton icon="speaker" label="Nghe" onPress={() => speak(word.word)} size={20} />
          <IconButton icon="headphones" label="Nghe chậm" onPress={() => speak(word.word, 0.55)} size={18} />
        </View>
        <T kind="h2" color={c.primary} center>
          {word.vi}
        </T>
        {word.def ? (
          <T kind="sub" center style={{ fontStyle: 'italic' }}>
            {word.def}
          </T>
        ) : null}
      </Card>

      {gram.forms.length || gram.pattern ? (
        <Card style={{ gap: space.md }}>
          {gram.forms.length ? (
            <NoteSection icon="book" title="DẠNG TỪ">
              {gram.forms.map((r) => (
                <View key={r.label} style={{ flexDirection: 'row', gap: space.sm }}>
                  <T kind="sub" style={{ width: 128 }}>
                    {r.label}
                  </T>
                  <View style={{ flex: 1 }}>
                    <T style={{ fontWeight: '600' }}>{r.value}</T>
                    {r.note ? <T kind="caption" color={c.sub}>{r.note}</T> : null}
                  </View>
                </View>
              ))}
            </NoteSection>
          ) : null}
          {gram.pattern ? (
            <NoteSection icon="target" title="MẪU CÂU">
              {gram.pattern.split('; ').map((line) => (
                <T key={line}>• {line}</T>
              ))}
            </NoteSection>
          ) : null}
        </Card>
      ) : null}

      {gram.syn || gram.ant ? (
        <Card style={{ gap: 4 }}>
          <NoteSection icon="translate" title="ĐỒNG NGHĨA / TRÁI NGHĨA">
            {gram.syn ? <T>≈ {gram.syn}</T> : null}
            {gram.ant ? <T>≠ {gram.ant}</T> : null}
          </NoteSection>
        </Card>
      ) : null}

      {note.p || note.f ? (
        <Card style={{ gap: space.md }}>
          {note.p ? (
            <NoteSection icon="search" title="CẤU TẠO TỪ">
              <T>{note.p}</T>
            </NoteSection>
          ) : null}
          {note.f ? (
            <NoteSection icon="cards" title="HỌ TỪ">
              <T>{note.f}</T>
            </NoteSection>
          ) : null}
        </Card>
      ) : null}

      {hasContext ? (
        <Card style={{ gap: space.md }}>
          {word.ex ? (
            <NoteSection icon="info" title="VÍ DỤ">
              <View style={{ gap: 2 }}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
                  <T style={{ flex: 1, fontStyle: 'italic' }}>{word.ex}</T>
                  <IconButton icon="speaker" label="Nghe câu" onPress={() => speak(word.ex!)} size={16} />
                </View>
                {word.exVi ? <T kind="sub">{word.exVi}</T> : null}
              </View>
            </NoteSection>
          ) : null}
          {note.n ? (
            <NoteSection icon="pencil" title="CÁCH DÙNG">
              <T>{note.n}</T>
            </NoteSection>
          ) : null}
        </Card>
      ) : null}

      {note.t ? (
        <Card tone="warn" style={{ gap: 4 }}>
          <NoteSection icon="bulb" title="CÁCH NHỚ">
            <T>{note.t}</T>
          </NoteSection>
        </Card>
      ) : null}
    </View>
  );
}

/**
 * Viết lại từ + nghĩa: gõ từ tiếng Anh (gợi ý chữ đầu, phiên âm bên dưới) và ghép nghĩa tiếng Việt
 * từ các chữ cái không dấu xáo trộn. Chấm xong FeedbackBar hiện nghĩa đầy đủ có dấu.
 */
function WriteWord({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: 'write' }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const c = useColors();
  const w = ex.word;
  const { state, setSettings } = useStore();
  const mode = state.settings.meaningInput;
  const [typed, setTyped] = useState('');
  const [typedVi, setTypedVi] = useState('');
  const [slots, setSlots] = useState<(number | null)[]>(() => ex.hidden.map(() => null));
  useSpeakOnMount(w.word);
  const hint = w.word
    .trim()
    .split('')
    .map((ch, i) => (i === 0 || ch === ' ' || ch === '-' ? ch : '_'))
    .join(' ');
  const filled = slots.map((s) => (s === null ? '' : ex.tiles[s]));
  const complete = mode === 'type' ? !!typedVi.trim() : slots.every((s) => s !== null);
  const wordOk = normalizeAnswer(typed) === normalizeAnswer(w.word);
  const meaningOk =
    mode === 'type' ? meaningMatches(w.vi, typedVi) : lettersCorrect(ex.plain, ex.hidden, filled);
  const check = () => onAnswer(wordOk && meaningOk);
  const inputStyle = (ok: boolean) => ({
    backgroundColor: result ? (ok ? c.goodSoft : c.badSoft) : c.card,
    borderColor: result ? (ok ? c.good : c.bad) : c.line,
    borderWidth: 1.5,
    borderRadius: radius.md,
    padding: space.md,
    fontSize: 20,
    fontWeight: '600' as const,
    color: c.text,
    textAlign: 'center' as const,
  });

  return (
    <View style={{ gap: space.lg }}>
      <Card style={{ alignItems: 'center', gap: space.sm }}>
        {w.emoji ? <T style={{ fontSize: 40, lineHeight: 50 }}>{w.emoji}</T> : null}
        <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
          <IconButton icon="speaker" label="Nghe lại" size={28} onPress={() => speak(w.word)} />
          <IconButton icon="headphones" label="Nghe chậm" size={20} onPress={() => speak(w.word, 0.55)} />
        </View>
        {w.pos && w.pos !== 'phr' ? <Pill label={w.pos} /> : null}
      </Card>

      <View style={{ gap: 6 }}>
        <T kind="caption">1. TỪ TIẾNG ANH</T>
        <T kind="sub" center style={{ letterSpacing: 1 }}>
          Gợi ý: {hint}
        </T>
        <TextInput
          value={typed}
          onChangeText={setTyped}
          editable={!result}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          returnKeyType="done"
          placeholder="Gõ tiếng Anh…"
          placeholderTextColor={c.sub}
          style={inputStyle(wordOk)}
        />
        {w.ipa ? (
          <T kind="sub" center>
            Phiên âm: {w.ipa}
          </T>
        ) : null}
        {result && !wordOk ? (
          <T kind="sub" center color={c.bad}>
            Đúng là: {w.word}
          </T>
        ) : null}
      </View>

      <View style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <T kind="caption">2. NGHĨA TIẾNG VIỆT</T>
          {!result ? (
            <Pressable
              hitSlop={8}
              onPress={() => setSettings({ meaningInput: mode === 'type' ? 'tiles' : 'type' })}
              accessibilityRole="button"
            >
              <T kind="caption" color={c.primary}>
                {mode === 'type' ? 'Ghép chữ thay vì gõ' : 'Tự gõ nghĩa'}
              </T>
            </Pressable>
          ) : null}
        </View>
        {mode === 'type' ? (
          <>
            <TextInput
              value={typedVi}
              onChangeText={setTypedVi}
              editable={!result}
              autoCorrect={false}
              spellCheck={false}
              returnKeyType="done"
              placeholder="Gõ nghĩa tiếng Việt…"
              placeholderTextColor={c.sub}
              style={inputStyle(meaningOk)}
            />
            {!result ? (
              <T kind="sub" center>
                Có dấu hay không đều được · gõ một nghĩa bất kỳ
              </T>
            ) : null}
          </>
        ) : (
          <LetterFill
            word={ex.plain}
            hidden={ex.hidden}
            tiles={ex.tiles}
            slots={slots}
            onChange={setSlots}
            result={result ? (meaningOk ? 'right' : 'wrong') : undefined}
          />
        )}
        {result ? (
          <T kind="h2" center color={meaningOk ? c.good : c.primary}>
            {w.vi}
          </T>
        ) : null}
      </View>

      {!result ? <Button title="Kiểm tra" onPress={check} disabled={!typed.trim() || !complete} /> : null}
    </View>
  );
}


function SentenceWithBlank({ before, after, fill, ok }: { before: string; after: string; fill?: string; ok?: boolean }) {
  const c = useColors();
  return (
    <T style={{ fontSize: 18, lineHeight: 28 }}>
      {before}
      <T style={{ fontSize: 18, lineHeight: 28, fontWeight: '700', color: fill ? (ok ? c.good : c.bad) : c.primary }}>{fill ?? ' _______ '}</T>
      {after}
    </T>
  );
}

function WordChoice({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: 'meaning' | 'reverse' | 'listen' | 'blank' }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const c = useColors();
  const [picked, setPicked] = useState<string | null>(null);
  const w = ex.word;
  useSpeakOnMount(w.word, ex.kind === 'listen');
  const label = (o: Word) => (ex.kind === 'meaning' ? o.vi : o.word);
  return (
    <View style={{ gap: space.lg }}>
      {ex.kind === 'meaning' ? (
        <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
          <T kind="hero" center>
            {w.word}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            {w.ipa ? <T kind="sub">{w.ipa}</T> : null}
            <IconButton icon="speaker" label="Nghe" onPress={() => speak(w.word)} size={18} />
          </View>
        </Card>
      ) : ex.kind === 'reverse' ? (
        <Card style={{ alignItems: 'center', gap: space.sm, paddingVertical: space.xl }}>
          {w.emoji ? <T style={{ fontSize: 40, lineHeight: 50 }}>{w.emoji}</T> : null}
          <T kind="title" center color={c.primary}>
            {w.vi}
          </T>
        </Card>
      ) : ex.kind === 'listen' ? (
        <View style={{ alignItems: 'center', gap: space.sm }}>
          <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
            <IconButton icon="speaker" label="Nghe lại" size={40} onPress={() => speak(w.word)} />
            <IconButton icon="headphones" label="Nghe chậm" size={24} onPress={() => speak(w.word, 0.55)} />
          </View>
          <T kind="sub">Chạm loa để nghe lại · tai nghe = đọc chậm</T>
        </View>
      ) : ex.kind === 'blank' ? (
        <Card style={{ gap: space.sm }}>
          <SentenceWithBlank before={ex.blank.before} after={ex.blank.after} fill={result ? ex.blank.answer : undefined} ok={result?.ok} />
          {w.exVi ? <T kind="sub">{w.exVi}</T> : null}
        </Card>
      ) : null}
      <View style={{ gap: space.sm }}>
        {ex.options.map((o) => (
          <Choice
            key={o.id}
            big={ex.kind !== 'meaning'}
            label={label(o)}
            state={!result ? 'idle' : o.id === w.id ? 'right' : o.id === picked ? 'wrong' : 'dim'}
            onPress={() => {
              setPicked(o.id);
              onAnswer(o.id === w.id);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function TransEnVi({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: 'transEnVi' }>; result: Result; onAnswer: (ok: boolean, detail?: string) => void }) {
  const [picked, setPicked] = useState<string | null>(null);
  const w = ex.word;
  useSpeakOnMount(w.ex!);
  return (
    <View style={{ gap: space.lg }}>
      <Card style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
        <T style={{ flex: 1, fontSize: 18, lineHeight: 28 }}>{w.ex}</T>
        <IconButton icon="speaker" label="Nghe câu" onPress={() => speak(w.ex!)} size={18} />
      </Card>
      <View style={{ gap: space.sm }}>
        {ex.options.map((o) => (
          <Choice
            key={o}
            label={o}
            state={!result ? 'idle' : o === w.exVi ? 'right' : o === picked ? 'wrong' : 'dim'}
            onPress={() => {
              setPicked(o);
              onAnswer(o === w.exVi, `${w.word} — ${w.vi}`);
            }}
          />
        ))}
      </View>
    </View>
  );
}

function Tile({ label, onPress, used, disabled }: { label: string; onPress: () => void; used?: boolean; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      disabled={disabled || used}
      style={({ pressed }) => ({
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderBottomWidth: pressed ? 1.5 : 3.5,
        borderColor: c.line,
        backgroundColor: used ? c.cardAlt : c.card,
        opacity: used ? 0.35 : 1,
        transform: pressed ? [{ translateY: 2 }] : undefined,
      })}
    >
      <T style={{ fontSize: 17, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
}

function Build({
  ex,
  result,
  onAnswer,
  onDragChange,
}: {
  ex: Extract<Exercise, { kind: 'buildWord' | 'buildSentence' }>;
  result: Result;
  onAnswer: (ok: boolean, detail?: string) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  const c = useColors();
  const [sel, setSel] = useState<number[]>([]);
  const w = ex.word;
  const sentence = ex.kind === 'buildSentence';
  const multi = /\s/.test(w.word.trim());
  const joined = sel.map((i) => ex.tiles[i]).join(sentence || multi ? ' ' : '');
  const target = sentence ? ex.answer : w.word;
  const check = () => onAnswer(normalizeAnswer(joined) === normalizeAnswer(target), sentence ? `${w.ex}\n${w.exVi ?? ''}` : undefined);
  return (
    <View style={{ gap: space.lg }}>
      <Card style={{ gap: space.sm, alignItems: sentence ? 'stretch' : 'center' }}>
        {sentence ? (
          <T style={{ fontSize: 18, lineHeight: 28 }}>{w.exVi}</T>
        ) : (
          <>
            {w.emoji ? <T style={{ fontSize: 40, lineHeight: 50 }}>{w.emoji}</T> : null}
            <T kind="title" center color={c.primary}>
              {w.vi}
            </T>
            <IconButton icon="speaker" label="Nghe" onPress={() => speak(w.word)} size={18} />
          </>
        )}
      </Card>
      {sentence ? (
        // Câu: các từ đã chọn kéo thả được để đổi chỗ, chạm để gỡ ra
        <ReorderTiles
          labels={sel.map((i) => ex.tiles[i])}
          disabled={!!result}
          borderColor={result ? (result.ok ? c.good : c.bad) : c.line}
          onRemove={(k) => setSel((s) => s.filter((_, j) => j !== k))}
          onReorder={(from, to) =>
            setSel((s) => {
              const next = [...s];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved);
              return next;
            })
          }
          onDragChange={onDragChange}
        />
      ) : (
        <View
          style={{
            minHeight: 64,
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: space.sm,
            padding: space.sm,
            borderBottomWidth: 2,
            borderColor: result ? (result.ok ? c.good : c.bad) : c.line,
            justifyContent: 'center',
          }}
        >
          {sel.map((i, k) => (
            <Tile key={`${i}-${k}`} label={ex.tiles[i]} disabled={!!result} onPress={() => setSel((s) => s.filter((_, j) => j !== k))} />
          ))}
        </View>
      )}
      {sentence && sel.length > 1 && !result ? (
        <T kind="sub" center>
          Giữ và kéo một từ để đổi vị trí · chạm để gỡ ra
        </T>
      ) : null}
      {result && !result.ok ? (
        <T color={c.good} style={{ fontWeight: '700' }} center={!sentence}>
          {target}
        </T>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' }}>
        {ex.tiles.map((t, i) => (
          <Tile key={i} label={t} used={sel.includes(i)} disabled={!!result} onPress={() => setSel((s) => [...s, i])} />
        ))}
      </View>
      {!result ? <Button title="Kiểm tra" onPress={check} disabled={sel.length < ex.tiles.length} /> : null}
    </View>
  );
}

function Typing({ ex, result, onAnswer }: { ex: Extract<Exercise, { kind: 'typeBlank' | 'spell' }>; result: Result; onAnswer: (ok: boolean) => void }) {
  const c = useColors();
  const [typed, setTyped] = useState('');
  const w = ex.word;
  useSpeakOnMount(w.word, ex.kind === 'spell');
  const accepted = ex.kind === 'typeBlank' ? [ex.blank.answer, w.word] : [w.word];
  const target = ex.kind === 'typeBlank' ? ex.blank.answer : w.word;
  const hint = target
    .split('')
    .map((ch, i) => (i === 0 || ch === ' ' || ch === '-' ? ch : '_'))
    .join(' ');
  const check = () => onAnswer(accepted.some((a) => normalizeAnswer(a) === normalizeAnswer(typed)));
  return (
    <View style={{ gap: space.lg }}>
      {ex.kind === 'typeBlank' ? (
        <Card style={{ gap: space.sm }}>
          <SentenceWithBlank before={ex.blank.before} after={ex.blank.after} fill={result ? ex.blank.answer : undefined} ok={result?.ok} />
          {w.exVi ? <T kind="sub">{w.exVi}</T> : null}
        </Card>
      ) : (
        <Card style={{ alignItems: 'center', gap: space.sm }}>
          <View style={{ flexDirection: 'row', gap: space.lg, alignItems: 'center' }}>
            <IconButton icon="speaker" label="Nghe lại" size={32} onPress={() => speak(w.word)} />
            <IconButton icon="headphones" label="Nghe chậm" size={22} onPress={() => speak(w.word, 0.55)} />
          </View>
          <T kind="h2" color={c.primary} center>
            {w.vi}
          </T>
        </Card>
      )}
      <T kind="sub" center style={{ letterSpacing: 1 }}>
        Gợi ý: {hint}
      </T>
      <TextInput
        value={typed}
        onChangeText={setTyped}
        editable={!result}
        autoFocus
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="done"
        onSubmitEditing={() => typed.trim() && check()}
        placeholder="Gõ tiếng Anh…"
        placeholderTextColor={c.sub}
        style={{
          backgroundColor: result ? (result.ok ? c.goodSoft : c.badSoft) : c.card,
          borderColor: result ? (result.ok ? c.good : c.bad) : c.line,
          borderWidth: 1.5,
          borderRadius: radius.md,
          padding: space.lg,
          fontSize: 20,
          fontWeight: '600',
          color: c.text,
          textAlign: 'center',
        }}
      />
      {!result ? <Button title="Kiểm tra" onPress={check} disabled={!typed.trim()} /> : null}
    </View>
  );
}

function Match({ words, onAnswer }: { words: Word[]; onAnswer: (ok: boolean, detail?: string) => void }) {
  const c = useColors();
  const [right] = useState(() => shuffle(words));
  const [left] = useState(() => shuffle(words));
  const [selL, setSelL] = useState<string | null>(null);
  const [selR, setSelR] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [errors, setErrors] = useState(0);

  useEffect(() => {
    if (!selL || !selR) return;
    if (selL === selR) {
      haptic.success();
      speak(words.find((w) => w.id === selL)!.word);
      const m = [...matched, selL];
      setMatched(m);
      setSelL(null);
      setSelR(null);
      if (m.length === words.length) setTimeout(() => onAnswer(errors === 0, errors ? `Nối sai ${errors} lần` : 'Nối đúng hết!'), 250);
    } else {
      haptic.error();
      setErrors((e) => e + 1);
      setWrongPair([selL, selR]);
      const t = setTimeout(() => {
        setWrongPair(null);
        setSelL(null);
        setSelR(null);
      }, 500);
      return () => clearTimeout(t);
    }
  }, [selL, selR]); // eslint-disable-line react-hooks/exhaustive-deps

  const cell = (id: string, label: string, side: 'L' | 'R') => {
    const done = matched.includes(id);
    const sel = side === 'L' ? selL === id : selR === id;
    const bad = wrongPair && (side === 'L' ? wrongPair[0] === id : wrongPair[1] === id);
    return (
      <Pressable
        key={id}
        disabled={done}
        onPress={() => {
          haptic.tap();
          if (side === 'L') {
            setSelL(id);
            speak(label);
          } else setSelR(id);
        }}
        style={{
          minHeight: 56,
          justifyContent: 'center',
          paddingHorizontal: space.md,
          paddingVertical: space.sm,
          borderRadius: radius.md,
          borderWidth: 1.5,
          borderBottomWidth: 3.5,
          borderColor: bad ? c.bad : sel ? c.primary : c.line,
          backgroundColor: bad ? c.badSoft : sel ? c.primarySoft : c.card,
          opacity: done ? 0.3 : 1,
        }}
      >
        <T center style={{ fontWeight: side === 'L' ? '700' : '400' }}>
          {label}
        </T>
      </Pressable>
    );
  };

  return (
    <View style={{ flexDirection: 'row', gap: space.md }}>
      <View style={{ flex: 1, gap: space.sm }}>{left.map((w) => cell(w.id, w.word, 'L'))}</View>
      <View style={{ flex: 1, gap: space.sm }}>{right.map((w) => cell(w.id, shortVi(w.vi), 'R'))}</View>
    </View>
  );
}
