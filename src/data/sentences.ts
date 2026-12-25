// Bộ câu ôn tập: các từ hợp học cùng nhau, ghép trong những câu ngắn (sinh bằng scripts/build-sentences.mjs).
import data from './sentence-sets.json';
import { WORD_BY_ID, type Word } from './vocab';

/** Từ được đánh dấu trong câu: vị trí `at`, dài `len` ký tự. `vi`: nghĩa trong câu, chỉ có khi khác nghĩa chung của từ. */
export type SentenceMark = { id: string; at: number; len: number; vi?: string };
export type Sentence = { id: string; en: string; vi: string; words: SentenceMark[] };
export type SentenceSet = { id: string; en: string; vi: string; emoji: string; sentences: Sentence[] };

export const SENTENCE_SETS: SentenceSet[] = data.sets;
export const SENTENCE_COUNT = SENTENCE_SETS.reduce((n, s) => n + s.sentences.length, 0);

const SET_BY_ID = new Map(SENTENCE_SETS.map((s) => [s.id, s]));
export const findSentenceSet = (id?: string) => (id ? SET_BY_ID.get(id) : undefined);

/** Dạng của từ như viết trong câu ("candidates"). */
export const shownForm = (s: Sentence, m: SentenceMark) => s.en.slice(m.at, m.at + m.len);

/** Từ gốc, với nghĩa đúng trong câu này. */
export function markedWord(m: SentenceMark): Word {
  const w = WORD_BY_ID[m.id];
  return m.vi ? { ...w, vi: m.vi } : w;
}

/** Các từ khác nhau của cả bộ. */
export const setWordIds = (set: SentenceSet) => [...new Set(set.sentences.flatMap((s) => s.words.map((m) => m.id)))];
