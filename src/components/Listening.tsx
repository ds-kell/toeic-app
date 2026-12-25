import { Pressable, View } from 'react-native';
import { TappableText } from '@/components/WordLookup';
import type { ListeningTalk } from '@/data/listening';
import { haptic } from '@/lib/feedback';
import { RATES, type ListeningPlayer } from '@/lib/listening';
import { radius, space, useColors } from '@/theme';
import { Card, IconButton, Progress, T } from './ui';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

/** Thanh phát: nghe/dừng, lùi 5 giây, đổi tốc độ. */
export function PlayerBar({ player, rate, onRate }: { player: ListeningPlayer; rate: number; onRate: (r: number) => void }) {
  const c = useColors();
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
      <IconButton icon={player.playing ? 'pause' : 'play'} size={28} label={player.playing ? 'Dừng' : 'Nghe'} onPress={player.toggle} />
      <View style={{ flex: 1, gap: 6 }}>
        <Progress value={player.time / player.dur} height={6} />
        <T kind="sub" style={{ fontVariant: ['tabular-nums'] }}>{`${clock(player.time)} / ${clock(player.dur)}`}</T>
      </View>
      <IconButton icon="back5" label="Lùi 5 giây" onPress={player.back} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tốc độ ${rate}×`}
        hitSlop={8}
        onPress={() => {
          haptic.tap();
          onRate(RATES[(RATES.findIndex((r) => r === rate) + 1) % RATES.length]);
        }}
        style={{ minWidth: 48, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: c.cardAlt, alignItems: 'center' }}
      >
        <T kind="sub" color={c.text} style={{ fontWeight: '700' }}>{`${rate}×`}</T>
      </Pressable>
    </Card>
  );
}

/** Bảng đi kèm câu "Look at the graphic". */
export function Graphic({ graphic }: { graphic: NonNullable<ListeningTalk['graphic']> }) {
  const c = useColors();
  const row = (cells: string[], key: number, head = false) => (
    <View key={key} style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: c.line, backgroundColor: head ? c.cardAlt : undefined }}>
      {cells.map((x, i) => (
        <T key={i} style={{ flex: 1, paddingVertical: 8, paddingHorizontal: space.md, fontWeight: head ? '700' : '400' }}>
          {x}
        </T>
      ))}
    </View>
  );
  return (
    <Card style={{ padding: 0, overflow: 'hidden' }}>
      <T kind="h2" center style={{ padding: space.md, fontSize: 15 }}>
        {graphic.title}
      </T>
      {graphic.head ? row(graphic.head, -1, true) : null}
      {graphic.rows.map((r, i) => row(r, i))}
    </Card>
  );
}

export type TranscriptLine = { label: string; en: string; vi?: string; color?: string };

/** Lời thoại sau khi trả lời: nghe lại từng dòng, chạm từ để tra, tô dòng đang đọc. */
export function Transcript({ lines, player, onWord }: { lines: TranscriptLine[]; player: ListeningPlayer; onWord: (w: string) => void }) {
  const c = useColors();
  return (
    <Card style={{ gap: space.xs, padding: space.sm }}>
      {lines.map((l, i) => (
        <View
          key={i}
          style={{
            flexDirection: 'row',
            gap: space.sm,
            alignItems: 'flex-start',
            padding: space.sm,
            borderRadius: radius.md,
            backgroundColor: player.playing && player.segment === i ? c.primarySoft : undefined,
          }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <T kind="caption" color={l.color ?? c.primary}>
              {l.label}
            </T>
            <T style={{ fontSize: 16, lineHeight: 24 }}>
              <TappableText
                text={l.en}
                onWord={(w) => {
                  player.pause();
                  onWord(w);
                }}
              />
            </T>
            {l.vi ? <T kind="sub">{l.vi}</T> : null}
          </View>
          <IconButton icon="speaker" size={16} label={`Nghe lại: ${l.en}`} onPress={() => player.playSegment(i)} />
        </View>
      ))}
    </Card>
  );
}
