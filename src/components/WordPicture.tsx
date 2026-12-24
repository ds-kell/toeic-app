import { Image } from 'react-native';
import { illustrationOf, type Word } from '@/data/vocab';
import { T } from './ui';

/**
 * Hình minh hoạ của từ, `size` là cạnh hình. Không có hình thì dùng emoji (cụm từ / cấu trúc), không có cả hai → không hiện gì.
 * Hình gợi ra nghĩa: đừng đặt ở nơi người học đang phải tự nhớ nghĩa (mặt trước flashcard, câu "chọn nghĩa").
 */
export function WordPicture({ word, size }: { word: Word; size: number }) {
  const source = illustrationOf(word);
  if (source) {
    // Trang trí: nghĩa đã có bằng chữ bên cạnh nên trình đọc màn hình bỏ qua
    return <Image source={source} style={{ width: size, height: size, borderRadius: size * 0.18, alignSelf: 'center' }} accessible={false} />;
  }
  const font = Math.round(size * 0.5);
  return word.emoji ? <T center style={{ fontSize: font, lineHeight: Math.round(font * 1.22) }}>{word.emoji}</T> : null;
}
