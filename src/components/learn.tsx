import { router } from 'expo-router';
import { type ReactNode, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { haptic } from '@/lib/feedback';
import { useLeaveGuard } from '@/lib/leaveGuard';
import { radius, space, useColors } from '@/theme';
import { Glow, HoloRing } from './Holo';
import { Icon, type IconName } from './Icon';
import { Button, Card, Progress, T } from './ui';

export function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/home');
}

/** `leaveNote`: đang học dở, thoát thì hỏi lại kèm lời nhắc này. Không truyền (màn kết quả) thì thoát ngay. */
export function LearnShell({ children, progress, right, footer, leaveNote }: { children: ReactNode; progress?: number; right?: ReactNode; footer?: ReactNode; leaveNote?: string }) {
  const c = useColors();
  useLeaveGuard(leaveNote !== undefined, 'Thoát bài đang học?', leaveNote ?? '');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'bottom', 'left', 'right']}>
      <Glow />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm }}>
        <Pressable
          onPress={() => {
            haptic.tap();
            close();
          }}
          hitSlop={12}
          accessibilityLabel="Đóng"
          accessibilityRole="button"
        >
          <Icon name="close" size={22} color={c.sub} />
        </Pressable>
        <View style={{ flex: 1 }}>{progress !== undefined ? <Progress value={progress} color={c.session} height={10} /> : null}</View>
        {right}
      </View>
      <View style={{ flex: 1 }}>{children}</View>
      {footer ? <View style={{ paddingHorizontal: space.lg, paddingBottom: space.md, paddingTop: space.sm }}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function SessionDone({
  icon,
  color,
  title,
  lines,
  actions,
}: {
  icon: IconName;
  color: string;
  title: string;
  lines: string[];
  actions?: ReactNode;
}) {
  useEffect(() => {
    haptic.success();
  }, []);
  return (
    <LearnShell footer={<View style={{ gap: space.sm }}>{actions ?? <Button title="Hoàn thành" onPress={close} />}</View>}>
      <View style={{ flex: 1, justifyContent: 'center', padding: space.lg, gap: space.lg }}>
        <Animated.View entering={ZoomIn.springify()} style={{ alignSelf: 'center' }}>
          <HoloRing size={110} fill={color + '22'}>
            <Icon name={icon} size={56} color={color} />
          </HoloRing>
        </Animated.View>
        <Animated.View entering={FadeInDown.delay(150)} style={{ gap: space.md }}>
          <T kind="title" center>
            {title}
          </T>
          <Card style={{ gap: space.sm }}>
            {lines.map((l) => (
              <T key={l} center>
                {l}
              </T>
            ))}
          </Card>
        </Animated.View>
      </View>
    </LearnShell>
  );
}

/** Ô đáp án dùng cho mọi kiểu trắc nghiệm. */
export function Choice({
  label,
  letter,
  state,
  onPress,
  big,
}: {
  label: string;
  letter?: string;
  state: 'idle' | 'selected' | 'right' | 'wrong' | 'dim';
  onPress: () => void;
  big?: boolean;
}) {
  const c = useColors();
  const bg = state === 'right' ? c.goodSoft : state === 'wrong' ? c.badSoft : state === 'selected' ? c.primarySoft : c.card;
  const border = state === 'right' ? c.good : state === 'wrong' ? c.bad : state === 'selected' ? c.primary : c.line;
  return (
    <Pressable
      onPress={onPress}
      disabled={state !== 'idle' && state !== 'selected'}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: space.md,
          backgroundColor: bg,
          borderColor: border,
          borderWidth: 1.5,
          borderBottomWidth: 3.5,
          borderRadius: radius.md,
          paddingVertical: big ? 16 : 13,
          paddingHorizontal: space.lg,
          opacity: state === 'dim' ? 0.5 : 1,
        },
        pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 1.5 },
      ]}
    >
      {letter ? (
        <T kind="h2" color={c.sub} style={{ width: 18 }}>
          {letter}
        </T>
      ) : null}
      <T style={{ flex: 1, fontSize: big ? 18 : 16, fontWeight: big ? '700' : '400' }}>{label}</T>
      {state === 'right' ? <Icon name="check" size={20} color={c.good} /> : state === 'wrong' ? <Icon name="cross" size={20} color={c.bad} /> : null}
    </Pressable>
  );
}

/** Dải phản hồi đúng/sai ở chân màn hình. */
export function FeedbackBar({
  ok,
  title,
  detail,
  tip,
  onNext,
  nextLabel,
}: {
  ok: boolean;
  title: string;
  detail?: string;
  /** Mẹo nhớ hiện dưới đáp án (thường chỉ khi trả lời sai) */
  tip?: string;
  onNext: () => void;
  nextLabel: string;
}) {
  const c = useColors();
  return (
    <Animated.View entering={FadeInDown.duration(220)} style={{ backgroundColor: ok ? c.goodSoft : c.badSoft, borderRadius: radius.lg, padding: space.lg, gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Icon name={ok ? 'check' : 'cross'} size={22} color={ok ? c.good : c.bad} />
        <T kind="h2" color={ok ? c.good : c.bad}>
          {title}
        </T>
      </View>
      {detail ? <T>{detail}</T> : null}
      {tip ? (
        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
          <Icon name="bulb" size={16} color={c.gold} />
          <T kind="sub" style={{ flex: 1 }}>
            {tip}
          </T>
        </View>
      ) : null}
      <Button title={nextLabel} color={ok ? c.good : c.bad} onPress={onNext} />
    </Animated.View>
  );
}
