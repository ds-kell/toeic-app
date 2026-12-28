import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { HoloFill } from '@/components/Holo';
import { KeyboardScreen, KeyboardScroll } from '@/components/KeyboardScroll';
import { LearnShell, SessionDone } from '@/components/learn';
import { Button, Pill, SpeakButton, T } from '@/components/ui';
import { CopyType } from '@/components/CopyType';
import { MemoryTip } from '@/components/MemoryTip';
import { WordPicture } from '@/components/WordPicture';
import { haptic, speakNext } from '@/lib/feedback';
import { flashIds, lookupWord, type FlashSource } from '@/lib/session';
import { type Grade, intervalLabel, newCard } from '@/lib/srs';
import { useStore, XP } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

export default function Flashcards() {
  const c = useColors();
  const params = useLocalSearchParams<{ src?: FlashSource; topic?: string }>();
  const { state, gradeCard } = useStore();
  // Chốt danh sách thẻ khi mở phiên, không tính lại khi state đổi
  const [ids] = useState(() => flashIds(state, params.src ?? 'due', params.topic));
  const [queue, setQueue] = useState(ids);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ done: 0, forgot: new Set<string>(), xp: 0 });
  const flip = useSharedValue(0);

  const id = queue[0];
  const word = id ? lookupWord(state, id) : undefined;

  // Lật: có animation. Úp lại chỉ xảy ra khi sang thẻ mới → về 0 ngay, không để lộ mặt sau thẻ kế tiếp
  useEffect(() => {
    flip.value = flipped ? withTiming(1, { duration: 320 }) : 0;
  }, [flipped, flip]);

  useEffect(() => {
    if (word) return speakNext(word.word);
  }, [word]);

  const front = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` }],
    opacity: flip.value < 0.5 ? 1 : 0,
  }));
  const back = useAnimatedStyle(() => ({
    transform: [{ perspective: 1000 }, { rotateY: `${interpolate(flip.value, [0, 1], [180, 360])}deg` }],
    opacity: flip.value >= 0.5 ? 1 : 0,
  }));

  if (!ids.length) {
    return (
      <SessionDone icon="check" color={c.good} title="Không có thẻ nào" lines={[params.src === 'new' ? 'Bạn đã học đủ số từ mới của hôm nay.' : 'Hiện không có thẻ nào đến hạn ôn.', 'Thử luyện trắc nghiệm hoặc ngữ pháp nhé!']} />
    );
  }

  if (!id || !word) {
    return (
      <SessionDone
        icon="trophy"
        color={c.gold}
        title="Xong phiên học!"
        lines={[`${ids.length} thẻ · ${ids.length - stats.forgot.size} nhớ ngay · ${stats.forgot.size} học lại`, `+${stats.xp} XP`]}
      />
    );
  }

  const card = state.cards[id] ?? newCard();
  const isNew = !state.cards[id];

  const grade = (g: Grade) => {
    if (g === 0) haptic.error();
    else haptic.light();
    gradeCard(id, g);
    const xp = isNew ? XP.learnNew : g === 0 ? 0 : XP.review;
    setStats((s) => ({
      done: s.done + (g === 0 ? 0 : 1),
      forgot: g === 0 ? new Set(s.forgot).add(id) : s.forgot,
      xp: s.xp + xp,
    }));
    setFlipped(false);
    setQueue((q) => (g === 0 ? [...q.slice(1), id] : q.slice(1)));
  };

  const GRADES: { g: Grade; label: string; color: string }[] = [
    { g: 0, label: 'Quên', color: c.bad },
    { g: 1, label: 'Khó', color: c.warn },
    { g: 2, label: 'Nhớ', color: c.good },
    { g: 3, label: 'Dễ', color: c.primary },
  ];

  const faceStyle = {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backfaceVisibility: 'hidden' as const,
    backgroundColor: c.card,
    borderRadius: radius.xl,
    borderWidth: c.g ? 0 : 1,
    borderColor: c.line,
    borderBottomWidth: c.g ? 0 : 4,
    padding: space.xl,
  };

  const edge = c.g ? <HoloFill color={c.card} ring={c.g.ring} radius={radius.xl} /> : null;

  return (
    <KeyboardScreen>
    <LearnShell
      leaveNote="Các thẻ đã chấm vẫn được lưu, những thẻ còn lại để lần sau học tiếp."
      progress={stats.done / ids.length}
      right={<T kind="sub">{queue.length}</T>}
      footer={
        flipped ? (
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            {GRADES.map(({ g, label, color }) => (
              <Pressable
                key={g}
                onPress={() => grade(g)}
                style={({ pressed }) => [
                  { flex: 1, backgroundColor: color, borderRadius: radius.md, paddingVertical: 10, alignItems: 'center' },
                  pressed && { opacity: 0.8, transform: [{ scale: 0.97 }] },
                ]}
              >
                <T kind="h2" color={c.onPrimary} style={{ fontSize: 15 }}>
                  {label}
                </T>
                <T kind="sub" color={c.onPrimary} style={{ fontSize: 11, opacity: 0.85 }}>
                  {intervalLabel(card, g)}
                </T>
              </Pressable>
            ))}
          </View>
        ) : (
          <Button title="Lật thẻ" onPress={() => setFlipped(true)} />
        )
      }
    >
      <Pressable onPress={() => !flipped && setFlipped(true)} style={{ flex: 1, margin: space.lg }} accessibilityHint="Chạm để lật thẻ">
        {/* Mặt trước */}
        <Animated.View style={[faceStyle, { alignItems: 'center', justifyContent: 'center', gap: space.md }, front]}>
          {edge}
          {isNew ? <Pill label={word.pos === 'phr' ? 'CỤM MỚI' : 'TỪ MỚI'} color={c.warn} bg={c.warnSoft} style={{ alignSelf: 'center' }} /> : null}
          {word.emoji ? <T style={{ fontSize: 64, lineHeight: 76 }}>{word.emoji}</T> : null}
          <T kind="hero" center style={{ fontSize: word.word.length > 18 ? 28 : 38 }}>
            {word.word}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
            {word.pos && word.pos !== 'phr' ? <Pill label={word.pos} /> : null}
            {word.ipa ? <T kind="sub" style={{ fontSize: 16 }}>{word.ipa}</T> : null}
          </View>
          <SpeakButton text={word.word} size={22} />
          <T kind="sub" style={{ position: 'absolute', bottom: space.xl }}>
            Nhớ lại nghĩa rồi chạm để lật
          </T>
        </Animated.View>

        {/* Mặt sau */}
        <Animated.View style={[faceStyle, back]} pointerEvents={flipped ? 'auto' : 'none'}>
          {edge}
          <KeyboardScroll contentContainerStyle={{ gap: space.md, flexGrow: 1, justifyContent: 'center' }}>
            <WordPicture word={word} size={word.emoji ? 88 : 132} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm }}>
              <T kind="title" style={{ flexShrink: 1 }}>{word.word}</T>
              <SpeakButton text={word.word} />
            </View>
            {word.ipa ? (
              <T kind="sub" center>
                {word.pos ? `${word.pos} · ` : ''}
                {word.ipa}
              </T>
            ) : null}
            <T kind="title" color={c.primary} center style={{ fontSize: 22 }}>
              {word.vi}
            </T>
            {word.def ? (
              <T kind="sub" center style={{ fontStyle: 'italic' }}>
                {word.def}
              </T>
            ) : null}
            {word.ex ? (
              <View style={{ backgroundColor: c.cardAlt, borderRadius: radius.md, padding: space.md, gap: 6 }}>
                <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
                  <T style={{ flex: 1 }}>{word.ex}</T>
                  <SpeakButton text={word.ex} size={16} />
                </View>
                {word.exVi ? <T kind="sub">{word.exVi}</T> : null}
              </View>
            ) : null}
            <MemoryTip word={word} />
            <CopyType key={word.id} word={word.word} />
          </KeyboardScroll>
        </Animated.View>
      </Pressable>
    </LearnShell>
    </KeyboardScreen>
  );
}
