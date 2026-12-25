import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, SectionTitle, T } from '@/components/ui';
import { GRAMMAR } from '@/data/grammar';
import { LESSONS } from '@/data/grammar-lessons';
import { TOPIC_QUIZ_SIZE } from '@/lib/session';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function GrammarTopic() {
  const c = useColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const t = GRAMMAR.find((x) => x.id === id);
  if (!t) return null;
  const g = state.grammar[t.id];
  const wrongHere = state.wrong.filter((k) => k.startsWith(`${t.id}#`)).length;
  const exam = t.questions.filter((q) => q.source).length;
  const n = Math.min(TOPIC_QUIZ_SIZE, t.questions.length);
  const lesson = LESSONS[t.id] ?? [];

  return (
    <>
      <Stack.Screen options={{ title: t.name, headerLargeTitleEnabled: false }} />
      <Screen>
        <SectionTitle>Luyện tập</SectionTitle>
        <Card style={{ gap: space.md }}>
          <T kind="sub">
            {t.questions.length} câu{exam ? ` (${exam} trong 10 đề tự soạn)` : ''}
            {g ? ` · đã làm ${g.answered} lượt · đúng ${Math.round((g.correct / g.answered) * 100)}%` : ''}
            {wrongHere ? ` · ${wrongHere} câu đang sai` : ''}
          </T>
          <Button title={n < t.questions.length ? `Làm ${n} câu ngẫu nhiên` : `Làm ${n} câu`} icon="play" onPress={() => router.push(`/learn/quiz?src=topic&topic=${t.id}`)} />
        </Card>
        {lesson.length > 0 && <SectionTitle>Bài học</SectionTitle>}
        {lesson.map((sec, i) => (
          <Card key={i} style={{ gap: space.sm }}>
            <T kind="h2">{`${i + 1}. ${sec.h}`}</T>
            {sec.text ? <T>{sec.text}</T> : null}
            {sec.points?.map((p, j) => (
              <View key={j} style={{ flexDirection: 'row', gap: space.sm }}>
                <T color={c.primary}>•</T>
                <T style={{ flex: 1 }}>{p}</T>
              </View>
            ))}
            {sec.ex?.map(([en, vi], j) => (
              <View key={`e${j}`} style={{ borderLeftWidth: 3, borderLeftColor: c.primary, paddingLeft: space.sm, gap: 2 }}>
                <T style={{ fontStyle: 'italic' }}>{en}</T>
                <T kind="sub">{vi}</T>
              </View>
            ))}
          </Card>
        ))}

        <SectionTitle>Mẹo làm bài</SectionTitle>
        <Card style={{ gap: space.md }}>
          {t.tips.map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: space.sm }}>
              <Icon name="bulb" size={16} color={c.gold} style={{ marginTop: 3 }} />
              <T style={{ flex: 1 }}>{tip}</T>
            </View>
          ))}
        </Card>

      </Screen>
    </>
  );
}
