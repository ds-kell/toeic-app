import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, SectionTitle, T } from '@/components/ui';
import { GRAMMAR } from '@/data/grammar';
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

  return (
    <>
      <Stack.Screen options={{ title: t.name, headerLargeTitleEnabled: false }} />
      <Screen>
        <SectionTitle>Mẹo làm bài</SectionTitle>
        <Card style={{ gap: space.md }}>
          {t.tips.map((tip, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: space.sm }}>
              <Icon name="bulb" size={16} color={c.gold} style={{ marginTop: 3 }} />
              <T style={{ flex: 1 }}>{tip}</T>
            </View>
          ))}
        </Card>

        <SectionTitle>Luyện tập</SectionTitle>
        <Card style={{ gap: space.md }}>
          <T kind="sub">
            {t.questions.length} câu
            {g ? ` · đã làm ${g.answered} lượt · đúng ${Math.round((g.correct / g.answered) * 100)}%` : ''}
            {wrongHere ? ` · ${wrongHere} câu đang sai` : ''}
          </T>
          <Button title={`Làm ${t.questions.length} câu`} icon="play" onPress={() => router.push(`/learn/quiz?src=topic&topic=${t.id}`)} />
        </Card>
      </Screen>
    </>
  );
}
