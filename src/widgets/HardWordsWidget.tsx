// Widget màn hình chính Android: từ khó / hay sai kèm phiên âm, nghĩa; nút ‹ 🔊 › để đổi từ và nghe.
// Có 2 bản dùng chung giao diện: "HardWords" (nền đặc theo sáng/tối) và "HardWordsGlass"
// (prop glass = true: nền tối bán trong suốt, chữ sáng, nhìn xuyên thấy hình nền).
// Lưu ý directive 'widget': hàm chạy trong runtime riêng của widget → mọi hằng số/hàm phụ phải
// khai báo BÊN TRONG hàm, chỉ dùng component của @expo/ui/jetpack-compose, không hook, không import khác.
//
// Bố cục: renderer Android của expo-widgets không hỗ trợ spaceBetween/weight (chỉ căn start/center/end),
// nên căn giữa tất cả và tách các nút bằng Spacer cố định.
//
// Nút 🔊: target "speak|<tên res/raw>|<accent>|<từ>" được HardWordsProvider (Kotlin, sinh bởi
// plugins/withAndroidWidgetsOnly.js) bắt lại và phát file âm thanh / TTS ngay, không mở app.
import { Column, Row, Spacer, Text, TextButton } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, paddingAll, width } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { type WidgetWord } from '@/lib/hardWords';

export type HardWordsProps = { words: WidgetWord[]; i: number; total: number; accent?: string; glass?: boolean };

const HardWords = (props: HardWordsProps, environment: WidgetEnvironment) => {
  'widget';
  const dark = environment.colorScheme === 'dark';
  // Màu có alpha viết dạng rgba(): chuỗi hex 8 số bị hiểu khác nhau (#RRGGBBAA / #AARRGGBB) tuỳ bản thư viện.
  // Bản glass: nền tối ~45% để chữ trắng vẫn đọc được trên cả hình nền sáng, không bị trắng tinh.
  const c = props.glass
    ? { bg: 'rgba(15, 23, 42, 0.45)', text: '#FFFFFF', sub: 'rgba(255, 255, 255, 0.75)', primary: '#93C5FD', btn: 'rgba(255, 255, 255, 0.16)' }
    : dark
      ? { bg: '#161B26', text: '#F3F4F6', sub: '#9CA3AF', primary: '#60A5FA', btn: '#1E2431' }
      : { bg: '#FFFFFF', text: '#111827', sub: '#6B7280', primary: '#2563EB', btn: '#EEF2FF' };
  const words = props.words ?? [];
  const n = words.length;

  const withTarget = (t: string) => ({ target: t }) as object;

  if (!n) {
    return (
      <Column modifiers={[fillMaxSize(), background(c.bg), cornerRadius(20), paddingAll(16)]} verticalAlignment="center" horizontalAlignment="center">
        <TextButton modifiers={[fillMaxWidth()]} {...withTarget('open')}>
          <Column modifiers={[fillMaxWidth()]} horizontalAlignment="center">
            <Text color={c.text} style={{ fontSize: 16, fontWeight: 'bold', textAlign: 'center' }}>
              Chưa có từ khó
            </Text>
            <Spacer modifiers={[height(4)]} />
            <Text color={c.sub} style={{ fontSize: 13, textAlign: 'center' }} maxLines={2}>
              Học vài bài, từ nào hay sai sẽ hiện ở đây. Chạm để mở app.
            </Text>
          </Column>
        </TextButton>
      </Column>
    );
  }

  const i = Math.min(Math.max(props.i ?? 0, 0), n - 1);
  const cur = words[i];
  const meta = [cur.pos, cur.ipa].filter(Boolean).join(' · ');
  // Nút đổi từ: giá trị trả về được gộp vào props rồi vẽ lại, không cần mở app
  const go = (step: number) => () => ({ i: (((i + step) % n) + n) % n });
  const speakTarget = `speak|${cur.a ?? ''}|${props.accent ?? 'en-US'}|${cur.w}`;
  const btnMods = [background(c.btn), cornerRadius(18)];

  return (
    <Column modifiers={[fillMaxSize(), background(c.bg), cornerRadius(20), paddingAll(12)]} verticalAlignment="center" horizontalAlignment="center">
      {/* Chạm phần chữ → mở app (target "open" do HardWordsProvider xử lý) */}
      <TextButton modifiers={[fillMaxWidth()]} {...withTarget('open')}>
        <Column modifiers={[fillMaxWidth()]} horizontalAlignment="center">
          <Text color={c.text} style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center' }} maxLines={1} overflow="ellipsis">
            {cur.w}
          </Text>
          {meta ? (
            <Text color={c.sub} style={{ fontSize: 13, textAlign: 'center' }} maxLines={1} overflow="ellipsis">
              {meta}
            </Text>
          ) : null}
          <Spacer modifiers={[height(4)]} />
          <Text color={c.primary} style={{ fontSize: 15, fontWeight: '600', textAlign: 'center' }} maxLines={2} overflow="ellipsis">
            {cur.vi}
          </Text>
        </Column>
      </TextButton>
      <Spacer modifiers={[height(6)]} />
      <Row modifiers={[fillMaxWidth()]} horizontalAlignment="center" verticalAlignment="center">
        {n > 1 ? (
          <TextButton onClick={go(-1)} modifiers={btnMods} {...withTarget('prev')}>
            <Text color={c.primary} style={{ fontSize: 20, fontWeight: 'bold' }}>
              {'  ‹  '}
            </Text>
          </TextButton>
        ) : null}
        {n > 1 ? <Spacer modifiers={[width(36)]} /> : null}
        <TextButton modifiers={btnMods} {...withTarget(speakTarget)}>
          <Text color={c.primary} style={{ fontSize: 18 }}>
            {'  🔊  '}
          </Text>
        </TextButton>
        {n > 1 ? <Spacer modifiers={[width(36)]} /> : null}
        {n > 1 ? (
          <TextButton onClick={go(1)} modifiers={btnMods} {...withTarget('next')}>
            <Text color={c.primary} style={{ fontSize: 20, fontWeight: 'bold' }}>
              {'  ›  '}
            </Text>
          </TextButton>
        ) : null}
      </Row>
    </Column>
  );
};

export default createWidget<HardWordsProps>('HardWords', HardWords, { words: [], i: 0, total: 0, accent: 'en-US' });

/** Bản nền bán trong suốt: cùng giao diện, chỉ khác bảng màu (prop glass). */
export const HardWordsGlassWidget = createWidget<HardWordsProps>('HardWordsGlass', HardWords, {
  words: [],
  i: 0,
  total: 0,
  accent: 'en-US',
  glass: true,
});
