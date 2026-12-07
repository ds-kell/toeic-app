import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, SectionTitle, T } from '@/components/ui';
import { questionCount, setLabel, setsOfPart, type ReadingSet } from '@/data/reading';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function ReadingList() {
  const c = useColors();
  const { part: p } = useLocalSearchParams<{ part?: string }>();
  const part = p === '6' ? 6 : 7;
  const { state } = useStore();
  const sets = setsOfPart(part);
  const done = sets.filter((s) => state.reading[s.id]).length;

  // Nhóm theo đề, giữ thứ tự
  const groups: { source: string; sets: ReadingSet[] }[] = [];
  for (const s of sets) {
    const g = groups[groups.length - 1];
    if (g?.source === s.source) g.sets.push(s);
    else groups.push({ source: s.source, sets: [s] });
  }

  return (
    <>
      <Stack.Screen options={{ title: part === 6 ? 'Part 6 · Điền đoạn văn' : 'Part 7 · Đọc hiểu', headerLargeTitleEnabled: false }} />
      <Screen>
        <Card style={{ gap: space.md }}>
          <T kind="sub">
            {part === 6
              ? 'Mỗi đoạn văn có 4 chỗ trống: chọn từ, cụm từ hoặc câu phù hợp.'
              : 'Đọc email, quảng cáo, bài báo, tin nhắn… rồi trả lời câu hỏi. Có cả bài 2–3 văn bản.'}
          </T>
          <T kind="sub">{`${sets.length} bài · ${questionCount(sets)} câu · đã làm ${done} bài`}</T>
          <Button title={done < sets.length ? 'Làm bài tiếp theo' : 'Làm ngẫu nhiên một bài'} icon="play" onPress={() => router.push(`/learn/reading?part=${part}`)} />
        </Card>

        {groups.map((g) => (
          <View key={g.source} style={{ gap: space.sm }}>
            <SectionTitle>{g.source}</SectionTitle>
            {g.sets.map((s) => {
              const r = state.reading[s.id];
              const acc = r ? r.correct / r.total : null;
              return (
                <Card key={s.id} onPress={() => router.push(`/learn/reading?set=${s.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
                  <T style={{ flex: 1 }}>{setLabel(s)}</T>
                  {r ? (
                    <T kind="sub" color={acc! >= 0.8 ? c.good : acc! >= 0.5 ? c.warn : c.bad} style={{ fontWeight: '700' }}>
                      {`${r.correct}/${r.total}`}
                    </T>
                  ) : (
                    <T kind="sub">{`${s.questions.length} câu`}</T>
                  )}
                  <Icon name="chevron" size={14} color={c.sub} />
                </Card>
              );
            })}
          </View>
        ))}
      </Screen>
    </>
  );
}
