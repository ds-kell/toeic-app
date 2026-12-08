import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from 'react-native';
import { Choice, FeedbackBar, LearnShell, SessionDone } from '@/components/learn';
import { Button, Card, IconButton, Pill, T } from '@/components/ui';
import { haptic, speak } from '@/lib/feedback';
import { buildVocabQuiz, normalizeAnswer, VOCAB_MODES, type VocabMode } from '@/lib/session';
import { useStore, XP } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const PROMPT: Record<VocabMode, string> = {
  meaning: 'Chọn nghĩa đúng',
  reverse: 'Chọn từ tiếng Anh đúng',
  listen: 'Nghe và chọn từ đúng',
  spell: 'Gõ từ tiếng Anh',
};

export default function VocabQuiz() {
  const c = useColors();
  const params = useLocalSearchParams<{ mode?: VocabMode | 'mix'; topic?: string }>();
  const { state, answerVocab } = useStore();
  const [qs] = useState(() => buildVocabQuiz(state, params.mode ?? 'mix', params.topic));
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null); // id đã chọn hoặc chữ đã gõ
  const [typed, setTyped] = useState('');
  const [score, setScore] = useState(0);

  const q = qs[i];

  useEffect(() => {
    if (q && (q.mode === 'listen' || q.mode === 'spell')) {
      const t = setTimeout(() => speak(q.word.word), 300);
      return () => clearTimeout(t);
    }
  }, [q]);

  if (qs.length < 4) {
    return <SessionDone icon="info" color={c.primary} title="Chưa đủ từ" lines={['Cần ít nhất 4 từ để tạo bài luyện.']} />;
  }

  if (!q) {
    const pct = Math.round((score / qs.length) * 100);
    return (
      <SessionDone
        icon={pct >= 80 ? 'trophy' : 'star'}
        color={pct >= 80 ? c.gold : c.primary}
        title={pct >= 80 ? 'Tuyệt vời!' : 'Hoàn thành!'}
        lines={[`Đúng ${score}/${qs.length} (${pct}%)`, `+${score * XP.vocabCorrect + (qs.length - score) * XP.wrong} XP`, ...(score < qs.length ? ['Từ trả lời sai được đưa vào hàng ôn tập'] : [])]}
      />
    );
  }

  const answered = picked !== null;
  const ok = q.mode === 'spell' ? normalizeAnswer(picked ?? '') === normalizeAnswer(q.word.word) : picked === q.word.id;

  const submit = (value: string) => {
    if (answered) return;
    setPicked(value);
    const right = q.mode === 'spell' ? normalizeAnswer(value) === normalizeAnswer(q.word.word) : value === q.word.id;
    if (right) {
      haptic.success();
      setScore((s) => s + 1);
    } else haptic.error();
    if (q.mode !== 'listen' && q.mode !== 'spell') speak(q.word.word);
    answerVocab(q.word.id, right);
  };

  const next = () => {
    setPicked(null);
    setTyped('');
    setI((x) => x + 1);
  };

  const modeTitle = VOCAB_MODES.find((m) => m.id === q.mode)?.title ?? '';

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <LearnShell
        progress={(i + (answered ? 1 : 0)) / qs.length}
        right={<T kind="sub">{`${i + 1}/${qs.length}`}</T>}
        footer={
          answered ? (
            <FeedbackBar
              ok={ok}
              title={ok ? 'Chính xác!' : 'Chưa đúng'}
              detail={`${q.word.word} ${q.word.ipa ? q.word.ipa + ' ' : ''}— ${q.word.vi}`}
              nextLabel={i + 1 < qs.length ? 'Tiếp tục' : 'Xem kết quả'}
              onNext={next}
            />
          ) : q.mode === 'spell' ? (
            <Button title="Kiểm tra" onPress={() => submit(typed)} disabled={!typed.trim()} />
          ) : null
        }
      >
        <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }} keyboardShouldPersistTaps="handled">
          <View style={{ gap: 6 }}>
            <Pill label={modeTitle.toUpperCase()} color={c.purple} bg={c.purpleSoft} />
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
              {q.word.emoji ? <T style={{ fontSize: 40, lineHeight: 50 }}>{q.word.emoji}</T> : q.word.pos ? <Pill label={q.word.pos} /> : null}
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
                  <T kind="h2" color={c.primary} center>
                    {q.word.vi}
                  </T>
                  {q.word.pos && q.word.pos !== 'phr' ? <T kind="sub">{q.word.pos}</T> : null}
                </Card>
              ) : null}
            </View>
          )}

          {/* Đáp án */}
          {q.mode === 'spell' ? (
            <TextInput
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
