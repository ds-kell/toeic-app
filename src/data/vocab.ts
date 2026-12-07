import exam from './exam-vocab.json';
import data from './toeic600.json';

export type Word = {
  id: string;
  word: string;
  pos: string;
  ipa: string;
  vi: string;
  def?: string;
  ex?: string;
  exVi?: string;
  topic: string;
};

export type Topic = { id: string; en: string; vi: string };

// Từ lấy từ đề thi thật (sinh bằng scripts/build-exam.mjs), xếp sau 600 từ gốc
export const TOPICS: Topic[] = [...exam.topics, ...data.topics]; // chủ đề đề thật hiện lên đầu danh sách
export const WORDS: Word[] = [...data.words, ...exam.words];
export const BASE_WORD_COUNT = data.words.length;
export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));
export const WORDS_BY_TOPIC: Record<string, Word[]> = {};
for (const w of WORDS) (WORDS_BY_TOPIC[w.topic] ??= []).push(w);

/** Thẻ người dùng tự thêm từ từ điển dùng topic này. */
export const CUSTOM_TOPIC: Topic = { id: 'custom', en: 'My words', vi: 'Sổ tay từ của tôi' };
