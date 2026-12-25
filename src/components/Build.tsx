import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { haptic, speak } from '@/lib/feedback';
import { type Exercise } from '@/lib/lesson';
import { normalizeAnswer } from '@/lib/session';
import { radius, space, useColors } from '@/theme';
import { ReorderTiles } from './ReorderTiles';
import { Button, Card, IconButton, T } from './ui';
import { WordPicture } from './WordPicture';

export type Result = { ok: boolean; detail?: string } | null;

/** Ô chữ bấm được (ráp từ, ráp câu, điền từ). */
export function Tile({ label, onPress, used, disabled }: { label: string; onPress: () => void; used?: boolean; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      disabled={disabled || used}
      style={({ pressed }) => ({
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderBottomWidth: pressed ? 1.5 : 3.5,
        borderColor: c.line,
        backgroundColor: used ? c.cardAlt : c.card,
        opacity: used ? 0.35 : 1,
        transform: pressed ? [{ translateY: 2 }] : undefined,
      })}
    >
      <T style={{ fontSize: 17, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
}

/** Ráp từ từ các mảnh, hoặc ráp câu tiếng Anh từ các ô chữ (kéo thả được). */
export function Build({
  ex,
  result,
  onAnswer,
  onDragChange,
}: {
  ex: Extract<Exercise, { kind: 'buildWord' | 'buildSentence' }>;
  result: Result;
  onAnswer: (ok: boolean, detail?: string) => void;
  onDragChange: (dragging: boolean) => void;
}) {
  const c = useColors();
  const [sel, setSel] = useState<number[]>([]);
  const w = ex.word;
  const sentence = ex.kind === 'buildSentence';
  const multi = /\s/.test(w.word.trim());
  const joined = sel.map((i) => ex.tiles[i]).join(sentence || multi ? ' ' : '');
  const target = sentence ? ex.answer : w.word;
  const check = () => onAnswer(normalizeAnswer(joined) === normalizeAnswer(target), sentence ? `${w.ex}\n${w.exVi ?? ''}` : undefined);
  return (
    <View style={{ gap: space.lg }}>
      <Card ring style={{ gap: space.sm, alignItems: sentence ? 'stretch' : 'center' }}>
        {sentence ? (
          <T style={{ fontSize: 18, lineHeight: 28 }}>{w.exVi}</T>
        ) : (
          <>
            <WordPicture word={w} size={w.emoji ? 80 : 108} />
            <T kind="title" center color={c.primary}>
              {w.vi}
            </T>
            <IconButton icon="speaker" label="Nghe" onPress={() => speak(w.word)} size={18} />
          </>
        )}
      </Card>
      {sentence ? (
        // Câu: các từ đã chọn kéo thả được để đổi chỗ, chạm để gỡ ra
        <ReorderTiles
          labels={sel.map((i) => ex.tiles[i])}
          disabled={!!result}
          borderColor={result ? (result.ok ? c.good : c.bad) : c.line}
          onRemove={(k) => setSel((s) => s.filter((_, j) => j !== k))}
          onReorder={(from, to) =>
            setSel((s) => {
              const next = [...s];
              const [moved] = next.splice(from, 1);
              next.splice(to, 0, moved);
              return next;
            })
          }
          onDragChange={onDragChange}
        />
      ) : (
        <View
          style={{
            minHeight: 64,
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: space.sm,
            padding: space.sm,
            borderBottomWidth: 2,
            borderColor: result ? (result.ok ? c.good : c.bad) : c.line,
            justifyContent: 'center',
          }}
        >
          {sel.map((i, k) => (
            <Tile key={`${i}-${k}`} label={ex.tiles[i]} disabled={!!result} onPress={() => setSel((s) => s.filter((_, j) => j !== k))} />
          ))}
        </View>
      )}
      {sentence && sel.length > 1 && !result ? (
        <T kind="sub" center>
          Giữ và kéo một từ để đổi vị trí · chạm để gỡ ra
        </T>
      ) : null}
      {result && !result.ok ? (
        <T color={c.good} style={{ fontWeight: '700' }} center={!sentence}>
          {target}
        </T>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, justifyContent: 'center' }}>
        {ex.tiles.map((t, i) => (
          <Tile key={i} label={t} used={sel.includes(i)} disabled={!!result} onPress={() => setSel((s) => [...s, i])} />
        ))}
      </View>
      {!result ? <Button title="Kiểm tra" onPress={check} disabled={sel.length < ex.tiles.length} /> : null}
    </View>
  );
}
