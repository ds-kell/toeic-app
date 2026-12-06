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

export const TOPICS: Topic[] = data.topics;
export const WORDS: Word[] = data.words;
export const WORD_BY_ID: Record<string, Word> = Object.fromEntries(WORDS.map((w) => [w.id, w]));
export const WORDS_BY_TOPIC: Record<string, Word[]> = {};
for (const w of WORDS) (WORDS_BY_TOPIC[w.topic] ??= []).push(w);

/** Thẻ người dùng tự thêm từ từ điển dùng topic này. */
export const CUSTOM_TOPIC: Topic = { id: 'custom', en: 'My words', vi: 'Sổ tay từ của tôi' };
