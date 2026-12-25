import { router, Stack } from 'expo-router';
import { View } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { LESSON_NEW, LESSON_REVIEW } from '@/lib/lesson';
import { Button, Card, Progress, Screen, SectionTitle, T } from '@/components/ui';
import { dayKey } from '@/lib/srs';
import { dueIds, newIds } from '@/lib/session';
import { levelOf, streakOf, today, totalXpOf, useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const WEEKDAY = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
}

export default function Home() {
  const c = useColors();
  const { state } = useStore();
  const t = today(state);
  const streak = streakOf(state.daily);
  const due = dueIds(state).length;
  const fresh = newIds(state).length;
  const goal = state.settings.dailyGoal;
  const lv = levelOf(totalXpOf(state));

  // Việc nên làm tiếp theo
  const next: { title: string; sub: string; icon: IconName; go: () => void } =
    due > 0 || fresh > 0
      ? {
          title: 'Bài học hôm nay',
          sub: `${[fresh ? `${Math.min(fresh, LESSON_NEW)} từ mới` : '', due ? `${Math.min(due, LESSON_REVIEW)}/${due} từ cần ôn` : ''].filter(Boolean).join(' · ')} · chọn, câu, viết`,
          icon: 'school',
          go: () => router.push('/learn/lesson'),
        }
      : { title: 'Luyện 10 câu Part 5', sub: 'Từ vựng hôm nay xong rồi, sang ngữ pháp nhé', icon: 'pencil', go: () => router.push('/learn/quiz?src=mix') };

  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const xp = state.daily[dayKey(d.getTime())]?.xp ?? 0;
    return { label: WEEKDAY[d.getDay()], xp, isToday: i === 6 };
  });

  const activities: { title: string; sub: string; icon: IconName; color: string; href: Parameters<typeof router.push>[0]; badge?: number }[] = [
    { title: 'Flashcard', sub: due ? `${due} thẻ đến hạn` : 'Lật thẻ ôn nhanh', icon: 'cards', color: c.gold, href: due ? '/learn/flashcards?src=due' : '/learn/flashcards?src=new' },
    { title: 'Luyện từ tổng hợp', sub: 'Trắc nghiệm, nghe, gõ', icon: 'bolt', color: c.purple, href: '/learn/vocab?mode=mix' },
    { title: 'Nghe chọn từ', sub: 'Luyện tai cho Listening', icon: 'headphones', color: c.good, href: '/learn/vocab?mode=listen' },
    { title: 'Part 5 nhanh', sub: '10 câu trộn chủ điểm', icon: 'pencil', color: c.primary, href: '/learn/quiz?src=mix' },
    { title: 'Thi thử Part 5', sub: '30 câu · 15 phút', icon: 'timer', color: c.fire, href: '/learn/test' },
  ];

  const counters: { value: number; label: string; icon: IconName; color: string; href: Parameters<typeof router.push>[0] }[] = [
    { value: due, label: 'thẻ cần ôn', icon: 'refresh', color: c.warn, href: '/learn/flashcards?src=due' },
    { value: fresh, label: 'từ mới còn lại', icon: 'sparkles', color: c.good, href: '/learn/flashcards?src=new' },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: greeting(),
          headerRight: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8 }}>
              <Icon name="flame" size={20} color={streak ? c.fire : c.sub} />
              <T kind="h2" color={streak ? c.fire : c.sub}>
                {streak}
              </T>
            </View>
          ),
        }}
      />
      <Screen>
        {/* Level + mục tiêu ngày */}
        <Card style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <T kind="title" color={c.primary}>
                {lv.level}
              </T>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <T kind="h2">Level {lv.level}</T>
                <T kind="sub">còn {lv.toNext} XP</T>
              </View>
              <Progress value={lv.progress} color={c.purple} />
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <T kind="sub">Mục tiêu hôm nay</T>
              <T kind="sub" color={t.xp >= goal ? c.good : c.sub} style={{ fontWeight: '700' }}>
                {Math.min(t.xp, goal)}/{goal} XP{t.xp >= goal ? ' ✓' : ''}
              </T>
            </View>
            <Progress value={t.xp / goal} color={t.xp >= goal ? c.good : c.primary} height={10} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {week.map((d, i) => (
              <View key={i} style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 15,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: d.xp > 0 ? c.fire : c.cardAlt,
                    borderWidth: d.isToday ? 2 : 0,
                    borderColor: c.fire,
                  }}
                >
                  {d.xp > 0 ? <Icon name="flame" size={16} color={c.onPrimary} /> : null}
                </View>
                <T kind="caption" color={d.isToday ? c.text : c.sub}>
                  {d.label}
                </T>
              </View>
            ))}
          </View>
        </Card>

        {/* Học tiếp */}
        <Card tone="primary" onPress={next.go} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={next.icon} size={24} color={c.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <T kind="caption" color={c.primary}>
              HỌC TIẾP
            </T>
            <T kind="h2">{next.title}</T>
            <T kind="sub">{next.sub}</T>
          </View>
          <Icon name="play" size={20} color={c.primary} />
        </Card>

        <View style={{ flexDirection: 'row', gap: space.md }}>
          {counters.map((x) => (
            <Card key={x.label} onPress={() => router.push(x.href)} style={{ flex: 1, gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Icon name={x.icon} color={x.color} />
                <Icon name="chevron" size={16} color={c.sub} />
              </View>
              <T kind="title">{x.value}</T>
              <T kind="sub">{x.label}</T>
            </Card>
          ))}
        </View>

        <SectionTitle>Luyện tập</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {activities.map((a) => (
            <Card key={a.title} onPress={() => router.push(a.href)} style={{ width: '47.5%', flexGrow: 1, gap: 6 }}>
              <View style={{ width: 38, height: 38, borderRadius: radius.sm, backgroundColor: a.color + '22', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={a.icon} size={20} color={a.color} />
              </View>
              <T kind="h2" style={{ fontSize: 15 }}>
                {a.title}
              </T>
              <T kind="sub">{a.sub}</T>
            </Card>
          ))}
        </View>

        {state.wrong.length ? (
          <Button
            title={`Ôn lại ${state.wrong.length} câu ngữ pháp làm sai`}
            icon="refresh"
            variant="soft"
            color={c.bad}
            onPress={() => router.push('/learn/quiz?src=wrong')}
          />
        ) : null}
      </Screen>
    </>
  );
}
