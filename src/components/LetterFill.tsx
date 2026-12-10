import { Pressable, View } from 'react-native';
import { haptic } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';
import { T } from './ui';

/**
 * Điền chữ còn thiếu: từ hiện thành các ô chữ cái, ô bị che để trống.
 * Bấm ô chữ bên dưới để điền vào chỗ trống kế tiếp; bấm ô đã điền để gỡ ra.
 * `slots[k]` = chỉ số trong `tiles` đang điền vào chỗ che thứ k (null = trống).
 * `revealed` = các chỗ che (k) do nút Gợi ý điền sẵn: tô màu vàng, không gỡ ra được.
 */
export function LetterFill({
  word,
  hidden,
  tiles,
  slots,
  onChange,
  result,
  revealed = [],
}: {
  word: string;
  hidden: number[];
  tiles: string[];
  slots: (number | null)[];
  onChange: (slots: (number | null)[]) => void;
  /** Sau khi chấm: tô đúng/sai từng chữ và hiện chữ đúng */
  result?: 'right' | 'wrong';
  revealed?: number[];
}) {
  const c = useColors();
  const chars = [...word];
  const slotOf = new Map(hidden.map((pos, k) => [pos, k]));
  const used = new Set(slots.filter((s): s is number => s !== null));
  const nextEmpty = slots.findIndex((s) => s === null);
  const locked = !!result;

  const put = (tile: number) => {
    if (locked || nextEmpty < 0) return;
    haptic.tap();
    const next = [...slots];
    next[nextEmpty] = tile;
    onChange(next);
  };
  const clear = (k: number) => {
    if (locked || slots[k] === null || revealed.includes(k)) return;
    haptic.tap();
    const next = [...slots];
    next[k] = null;
    onChange(next);
  };

  // Tách theo khoảng trắng để cụm từ xuống dòng đẹp ("look forward to")
  const groups: number[][] = [];
  chars.forEach((ch, i) => {
    if (ch === ' ') groups.push([]);
    else (groups[groups.length - 1] ?? groups[groups.push([]) - 1]).push(i);
  });
  const longWord = chars.length > 11;
  const box = longWord ? 28 : 34;

  return (
    <View style={{ gap: space.xl }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', rowGap: space.sm, columnGap: space.md }}>
        {groups.map((g, gi) => (
          <View key={gi} style={{ flexDirection: 'row', gap: 3 }}>
            {g.map((i) => {
              const k = slotOf.get(i);
              const isBlank = k !== undefined;
              const filled = isBlank && slots[k] !== null ? tiles[slots[k] as number] : null;
              const correct = isBlank && filled?.toLowerCase() === chars[i].toLowerCase();
              const hinted = isBlank && revealed.includes(k);
              const color = !isBlank ? c.text : result ? (correct ? c.good : c.bad) : hinted ? c.gold : c.primary;
              const border = !isBlank
                ? 'transparent'
                : hinted && !result
                  ? c.gold
                  : result
                  ? correct
                    ? c.good
                    : c.bad
                  : k === nextEmpty
                    ? c.primary
                    : c.line;
              return (
                <Pressable
                  key={i}
                  disabled={!isBlank || locked || hinted}
                  onPress={() => isBlank && clear(k)}
                  style={{
                    width: box,
                    height: box + 10,
                    borderRadius: radius.sm,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: isBlank ? (result ? (correct ? c.goodSoft : c.badSoft) : c.card) : 'transparent',
                    borderWidth: isBlank ? 2 : 0,
                    borderBottomWidth: isBlank ? 3 : 0,
                    borderColor: border,
                  }}
                >
                  <T style={{ fontSize: longWord ? 18 : 22, fontWeight: '800', lineHeight: box }} color={color}>
                    {isBlank ? (result === 'wrong' && !correct ? chars[i] : filled ?? '') : chars[i]}
                  </T>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.sm }}>
        {tiles.map((t, ti) => {
          const isUsed = used.has(ti);
          return (
            <Pressable
              key={ti}
              disabled={isUsed || locked}
              onPress={() => put(ti)}
              style={({ pressed }) => ({
                minWidth: 46,
                height: 50,
                paddingHorizontal: space.sm,
                borderRadius: radius.md,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: isUsed ? c.cardAlt : c.card,
                borderWidth: 1.5,
                borderBottomWidth: isUsed ? 1.5 : 4,
                borderColor: c.line,
                opacity: isUsed ? 0.35 : 1,
                transform: [{ translateY: pressed ? 2 : 0 }],
              })}
            >
              <T style={{ fontSize: 22, fontWeight: '800' }}>{isUsed ? '' : t}</T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
