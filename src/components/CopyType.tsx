import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { haptic, speak } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';
import { Icon } from './Icon';
import { T } from './ui';

const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trimStart();

/** Chỉ cho gõ lại những mục gõ được (bỏ cấu trúc có "+ V-ing", "…", ký hiệu). */
export const canCopyType = (word: string) => /^[a-zA-Z][a-zA-Z'’\- ]*$/.test(word.trim());

/**
 * Ô "Gõ lại từ" ở màn học từ: chép lại chính từ vừa xem để nhớ mặt chữ.
 * Không bắt buộc, không tính đúng/sai vào tiến độ. Đặt key={word} ở chỗ dùng để reset khi đổi từ.
 */
export function CopyType({ word }: { word: string }) {
  const c = useColors();
  const target = norm(word.trim());
  const [typed, setTyped] = useState('');
  const [reps, setReps] = useState(0);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  if (!canCopyType(word)) return null;

  const t = norm(typed);
  const done = t.trimEnd() === target;
  const wrong = !done && t.length > 0 && !target.startsWith(t);

  const onChange = (v: string) => {
    setTyped(v);
    if (norm(v).trimEnd() === target && !done) {
      haptic.success();
      speak(word);
      setReps((r) => r + 1);
    }
  };
  const again = () => {
    setTyped('');
    input.current?.focus();
  };

  const border = done ? c.good : wrong ? c.bad : c.line;
  const bg = done ? c.goodSoft : wrong ? c.badSoft : c.card;

  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Từ cần gõ nằm sát ô: mở bàn phím lên vẫn nhìn thấy */}
        <T kind="sub" style={{ flexShrink: 1 }}>
          Gõ lại từ: <T style={{ fontWeight: '800' }} color={c.primary}>{word}</T>
        </T>
        {reps ? <T kind="caption" color={c.good}>{`ĐÚNG ${reps} LẦN`}</T> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: bg, borderColor: border, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: space.md }}>
        <TextInput
          ref={input}
          value={typed}
          onChangeText={onChange}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          returnKeyType="done"
          placeholder="Gõ vào đây…"
          placeholderTextColor={c.sub}
          style={{ flex: 1, paddingVertical: 12, fontSize: 18, fontWeight: '600', color: c.text, textAlign: 'center' }}
        />
        {done ? (
          <Pressable onPress={again} hitSlop={10} accessibilityLabel="Gõ lại lần nữa">
            <Icon name="refresh" size={20} color={c.good} />
          </Pressable>
        ) : wrong ? (
          <Icon name="cross" size={20} color={c.bad} />
        ) : null}
      </View>
      {wrong ? (
        <T kind="sub" color={c.bad} center>
          Chưa đúng, nhìn lại từ mẫu nhé
        </T>
      ) : done ? (
        <T kind="sub" color={c.good} center>
          Chuẩn rồi! Bấm ↻ để gõ thêm lần nữa
        </T>
      ) : null}
    </View>
  );
}
