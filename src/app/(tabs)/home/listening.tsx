import { router, Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Screen, SectionTitle, Segmented, T } from '@/components/ui';
import { PART2, PART2_GROUPS } from '@/data/listening';
import { PART2_PER_SESSION, talksOf } from '@/lib/listening';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

type Part = '2' | '3' | '4';
const INFO: Record<Part, string> = {
  '2': 'Nghe một câu hỏi và ba câu đáp, chọn câu đáp hợp nhất. Như đề thật, chữ chỉ hiện ra sau khi trả lời.',
  '3': 'Nghe hội thoại của 2–3 người rồi trả lời 3 câu hỏi. Nên đọc câu hỏi trước khi bấm nghe.',
  '4': 'Nghe một người nói: thông báo, tin nhắn thoại, quảng cáo… rồi trả lời 3 câu hỏi.',
};

export default function ListeningHome() {
  const c = useColors();
  const { state } = useStore();
  const params = useLocalSearchParams<{ part?: string }>();
  const part: Part = params.part === '3' || params.part === '4' ? params.part : '2';
  const done = state.listening;
  const color = (a: number) => (a >= 0.8 ? c.good : a >= 0.5 ? c.warn : c.bad);

  const rows =
    part === '2'
      ? PART2_GROUPS.map((g) => {
          const items = PART2.filter((x) => x.group === g.id);
          const seen = items.filter((x) => done[x.id]);
          const right = seen.filter((x) => done[x.id].correct).length;
          return { id: g.id, title: g.name, right, total: seen.length, sub: `${items.length} câu`, note: seen.length ? `Đã làm ${seen.length}/${items.length} câu` : '', href: `/learn/listening?part=2&group=${g.id}` as const };
        })
      : talksOf(part === '3' ? 3 : 4).map((x, i) => {
          const r = done[x.id];
          // Tên bài lộ nội dung nên chỉ hiện sau khi đã làm
          return { id: x.id, title: r ? `Bài ${i + 1} · ${x.title}` : `Bài ${i + 1}`, right: r?.correct ?? 0, total: r?.total ?? 0, sub: `${x.questions.length} câu`, note: x.graphic ? 'Có bảng' : '', href: `/learn/listening?part=${part}&set=${x.id}` as const };
        });
  const pool = part === '2' ? PART2 : talksOf(part === '3' ? 3 : 4);
  const seenCount = pool.filter((x) => done[x.id]).length;

  return (
    <>
      <Stack.Screen options={{ title: 'Luyện nghe', headerLargeTitleEnabled: false }} />
      <Screen>
        <Segmented<Part>
          value={part}
          options={[
            { value: '2', label: 'Part 2' },
            { value: '3', label: 'Part 3' },
            { value: '4', label: 'Part 4' },
          ]}
          onChange={(p) => router.setParams({ part: p })}
        />
        <Card style={{ gap: space.md }}>
          <T kind="h2">{part === '2' ? 'Hỏi – đáp' : part === '3' ? 'Hội thoại' : 'Bài nói'}</T>
          <T kind="sub">{INFO[part]}</T>
          <T kind="sub">{part === '2' ? `${pool.length} câu · đã làm ${seenCount}` : `${pool.length} bài · ${pool.length * 3} câu · đã làm ${seenCount} bài`}</T>
          <Button title={part === '2' ? `Luyện ${PART2_PER_SESSION} câu trộn dạng` : 'Làm bài tiếp theo'} icon="headphones" onPress={() => router.push(`/learn/listening?part=${part}`)} />
        </Card>

        <SectionTitle>{part === '2' ? 'Theo dạng câu hỏi' : 'Danh sách bài'}</SectionTitle>
        {rows.map((r) => (
          <Card key={r.id} onPress={() => router.push(r.href)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
            <View style={{ flex: 1 }}>
              <T>{r.title}</T>
              {r.note ? <T kind="sub">{r.note}</T> : null}
            </View>
            <T kind="sub" color={r.total ? color(r.right / r.total) : c.sub} style={{ fontWeight: r.total ? '700' : '400' }}>
              {r.total ? `Đúng ${r.right}/${r.total}` : r.sub}
            </T>
            <Icon name="chevron" size={14} color={c.sub} />
          </Card>
        ))}
      </Screen>
    </>
  );
}
