import { useState } from 'react';
import { Platform, ScrollView, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Glow, HoloFill } from '@/components/Holo';
import { Icon, type IconName } from '@/components/Icon';
import { Button, Card, IconTile, T } from '@/components/ui';
import { GRAMMAR } from '@/data/grammar';
import { WORDS } from '@/data/vocab';
import { haptic } from '@/lib/feedback';
import { applyReminder } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

const TARGETS = [
  { score: 450, title: '450+', desc: 'Ra trường, chuẩn đầu ra', newPerDay: 10, goal: 30 },
  { score: 650, title: '650+', desc: 'Đi làm văn phòng', newPerDay: 15, goal: 50 },
  { score: 800, title: '800+', desc: 'Công ty nước ngoài', newPerDay: 20, goal: 100 },
  { score: 900, title: '900+', desc: 'Gần như tuyệt đối', newPerDay: 30, goal: 150 },
];
const TIMES = [
  { h: 7, label: '7:00', sub: 'Buổi sáng' },
  { h: 12, label: '12:00', sub: 'Giờ nghỉ trưa' },
  { h: 20, label: '20:00', sub: 'Buổi tối' },
  { h: 22, label: '22:00', sub: 'Trước khi ngủ' },
];

export default function Onboarding() {
  const c = useColors();
  const { completeOnboarding } = useStore();
  const [step, setStep] = useState(0);
  const [target, setTarget] = useState(TARGETS[1]);
  const [hour, setHour] = useState<number | null>(20);

  const finish = async () => {
    let reminder = { enabled: false, hour: hour ?? 20, minute: 0 };
    if (hour !== null && Platform.OS !== 'web') {
      const ok = await applyReminder(true, hour, 0).catch(() => false);
      reminder = { enabled: ok, hour, minute: 0 };
    }
    haptic.success();
    completeOnboarding({ targetScore: target.score, newPerDay: target.newPerDay, dailyGoal: target.goal, reminder });
  };

  const features: { icon: IconName; color: string; title: string; desc: string }[] = [
    { icon: 'cards', color: c.primary, title: `${WORDS.length} từ TOEIC`, desc: 'Học theo chủ đề, ôn lặp lại ngắt quãng như Anki' },
    { icon: 'pencil', color: c.fire, title: 'Ngữ pháp Part 5', desc: `${GRAMMAR.length} chủ điểm, giải thích tiếng Việt, thi thử bấm giờ` },
    { icon: 'search', color: c.good, title: 'Từ điển offline', desc: '106.000+ mục từ Anh – Việt, không cần mạng' },
    { icon: 'flame', color: c.purple, title: 'Streak & XP', desc: 'Mục tiêu mỗi ngày, huy hiệu, nhắc học' },
  ];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <Glow />
      <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', paddingTop: space.md }}>
        {[0, 1, 2].map((s) => (
          <View key={s} style={{ width: s === step ? 24 : 8, height: 8, borderRadius: 4, backgroundColor: s <= step ? c.primary : c.line, backgroundImage: s === step ? c.g?.bar : undefined }} />
        ))}
      </View>
      <ScrollView contentContainerStyle={{ padding: space.xl, gap: space.lg, flexGrow: 1 }}>
        {step === 0 ? (
          <Animated.View key="s0" entering={FadeInRight} style={{ gap: space.lg }}>
            <View style={{ width: 84, height: 84, borderRadius: 24, backgroundColor: c.primary, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: space.xl }}>
              {c.g ? <HoloFill image={c.g.hero} ring={c.g.heroRing} radius={24} /> : null}
              <Icon name="school" size={44} color={c.g?.onHero ?? c.onPrimary} />
            </View>
            <T kind="hero" center>
              TOEIC Mỗi Ngày
            </T>
            <T kind="sub" center style={{ fontSize: 15 }}>
              Mỗi ngày 15 phút: từ vựng, ngữ pháp và từ điển trong một app, dùng được cả khi không có mạng.
            </T>
            <View style={{ gap: space.sm, marginTop: space.md }}>
              {features.map((f, i) => (
                <Card key={f.title} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
                  <IconTile icon={f.icon} hue={i + 1} color={f.color} size={40} />
                  <View style={{ flex: 1 }}>
                    <T kind="h2">{f.title}</T>
                    <T kind="sub">{f.desc}</T>
                  </View>
                </Card>
              ))}
            </View>
          </Animated.View>
        ) : step === 1 ? (
          <Animated.View key="s1" entering={FadeInRight} style={{ gap: space.md }}>
            <T kind="title">Mục tiêu TOEIC của bạn?</T>
            <T kind="sub">App sẽ chọn lượng từ mới và mục tiêu XP mỗi ngày cho phù hợp. Đổi lại được trong Cài đặt.</T>
            {TARGETS.map((t) => {
              const on = t.score === target.score;
              return (
                <Card
                  key={t.score}
                  onPress={() => setTarget(t)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, borderWidth: 2, borderColor: on ? c.primary : 'transparent', backgroundColor: on ? c.primarySoft : c.card }}
                >
                  <T kind="title" color={on ? c.primary : c.text} style={{ width: 72 }}>
                    {t.title}
                  </T>
                  <View style={{ flex: 1 }}>
                    <T kind="h2">{t.desc}</T>
                    <T kind="sub">
                      {t.newPerDay} từ mới/ngày · {t.goal} XP/ngày
                    </T>
                  </View>
                  {on ? <Icon name="check" size={22} color={c.primary} /> : null}
                </Card>
              );
            })}
          </Animated.View>
        ) : (
          <Animated.View key="s2" entering={FadeInRight} style={{ gap: space.md }}>
            <T kind="title">Nhắc học lúc nào?</T>
            <T kind="sub">Mỗi ngày app gửi một thông báo để bạn giữ streak.</T>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
              {TIMES.map((t) => {
                const on = hour === t.h;
                return (
                  <Card
                    key={t.h}
                    onPress={() => setHour(t.h)}
                    style={{ width: '47%', flexGrow: 1, alignItems: 'center', gap: 2, borderWidth: 2, borderColor: on ? c.primary : 'transparent', backgroundColor: on ? c.primarySoft : c.card }}
                  >
                    <Icon name="bell" size={20} color={on ? c.primary : c.sub} />
                    <T kind="title" color={on ? c.primary : c.text}>
                      {t.label}
                    </T>
                    <T kind="sub">{t.sub}</T>
                  </Card>
                );
              })}
            </View>
            <Button title="Không cần nhắc" variant={hour === null ? 'soft' : 'ghost'} color={c.sub} onPress={() => setHour(null)} />
          </Animated.View>
        )}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: space.sm, padding: space.lg }}>
        {step > 0 ? <Button title="Quay lại" variant="soft" style={{ flex: 1 }} onPress={() => setStep(step - 1)} /> : null}
        <Button title={step === 0 ? 'Bắt đầu' : step === 1 ? 'Tiếp tục' : 'Vào học'} style={{ flex: 2 }} onPress={() => (step < 2 ? setStep(step + 1) : finish())} />
      </View>
    </SafeAreaView>
  );
}
