import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { MarkedSentence } from '@/components/MarkedSentence';
import { Button, Card, Divider, Pill, Screen, SectionTitle, T } from '@/components/ui';
import { findSentenceSet, setWordIds } from '@/data/sentences';
import { sentenceProgress } from '@/lib/sentences';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function SentenceSetScreen() {
  const c = useColors();
  const { set: id } = useLocalSearchParams<{ set: string }>();
  const { state } = useStore();
  const set = findSentenceSet(id);
  if (!set) return null;
  const p = sentenceProgress(state, set);
  const words = setWordIds(set);
  const met = words.filter((w) => state.cards[w]).length;

  return (
    <>
      <Stack.Screen options={{ title: `${set.emoji} ${set.en}`, headerLargeTitleEnabled: false }} />
      <Screen>
        <Card style={{ gap: space.md }}>
          <View style={{ gap: 2 }}>
            <T kind="h2">{set.vi}</T>
            <T kind="sub">{`${p.seen}/${p.total} câu đã ôn · ${words.length} từ, ${met} từ đã gặp`}</T>
          </View>
          <Button title="Ôn bộ câu" icon="school" onPress={() => router.push(`/learn/sentences?set=${set.id}`)} />
        </Card>

        <SectionTitle>{`${p.total} câu`}</SectionTitle>
        <T kind="sub">Chạm vào từ được tô màu để xem nghĩa.</T>
        <Card style={{ paddingVertical: 0 }}>
          {set.sentences.map((s, i) => {
            const r = state.sentences[s.id];
            return (
              <View key={s.id}>
                {i > 0 ? <Divider /> : null}
                <View style={{ paddingVertical: space.md, gap: 6 }}>
                  <MarkedSentence sentence={s} />
                  <T kind="sub">{s.vi}</T>
                  {r ? <Pill label={r.ok ? 'Đã nhớ' : 'Cần ôn lại'} color={r.ok ? c.good : c.warn} bg={r.ok ? c.goodSoft : c.warnSoft} style={{ alignSelf: 'flex-start' }} /> : null}
                </View>
              </View>
            );
          })}
        </Card>
      </Screen>
    </>
  );
}
