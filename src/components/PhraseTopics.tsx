import { router, type Href } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Card, Pill, Progress, T } from '@/components/ui';
import { type Topic } from '@/data/vocab';
import { dueIds, topicProgress } from '@/lib/session';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

/** Danh sách chủ đề cụm từ / cấu trúc, mỗi thẻ có emoji + tiến độ. */
export function PhraseTopics({ topics, href }: { topics: Topic[]; href: (id: string) => Href }) {
  const c = useColors();
  const { state } = useStore();
  return (
    <View style={{ gap: space.md }}>
      {topics.map((t, i) => {
        const p = topicProgress(state, t.id);
        const due = dueIds(state, t.id).length;
        const done = p.total > 0 && p.seen === p.total;
        return (
          <Card key={t.id} onPress={() => router.push(href(t.id))} style={{ gap: space.sm, paddingVertical: space.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.cardAlt, backgroundImage: c.g?.tiles[i % c.g.tiles.length].bg, alignItems: 'center', justifyContent: 'center' }}>
                <T style={{ fontSize: 24, lineHeight: 30 }}>{t.emoji}</T>
              </View>
              <View style={{ flex: 1 }}>
                <T kind="h2">{t.vi}</T>
                <T kind="sub">{t.en}</T>
              </View>
              {due ? <Pill label={`${due} cần ôn`} color={c.warn} bg={c.warnSoft} /> : null}
              {done ? <Icon name="check" size={20} color={c.good} /> : <T kind="sub">{`${p.seen}/${p.total}`}</T>}
            </View>
            <Progress value={p.total ? p.seen / p.total : 0} color={done ? c.good : c.primary} height={5} />
          </Card>
        );
      })}
    </View>
  );
}
