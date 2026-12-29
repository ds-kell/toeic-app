import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, SectionTitle, T } from '@/components/ui';
import { PART_GUIDES } from '@/data/guide';
import { PART_NAME } from '@/data/mock';
import { space, useColors } from '@/theme';

export default function Guide() {
  const c = useColors();
  const params = useLocalSearchParams<{ part?: string }>();
  const i = Math.max(0, PART_GUIDES.findIndex((g) => String(g.part) === params.part));
  const g = PART_GUIDES[i];
  const next = PART_GUIDES[i + 1];

  return (
    <>
      <Stack.Screen options={{ title: `Part ${g.part} · ${PART_NAME[g.part]}`, headerLargeTitleEnabled: false }} />
      <Screen>
        <Card ring style={{ gap: space.sm }}>
          <T>{g.about}</T>
          <T kind="h2" color={c.primary}>{`Mục tiêu 700: đúng ${g.goal}/${g.total} câu`}</T>
        </Card>

        <SectionTitle>Cách làm</SectionTitle>
        <Card style={{ gap: space.md }}>
          {g.steps.map((x, k) => (
            <View key={x} style={{ flexDirection: 'row', gap: space.md }}>
              <T kind="h2" color={c.primary} style={{ width: 18 }}>
                {String(k + 1)}
              </T>
              <T style={{ flex: 1 }}>{x}</T>
            </View>
          ))}
        </Card>

        {g.example ? (
          <Card tone="primary" style={{ gap: 4 }}>
            <T kind="h2">{g.example.en}</T>
            <T>{g.example.note}</T>
          </Card>
        ) : null}

        <SectionTitle>Bẫy hay gặp</SectionTitle>
        <Card style={{ gap: space.lg }}>
          {g.traps.map((x) => (
            <View key={x.sign} style={{ gap: 4 }}>
              <T kind="h2">{x.sign}</T>
              <T>{x.fix}</T>
            </View>
          ))}
        </Card>

        <SectionTitle>Cách luyện</SectionTitle>
        <Card style={{ gap: space.md }}>
          {g.train.map((x) => (
            <View key={x} style={{ flexDirection: 'row', gap: space.md }}>
              <Icon name="bulb" size={18} color={c.primary} />
              <T style={{ flex: 1 }}>{x}</T>
            </View>
          ))}
        </Card>

        <Button title={g.cta} icon="play" onPress={() => router.push(g.href as Parameters<typeof router.push>[0])} />
        {next ? <Button title={`Xem tiếp Part ${next.part}`} variant="soft" onPress={() => router.setParams({ part: String(next.part) })} /> : null}
      </Screen>
    </>
  );
}
