import { View } from 'react-native';
import { tipOf, type Word } from '@/data/vocab';
import { radius, space, useColors } from '@/theme';
import { Icon } from './Icon';
import { T } from './ui';

/** Ô "Mẹo nhớ" cho cụm từ / cấu trúc có tip (src/data/memory-tips.ts). Từ không có tip → không hiện gì. */
export function MemoryTip({ word, compact }: { word: Word; compact?: boolean }) {
  const c = useColors();
  const tip = tipOf(word);
  if (!tip) return null;
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: space.sm,
        alignItems: 'flex-start',
        backgroundColor: c.gold + '1F',
        borderRadius: radius.md,
        padding: compact ? space.sm : space.md,
      }}
    >
      <Icon name="bulb" size={compact ? 16 : 18} color={c.gold} />
      <View style={{ flex: 1, gap: 2 }}>
        {compact ? null : (
          <T kind="caption" color={c.gold} style={{ fontWeight: '800' }}>
            MẸO NHỚ
          </T>
        )}
        <T style={{ fontSize: compact ? 14 : 15, lineHeight: compact ? 20 : 22 }}>{tip}</T>
      </View>
    </View>
  );
}
