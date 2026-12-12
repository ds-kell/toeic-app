// Ghi chú cho thẻ "Từ mới": cấu tạo từ, họ từ, cách dùng, cách nhớ.
// Soạn tay theo đợt (mỗi file một nhóm chủ đề), tra theo từ viết thường. Mục nào không có thì để trống.
//   p: cấu tạo từ — chỉ ghi khi tách ra được từ đã biết + tiền/hậu tố quen (không tách gốc Latin)
//   f: biến thể / họ từ: từ này sinh ra từ từ nào (vd "danh từ của negotiate")
//   n: cách dùng: đi với giới từ gì, cụm hay gặp trong TOEIC, bẫy Part 5
//   t: cách nhớ (mẹo liên tưởng)
import { MEMORY_TIPS } from '../memory-tips';
import { NOTES_A } from './a';
import { NOTES_B } from './b';
import { NOTES_C } from './c';
import { NOTES_D } from './d';
import { NOTES_E } from './e';
import { NOTES_F } from './f';

export type WordNote = { p?: string; f?: string; n?: string; t?: string };

const ALL: Record<string, WordNote> = { ...NOTES_A, ...NOTES_B, ...NOTES_C, ...NOTES_D, ...NOTES_E, ...NOTES_F };

/** Ghi chú của một từ (gộp mẹo nhớ cụm từ có sẵn trong memory-tips). */
export function noteOf(word: string): WordNote {
  const k = word.trim().toLowerCase();
  const note = ALL[k] ?? {};
  const tip = note.t ?? MEMORY_TIPS[k];
  return tip ? { ...note, t: tip } : note;
}

export const NOTED_WORDS = Object.keys(ALL).length;
