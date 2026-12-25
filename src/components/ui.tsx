import { useEffect, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { haptic, speak } from '@/lib/feedback';
import { radius, space, tint, type, useColors, type Colors } from '@/theme';
import { Glow, HoloFill } from './Holo';
import { Icon, type IconName } from './Icon';

// ---------- Chữ ----------

type TextKind = keyof typeof type;
export function T({
  kind = 'body',
  color,
  style,
  children,
  numberOfLines,
  center,
}: {
  kind?: TextKind;
  color?: string;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  numberOfLines?: number;
  center?: boolean;
}) {
  const c = useColors();
  const base = kind === 'sub' || kind === 'caption' ? c.sub : c.text;
  return (
    <Text numberOfLines={numberOfLines} style={[type[kind], { color: color ?? base }, center && { textAlign: 'center' }, style]}>
      {children}
    </Text>
  );
}

// ---------- Màn hình cuộn (tự xử lý inset với header/tab native) ----------

export function Screen({ children, contentStyle, ...rest }: ScrollViewProps & { contentStyle?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={{ flex: 1, backgroundColor: c.bg }}
      contentContainerStyle={[{ padding: space.lg, gap: space.md, paddingBottom: space.xxl }, contentStyle]}
      {...rest}
    >
      <Glow />
      {children}
    </ScrollView>
  );
}

export function Loading({ label }: { label?: string }) {
  const c = useColors();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: c.bg }}>
      <ActivityIndicator color={c.primary} size="large" />
      {label ? <T kind="sub">{label}</T> : null}
    </View>
  );
}

// ---------- Thẻ ----------

export function Card({
  children,
  style,
  onPress,
  tone,
  ring,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  /** Viền cầu vồng cho thẻ quan trọng nhất màn hình (chỉ ở theme đa sắc) */
  ring?: boolean;
  tone?: 'good' | 'bad' | 'warn' | 'primary' | 'purple';
}) {
  const c = useColors();
  const bg = tone ? { good: c.goodSoft, bad: c.badSoft, warn: c.warnSoft, primary: c.primarySoft, purple: c.purpleSoft }[tone] : c.card;
  const box: ViewStyle = {
    backgroundColor: bg,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: tone || (ring && c.g) ? 0 : StyleSheet.hairlineWidth,
    borderColor: c.line,
  };
  const edge = ring && c.g ? <HoloFill color={bg} ring={c.g.ring} radius={radius.lg} /> : null;
  if (!onPress)
    return (
      <View style={[box, style]}>
        {edge}
        {children}
      </View>
    );
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [box, style, pressed && { opacity: 0.75, transform: [{ scale: 0.985 }] }]}
    >
      {edge}
      {children}
    </Pressable>
  );
}

// ---------- Nút ----------

/** Màu báo đúng / sai / cảnh báo: không bao giờ bị thay bằng gradient trang trí. */
export function isSignal(c: Colors, color?: string) {
  return color === c.good || color === c.bad || color === c.warn;
}

export function Button({
  title,
  onPress,
  icon,
  variant = 'solid',
  color,
  disabled,
  style,
  small,
}: {
  title: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'solid' | 'soft' | 'outline' | 'ghost';
  color?: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  small?: boolean;
}) {
  const c = useColors();
  const main = color ?? c.primary;
  // Nút chính mang gradient; nút báo đúng/sai giữ màu phẳng
  const holo = variant === 'solid' && !isSignal(c, color) ? c.g : null;
  const bg = variant === 'solid' ? main : variant === 'soft' ? (c.g ? tint(main, c.card) : main + '22') : 'transparent';
  // Màu dark mode sáng hơn → chữ trên nút đặc dùng onPrimary (tối) để đủ tương phản
  const fg = holo ? holo.onCta : variant === 'solid' ? c.onPrimary : main;
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        haptic.light();
        onPress();
      }}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius.md,
          paddingVertical: small ? 9 : 14,
          paddingHorizontal: small ? 12 : 16,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: space.sm,
          borderWidth: variant === 'outline' ? 1.5 : 0,
          borderColor: main,
          overflow: 'hidden',
        },
        pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
        disabled && { opacity: 0.4 },
        style,
      ]}
    >
      {holo ? <HoloFill image={holo.cta} ring={holo.ring} radius={radius.md} /> : null}
      {icon ? <Icon name={icon} size={small ? 16 : 18} color={fg} /> : null}
      <Text style={{ color: fg, fontSize: small ? 14 : 16, fontWeight: '700' }}>{title}</Text>
    </Pressable>
  );
}

export function IconButton({ icon, onPress, color, size = 20, label }: { icon: IconName; onPress: () => void; color?: string; size?: number; label: string }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      hitSlop={10}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [
        { width: size + 16, height: size + 16, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', backgroundColor: c.primarySoft },
        pressed && { opacity: 0.7 },
      ]}
    >
      <Icon name={icon} size={size} color={color ?? c.primary} />
    </Pressable>
  );
}

export function SpeakButton({ text, size = 18 }: { text: string; size?: number }) {
  return <IconButton icon="speaker" size={size} label={`Phát âm ${text}`} onPress={() => speak(text)} />;
}

// ---------- Thanh tiến độ có animation ----------

export function Progress({ value, color, height = 8 }: { value: number; color?: string; height?: number }) {
  const c = useColors();
  const v = useSharedValue(0);
  useEffect(() => {
    v.value = withTiming(Math.min(1, Math.max(0, value)), { duration: 450 });
  }, [value, v]);
  const holo = isSignal(c, color) ? null : c.g;
  // Trượt bằng transform (không đo lại layout). Lớp trong trượt ngược để dải màu đứng yên, thanh dài tới đâu lộ màu tới đó.
  const outer = useAnimatedStyle(() => ({ transform: [{ translateX: `${(v.value - 1) * 100}%` }] }));
  const inner = useAnimatedStyle(() => ({ transform: [{ translateX: `${(1 - v.value) * 100}%` }] }));
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: c.line, overflow: 'hidden' }}>
      <Animated.View style={[{ height, borderRadius: height / 2, overflow: 'hidden', backgroundColor: holo ? undefined : (color ?? c.primary) }, outer]}>
        {holo ? <Animated.View style={[{ height, backgroundImage: holo.bar }, inner]} /> : null}
      </Animated.View>
    </View>
  );
}

// ---------- Ô icon ----------

/** Icon trong ô vuông bo góc. `hue` chọn cặp sắc ở theme đa sắc, `color` là màu ở theme đơn sắc (`solid`: nền đặc). */
export function IconTile({ icon, hue, color, size = 38, solid }: { icon: IconName; hue: number; color: string; size?: number; solid?: boolean }) {
  const c = useColors();
  const tile = c.g?.tiles[hue % c.g.tiles.length];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size >= 44 ? radius.md : radius.sm + 2,
        backgroundColor: tile ? undefined : solid ? color : color + '22',
        backgroundImage: tile?.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon name={icon} size={Math.round(size * 0.53)} color={tile?.fg ?? (solid ? c.onPrimary : color)} />
    </View>
  );
}

// ---------- Nhãn ----------

export function Pill({ label, color, bg, style }: { label: string; color?: string; bg?: string; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.sm, backgroundColor: bg ?? c.primarySoft, alignSelf: 'flex-start' }, style]}>
      <Text style={{ fontSize: 11, fontWeight: '800', color: color ?? c.primary, letterSpacing: 0.3 }}>{label}</Text>
    </View>
  );
}

// ---------- Dòng danh sách ----------

export function Row({
  icon,
  iconColor,
  title,
  subtitle,
  right,
  onPress,
}: {
  icon?: IconName;
  iconColor?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  onPress?: () => void;
}) {
  const c = useColors();
  const content = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
      {icon ? (
        <View style={{ width: 34, height: 34, borderRadius: radius.sm, backgroundColor: (iconColor ?? c.primary) + '22', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={icon} size={18} color={iconColor ?? c.primary} />
        </View>
      ) : null}
      <View style={{ flex: 1 }}>
        <T kind="h2" style={{ fontSize: 16 }}>
          {title}
        </T>
        {subtitle ? <T kind="sub">{subtitle}</T> : null}
      </View>
      {right}
      {onPress && !right ? <Icon name="chevron" size={14} color={c.sub} /> : null}
    </View>
  );
  if (!onPress) return content;
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => pressed && { opacity: 0.6 }}
    >
      {content}
    </Pressable>
  );
}

export function Divider() {
  const c = useColors();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: c.line }} />;
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <T kind="caption" style={{ textTransform: 'uppercase', marginTop: space.sm, marginLeft: space.xs }}>
      {children}
    </T>
  );
}

// ---------- Chọn một trong nhiều ----------

export function Segmented<V extends string | number>({
  value,
  options,
  onChange,
}: {
  value: V;
  options: { value: V; label: string }[];
  onChange: (v: V) => void;
}) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: c.cardAlt, borderRadius: radius.md, padding: 3, gap: 3 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            onPress={() => {
              haptic.tap();
              onChange(o.value);
            }}
            style={{ flex: 1, paddingVertical: 8, borderRadius: radius.sm, alignItems: 'center', backgroundColor: on ? c.card : 'transparent' }}
          >
            <Text style={{ fontWeight: on ? '800' : '600', color: on ? c.primary : c.sub, fontSize: 14 }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function StatTile({ icon, color, value, label }: { icon: IconName; color: string; value: string | number; label: string }) {
  return (
    <Card style={{ flex: 1, alignItems: 'center', gap: 4, paddingVertical: space.md, paddingHorizontal: space.sm }}>
      <Icon name={icon} size={22} color={color} />
      <T kind="h2" style={{ fontSize: 18 }}>
        {String(value)}
      </T>
      <T kind="sub" center style={{ fontSize: 11 }}>
        {label}
      </T>
    </Card>
  );
}
