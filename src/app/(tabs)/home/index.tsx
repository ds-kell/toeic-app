import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler, View } from 'react-native';
import { HeroCard, HoloRing } from '@/components/Holo';
import { Icon, type IconName } from '@/components/Icon';
import { ask } from '@/lib/confirm';
import { LESSON_NEW, LESSON_REVIEW, lessonTopics } from '@/lib/lesson';
import { Button, Card, IconTile, Progress, Screen, SectionTitle, T } from '@/components/ui';
import { dayKey } from '@/lib/srs';
import { dueIds, newIds } from '@/lib/session';
import { currentStage, scoreOf, stagesOf, TARGET } from '@/lib/roadmap';
import { levelOf, streakOf, today, totalXpOf, useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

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
  const topics = lessonTopics(state);
  const stages = stagesOf(state);
  const stage = currentStage(stages, scoreOf(state));

  // Android: vuốt back ở trang chủ là đóng app, nên hỏi lại
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        ask('Thoát ứng dụng?', 'Tiến độ học đã được lưu.', 'Thoát', () => BackHandler.exitApp());
        return true;
      });
      return () => sub.remove();
    }, []),
  );

  // Việc nên làm tiếp theo
  const next: { title: string; topic?: string; sub: string; icon: IconName; go: () => void } =
    due > 0 || fresh > 0
      ? {
          title: 'Bài học hôm nay',
          topic: topics.map((x) => (x.emoji ? `${x.emoji} ${x.vi}` : x.vi)).join(' · '),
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
    { title: 'Luyện nghe', sub: 'Part 2, 3, 4 như đề thi', icon: 'headphones', color: c.good, href: '/home/listening' },
    { title: 'Đọc hiểu Part 7', sub: 'Email, thông báo, bài báo…', icon: 'book', color: c.primary, href: '/learn/reading?part=7' },
    { title: 'Điền đoạn văn Part 6', sub: 'Mỗi bài 4 chỗ trống', icon: 'pencil', color: c.purple, href: '/learn/reading?part=6' },
    { title: 'Nghe chọn từ', sub: 'Luyện tai cho Listening', icon: 'speaker', color: c.good, href: '/learn/vocab?mode=listen' },
    { title: 'Part 5 nhanh', sub: '10 câu trộn chủ điểm', icon: 'pencil', color: c.primary, href: '/learn/quiz?src=mix' },
    { title: 'Thi thử Part 5', sub: '30 câu · 15 phút', icon: 'timer', color: c.fire, href: '/learn/test' },
  ];

  const counters: { value: number; label: string; icon: IconName; color: string; href: Parameters<typeof router.push>[0] }[] = [
    { value: due, label: 'thẻ cần ôn', icon: 'refresh', color: c.warn, href: '/learn/flashcards?src=due' },
    { value: fresh, label: 'từ mới còn lại', icon: 'sparkles', color: c.purple, href: '/learn/flashcards?src=new' },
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
        <Card ring style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <HoloRing size={52} fill={c.primarySoft}>
              <T kind="title" color={c.primary}>
                {lv.level}
              </T>
            </HoloRing>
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
                    backgroundColor: d.xp > 0 && !c.g ? c.fire : c.cardAlt,
                    backgroundImage: d.xp > 0 ? c.g?.week[i] : undefined,
                    borderWidth: d.isToday ? 2 : 0,
                    borderColor: c.g ? c.text : c.fire,
                  }}
                >
                  {d.xp > 0 ? <Icon name="flame" size={16} color={c.g?.onWeek ?? c.onPrimary} /> : null}
                </View>
                <T kind="caption" color={d.isToday ? c.text : c.sub}>
                  {d.label}
                </T>
              </View>
            ))}
          </View>
        </Card>

        {/* Học tiếp */}
        <HeroCard icon={next.icon} eyebrow="HỌC TIẾP" title={next.title} topic={next.topic} sub={next.sub} onPress={next.go} />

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

        <Card onPress={() => router.push('/home/roadmap')} style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <IconTile icon="target" hue={2} color={c.primary} size={44} />
            <View style={{ flex: 1 }}>
              <T kind="h2">{`Lộ trình ${TARGET}+`}</T>
              <T kind="sub">{`Chặng ${stage + 1}/${stages.length} · ${stages[stage].title}`}</T>
            </View>
            <Icon name="chevron" size={14} color={c.sub} />
          </View>
          <Progress value={stages[stage].progress} height={6} />
        </Card>

        <Card onPress={() => router.push('/home/exam')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <IconTile icon="timer" hue={4} color={c.fire} size={44} />
          <View style={{ flex: 1 }}>
            <T kind="h2">Thi thử TOEIC</T>
            <T kind="sub">Thi cả bài, chỉ nghe hoặc chỉ đọc</T>
          </View>
          <Icon name="chevron" size={14} color={c.sub} />
        </Card>

        <SectionTitle>Luyện tập</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
          {activities.map((a, i) => (
            <Card key={a.title} onPress={() => router.push(a.href)} style={{ width: '47.5%', flexGrow: 1, gap: 6 }}>
              <IconTile icon={a.icon} hue={i} color={a.color} />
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
