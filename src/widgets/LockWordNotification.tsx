// Thông báo ghim (Android) hiện từ khó ngay trên màn hình khoá, có nút "Từ khác".
// Android không có widget màn hình khoá trên điện thoại → dùng thông báo tuỳ biến của expo-widgets.
// Directive 'widget': như HardWordsWidget, mọi thứ phải nằm trong hàm.
import { Column, Row, Text, TextButton } from '@expo/ui/jetpack-compose';
import { fillMaxWidth, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createCustomNotification } from 'expo-widgets';
import { type HardWordsProps } from './HardWordsWidget';

export const LockWord = createCustomNotification<HardWordsProps>('LockWord', (props: HardWordsProps, environment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  const c = dark ? { text: '#F3F4F6', sub: '#9CA3AF', primary: '#60A5FA' } : { text: '#111827', sub: '#6B7280', primary: '#2563EB' };
  const words = props.words ?? [];
  const n = words.length;
  const cur = n ? words[Math.min(Math.max(props.i ?? 0, 0), n - 1)] : { w: 'Chưa có từ khó', ipa: '', pos: '', vi: 'Học vài bài để app gợi ý' };
  const meta = [cur.pos, cur.ipa].filter(Boolean).join(' · ');
  const next = () => ({ i: n ? ((props.i ?? 0) + 1) % n : 0 });
  const target = { target: 'next' } as object;

  const button = n > 1 ? (
    <TextButton onClick={next} {...target}>
      <Text color={c.primary} style={{ fontSize: 13 }}>
        Từ khác
      </Text>
    </TextButton>
  ) : null;

  return {
    collapsed: (
      <Row modifiers={[fillMaxWidth()]} horizontalArrangement="spaceBetween" verticalAlignment="center">
        <Column>
          <Text color={c.text} style={{ fontSize: 16, fontWeight: 'bold' }} maxLines={1} overflow="ellipsis">
            {meta ? `${cur.w}  ${cur.ipa}` : cur.w}
          </Text>
          <Text color={c.primary} style={{ fontSize: 13 }} maxLines={1} overflow="ellipsis">
            {cur.vi}
          </Text>
        </Column>
        {button}
      </Row>
    ),
    expanded: (
      <Column modifiers={[fillMaxWidth(), paddingAll(4)]}>
        <Text color={c.sub} style={{ fontSize: 11, fontWeight: 'bold' }}>
          {n ? `TỪ KHÓ ${(props.i ?? 0) + 1}/${n}` : 'TỪ KHÓ'}
        </Text>
        <Text color={c.text} style={{ fontSize: 22, fontWeight: 'bold' }} maxLines={1} overflow="ellipsis">
          {cur.w}
        </Text>
        {meta ? (
          <Text color={c.sub} style={{ fontSize: 13 }} maxLines={1}>
            {meta}
          </Text>
        ) : null}
        <Text color={c.primary} style={{ fontSize: 15, fontWeight: '600' }} maxLines={3} overflow="ellipsis">
          {cur.vi}
        </Text>
        {button}
      </Column>
    ),
  };
});
