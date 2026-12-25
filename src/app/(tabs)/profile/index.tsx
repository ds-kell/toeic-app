import { router, Stack } from 'expo-router';
import { Pressable, View } from 'react-native';
import { HoloRing } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Card, Progress, Screen, SectionTitle, StatTile, T } from '@/components/ui';
import { GRAMMAR } from '@/data/grammar';
import { ACHIEVEMENTS } from '@/lib/achievements';
import { dayKey, isMature } from '@/lib/srs';
import { bestStreakOf, levelOf, streakOf, totalXpOf, useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const WEEKS = 12;

export default function Profile() {
  const c = useColors();
  const { state } = useStore();
  const xp = totalXpOf(state);
  const lv = levelOf(xp);
  const cards = Object.values(state.cards);
  const goal = state.settings.dailyGoal;

  // Heatmap 12 tuần, cột = tuần, hàng = thứ (T2 → CN)
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const dow = (start.getDay() + 6) % 7; // T2 = 0
  start.setDate(start.getDate() - dow - (WEEKS - 1) * 7);
  const weeks = Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = new Date(start);
      day.setDate(start.getDate() + w * 7 + d);
      const future = day.getTime() > Date.now();
      return { xp: state.daily[dayKey(day.getTime())]?.xp ?? 0, future };
    }),
  );
  // Theme đa sắc: mỗi tuần một sắc, đậm nhạt theo lượng XP
  const hueOf = (week: number) => (c.g ? c.g.spectrum[Math.round((week / (WEEKS - 1)) * (c.g.spectrum.length - 1))] : c.good);
  const heat = (v: number, future: boolean, hue: string) => {
    if (future) return 'transparent';
    if (!v) return c.cardAlt;
    const r = v / goal;
    return r >= 1 ? hue : r >= 0.5 ? hue + 'AA' : hue + '55';
  };

  const grammarRows = GRAMMAR.map((t) => {
    const g = state.grammar[t.id];
    return { id: t.id, name: t.name, acc: g?.answered ? g.correct / g.answered : null };
  })
    .filter((r) => r.acc !== null)
    .sort((a, b) => (a.acc ?? 0) - (b.acc ?? 0))
    .slice(0, 4);

  const unlocked = ACHIEVEMENTS.filter((a) => a.value(state) >= a.goal).length;

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Hồ sơ',
          headerRight: () => (
            <Pressable onPress={() => router.push('/profile/settings')} hitSlop={10} style={{ paddingHorizontal: 8 }} accessibilityLabel="Cài đặt">
              <Icon name="gear" size={22} color={c.primary} />
            </Pressable>
          ),
        }}
      />
      <Screen>
        <Card ring style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <HoloRing size={64} fill={c.g ? c.primarySoft : c.purple}>
            <T kind="title" color={c.g ? c.primary : c.onPrimary}>
              {lv.level}
            </T>
          </HoloRing>
          <View style={{ flex: 1, gap: 6 }}>
            <T kind="h2">Level {lv.level}</T>
            <Progress value={lv.progress} color={c.purple} />
            <T kind="sub">
              {xp} XP · mục tiêu {state.settings.targetScore}+ TOEIC
            </T>
          </View>
        </Card>

        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <StatTile icon="flame" color={c.fire} value={streakOf(state.daily)} label="streak" />
          <StatTile icon="trophy" color={c.gold} value={bestStreakOf(state.daily)} label="kỷ lục" />
          <StatTile icon="cards" color={c.primary} value={cards.length} label="từ đã gặp" />
          <StatTile icon="brain" color={c.good} value={cards.filter(isMature).length} label="đã thuộc" />
        </View>

        <SectionTitle>{`Lịch học ${WEEKS} tuần`}</SectionTitle>
        <Card style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', gap: 4, justifyContent: 'space-between' }}>
            {weeks.map((col, i) => (
              <View key={i} style={{ gap: 4, flex: 1 }}>
                {col.map((d, j) => (
                  <View key={j} style={{ aspectRatio: 1, borderRadius: 4, backgroundColor: heat(d.xp, d.future, hueOf(i)) }} />
                ))}
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'flex-end' }}>
            <T kind="sub" style={{ fontSize: 11 }}>
              Ít
            </T>
            {[c.cardAlt, hueOf(6) + '55', hueOf(6) + 'AA', hueOf(6)].map((bg) => (
              <View key={bg} style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: bg }} />
            ))}
            <T kind="sub" style={{ fontSize: 11 }}>
              Đạt mục tiêu
            </T>
          </View>
        </Card>

        {grammarRows.length ? (
          <>
            <SectionTitle>Ngữ pháp cần cải thiện</SectionTitle>
            <Card style={{ gap: space.md }}>
              {grammarRows.map((r) => (
                <Pressable key={r.id} onPress={() => router.push(`/grammar/${r.id}`)} style={{ gap: 4 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T style={{ flex: 1 }}>{r.name}</T>
                    <T kind="sub" style={{ fontWeight: '700' }}>
                      {Math.round((r.acc ?? 0) * 100)}%
                    </T>
                  </View>
                  <Progress value={r.acc ?? 0} height={5} color={(r.acc ?? 0) >= 0.8 ? c.good : (r.acc ?? 0) >= 0.5 ? c.warn : c.bad} />
                </Pressable>
              ))}
            </Card>
          </>
        ) : null}

        <SectionTitle>{`Huy hiệu · ${unlocked}/${ACHIEVEMENTS.length}`}</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
          {ACHIEVEMENTS.map((a) => {
            const v = a.value(state);
            const done = v >= a.goal;
            return (
              <Card key={a.id} style={{ width: '31.5%', flexGrow: 1, alignItems: 'center', gap: 4, padding: space.md, opacity: done ? 1 : 0.55 }}>
                {done ? (
                  <HoloRing size={42} fill={c.g ? c.warnSoft : c.gold + '33'}>
                    <Icon name={a.icon} size={20} color={c.gold} />
                  </HoloRing>
                ) : (
                  <View style={{ width: 42, height: 42, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: c.cardAlt }}>
                    <Icon name="lock" size={20} color={c.sub} />
                  </View>
                )}
                <T kind="h2" center style={{ fontSize: 13 }} numberOfLines={1}>
                  {a.title}
                </T>
                <T kind="sub" center style={{ fontSize: 10, lineHeight: 13 }} numberOfLines={2}>
                  {done ? a.desc : `${Math.min(v, a.goal)}/${a.goal}`}
                </T>
              </Card>
            );
          })}
        </View>
      </Screen>
    </>
  );
}
