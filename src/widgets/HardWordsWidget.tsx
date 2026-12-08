// Widget màn hình chính Android: hiện từ khó / hay sai kèm phiên âm và nghĩa, nút ‹ › để đổi từ.
// Lưu ý directive 'widget': hàm chạy trong runtime riêng của widget → mọi hằng số/hàm phụ phải
// khai báo BÊN TRONG hàm, chỉ dùng component của @expo/ui/jetpack-compose, không hook, không import khác.
import { Column, Row, Spacer, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { type WidgetWord } from '@/lib/hardWords';

export type HardWordsProps = { words: WidgetWord[]; i: number; total: number };

const HardWords = (props: HardWordsProps, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  const c = dark
    ? { bg: '#161B26', text: '#F3F4F6', sub: '#9CA3AF', accent: '#FB923C', primary: '#60A5FA' }
    : { bg: '#FFFFFF', text: '#111827', sub: '#6B7280', accent: '#EA580C', primary: '#2563EB' };
  const words = props.words ?? [];
  const n = words.length;
  // Nút trong widget: giá trị trả về được gộp vào props rồi vẽ lại, không cần mở app
  const nav = (step: number) => () => ({ i: (((props.i ?? 0) + step) % n + n) % n });
  const target = (t: string) => ({ target: t }) as object;

  if (!n) {
    return (
      <Column modifiers={[fillMaxSize(), background(c.bg), cornerRadius(20), paddingAll(16)]} verticalArrangement="center">
        <Text color={c.accent} style={{ fontSize: 12, fontWeight: 'bold' }}>
          TỪ KHÓ
        </Text>
        <Spacer modifiers={[height(6)]} />
        <Text color={c.text} style={{ fontSize: 16, fontWeight: 'bold' }}>
          Chưa có từ khó
        </Text>
        <Text color={c.sub} style={{ fontSize: 13 }} maxLines={2}>
          Học vài bài, từ nào hay sai sẽ hiện ở đây.
        </Text>
      </Column>
    );
  }

  const cur = words[Math.min(Math.max(props.i ?? 0, 0), n - 1)];
  const meta = [cur.pos, cur.ipa].filter(Boolean).join(' · ');

  return (
    <Column modifiers={[fillMaxSize(), background(c.bg), cornerRadius(20), paddingAll(14)]} verticalArrangement="spaceBetween">
      <Row modifiers={[fillMaxWidth()]} horizontalArrangement="spaceBetween" verticalAlignment="center">
        <Text color={c.accent} style={{ fontSize: 12, fontWeight: 'bold' }}>
          TỪ KHÓ · {props.total > n ? `${n}/${props.total}` : `${n} từ`}
        </Text>
        <Text color={c.sub} style={{ fontSize: 12 }}>
          {`${(props.i ?? 0) + 1}/${n}`}
        </Text>
      </Row>
      <Column>
        <Text color={c.text} style={{ fontSize: 24, fontWeight: 'bold' }} maxLines={1} overflow="ellipsis">
          {cur.w}
        </Text>
        {meta ? (
          <Text color={c.sub} style={{ fontSize: 13 }} maxLines={1} overflow="ellipsis">
            {meta}
          </Text>
        ) : null}
        <Spacer modifiers={[height(4)]} />
        <Text color={c.primary} style={{ fontSize: 15, fontWeight: '600' }} maxLines={2} overflow="ellipsis">
          {cur.vi}
        </Text>
      </Column>
      <Row modifiers={[fillMaxWidth()]} horizontalArrangement="spaceBetween">
        <TextButton onClick={nav(-1)} {...target('prev')}>
          <Text color={c.primary} style={{ fontSize: 13 }}>
            ‹ Trước
          </Text>
        </TextButton>
        <TextButton onClick={nav(1)} {...target('next')}>
          <Text color={c.primary} style={{ fontSize: 13 }}>
            Tiếp ›
          </Text>
        </TextButton>
      </Row>
    </Column>
  );
};

export default createWidget<HardWordsProps>('HardWords', HardWords, { words: [], i: 0, total: 0 });
