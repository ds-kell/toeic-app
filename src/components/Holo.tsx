import { useEffect, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { haptic } from '@/lib/feedback';
import { radius, space, type, useColors } from '@/theme';
import { Icon, type IconName } from './Icon';

// Các mảnh ghép của theme đa sắc. Gradient vẽ bằng backgroundImage của View, không cần thư viện native thêm.

/** Lớp nền gradient nằm dưới nội dung; có `ring` thì viền 1.5 px cầu vồng bao quanh. */
export function HoloFill({ image, color, ring, radius: r }: { image?: string; color?: string; ring?: string; radius: number }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: r, backgroundImage: ring ?? image, backgroundColor: ring ? undefined : color }]}>
      {ring ? <View style={{ position: 'absolute', top: 1.5, right: 1.5, bottom: 1.5, left: 1.5, borderRadius: r - 1.5, backgroundImage: image, backgroundColor: color }} /> : null}
    </View>
  );
}

/** Quầng sáng đầu trang: cuộn theo nội dung nên phần chữ bên dưới luôn nằm trên nền phẳng. `bleed` = phần đệm của khung cha cần tràn qua. */
export function Glow({ bleed = 0 }: { bleed?: number }) {
  const c = useColors();
  if (!c.g) return null;
  return <View pointerEvents="none" style={{ position: 'absolute', top: -bleed, left: -bleed, right: -bleed, height: 460, backgroundImage: c.g.page }} />;
}

/** Vòng tròn viền cầu vồng (level, huy hiệu, kết quả). */
export function HoloRing({ size, fill, children }: { size: number; fill: string; children: ReactNode }) {
  const c = useColors();
  const w = c.g ? Math.max(2.5, size * 0.045) : 0;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, padding: w, backgroundImage: c.g?.ring }}>
      <View style={{ flex: 1, borderRadius: size / 2, backgroundColor: c.g ? c.card : undefined, overflow: 'hidden' }}>
        <View style={{ flex: 1, backgroundColor: fill, alignItems: 'center', justifyContent: 'center' }}>{children}</View>
      </View>
    </View>
  );
}

/** Vệt sáng lướt qua đúng một lần khi hiện ra; tắt khi máy bật giảm chuyển động. */
function Sheen({ image }: { image: string }) {
  const still = useReducedMotion();
  const x = useSharedValue(-1);
  useEffect(() => {
    if (!still) x.value = withDelay(350, withTiming(1, { duration: 1100 }));
  }, [still, x]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: `${x.value * 100}%` }] }));
  if (still) return null;
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundImage: image }, move]} />;
}

/** Thẻ chính của màn hình: việc nên làm tiếp theo. */
export function HeroCard({ icon, eyebrow, title, topic, sub, onPress }: { icon: IconName; eyebrow: string; title: string; topic?: string; sub: string; onPress: () => void }) {
  const c = useColors();
  const g = c.g;
  const fg = g?.onHero ?? c.text;
  const accent = g?.onHero ?? c.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          padding: space.lg,
          paddingVertical: g ? 22 : space.lg,
          borderRadius: g ? radius.xl : radius.lg,
          overflow: 'hidden',
          backgroundColor: g ? undefined : c.primarySoft,
        },
        pressed && { opacity: 0.85, transform: [{ scale: 0.985 }] },
      ]}
    >
      {g ? <HoloFill image={g.hero} ring={g.heroRing} radius={radius.xl} /> : null}
      {g ? <Sheen image={g.sheen} /> : null}
      <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: g?.heroChip ?? c.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={24} color={g?.onHero ?? c.onPrimary} />
      </View>
      <View style={{ flex: 1, gap: g ? 2 : 0 }}>
        <Text style={[type.caption, { color: accent }]}>{eyebrow}</Text>
        <Text style={[type.h2, g && { fontSize: 19 }, { color: fg }]}>{title}</Text>
        {topic ? (
          <Text style={[type.body, { color: fg, fontWeight: '700' }]} numberOfLines={2}>
            {topic}
          </Text>
        ) : null}
        <Text style={[type.sub, { color: g?.onHeroSub ?? c.sub }]}>{sub}</Text>
      </View>
      <Icon name="play" size={20} color={accent} />
    </Pressable>
  );
}
