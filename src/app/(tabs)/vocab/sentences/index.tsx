import { router, Stack } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Card, Progress, Screen, T } from '@/components/ui';
import { SENTENCE_COUNT, SENTENCE_SETS } from '@/data/sentences';
import { sentenceProgress } from '@/lib/sentences';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

export default function SentenceSets() {
  const c = useColors();
  const { state } = useStore();
  return (
    <>
      <Stack.Screen options={{ title: 'Bộ câu', headerLargeTitleEnabled: false }} />
      <Screen>
        <T kind="sub">{`${SENTENCE_SETS.length} bộ · ${SENTENCE_COUNT} câu. Mỗi bộ gom các từ hay đi cùng nhau trong một tình huống TOEIC.`}</T>
        {SENTENCE_SETS.map((s) => {
          const p = sentenceProgress(state, s);
          const done = p.seen === p.total;
          return (
            <Card key={s.id} onPress={() => router.push(`/vocab/sentences/${s.id}`)} style={{ gap: space.sm, paddingVertical: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.cardAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <T style={{ fontSize: 24, lineHeight: 30 }}>{s.emoji}</T>
                </View>
                <View style={{ flex: 1 }}>
                  <T kind="h2">{s.vi}</T>
                  <T kind="sub">{s.en}</T>
                </View>
                {done ? <Icon name="check" size={20} color={c.good} /> : <T kind="sub">{`${p.seen}/${p.total}`}</T>}
              </View>
              <Progress value={p.seen / p.total} color={done ? c.good : c.primary} height={5} />
            </Card>
          );
        })}
      </Screen>
    </>
  );
}
