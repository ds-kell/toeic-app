import exam from './exam-vocab.json';
import extra from './extra-vocab.json';
import { ILLUSTRATIONS } from './illustrations';
import { MEMORY_TIPS } from './memory-tips';
import phrases from './phrases.json';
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
  emoji?: string; // cụm từ / cấu trúc: hình minh hoạ bằng emoji
};

export type Topic = { id: string; en: string; vi: string; emoji?: string };

// exam: từ thường gặp trong đề, ví dụ tự soạn (scripts/tests/vocab.txt), xếp sau 600 từ gốc
export const TOPICS: Topic[] = [...exam.topics, ...extra.topics, ...data.topics]; // chủ đề của exam hiện lên đầu danh sách
// extra: từ hay gặp trong đề mà hai bộ trên chưa có (scripts/extra-vocab.txt), xếp cuối để không đổi thứ tự học cũ
export const WORDS: Word[] = [...data.words, ...exam.words, ...extra.words];
export const BASE_WORD_COUNT = data.words.length;
// Cụm từ + cấu trúc ngữ pháp (scripts/phrases.txt → phrases.json). Học bằng flashcard/trắc nghiệm như từ,
// nhưng KHÔNG nằm trong WORDS: không chiếm quota từ mới mỗi ngày, không trộn vào bài luyện từ tổng hợp.
export const PHRASES: Word[] = phrases.words;
export const PHRASE_TOPICS: Topic[] = phrases.topics.filter((t) => t.id.startsWith('phr-')); // tab Từ vựng
export const STRUCTURE_TOPICS: Topic[] = phrases.topics.filter((t) => t.id.startsWith('gram-')); // tab Ngữ pháp
export const isStructureTopic = (id?: string) => !!id?.startsWith('gram-');

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries([...WORDS, ...PHRASES].map((w) => [w.id, w]));
export const WORDS_BY_TOPIC: Record<string, Word[]> = {};
for (const w of [...WORDS, ...PHRASES]) (WORDS_BY_TOPIC[w.topic] ??= []).push(w);

/** Mẹo nhớ của cụm từ / cấu trúc (nếu có). Tra theo chữ nên từ người dùng tự thêm cũng có tip. */
export function tipOf(w: Pick<Word, 'word'>): string | undefined {
  return MEMORY_TIPS[w.word.trim().toLowerCase()];
}

/** Hình minh hoạ của từ (nếu có). Tra theo id trước (từ cùng mặt chữ khác nghĩa), rồi theo chữ nên từ tự thêm cũng có hình. */
export function illustrationOf(w: Pick<Word, 'id' | 'word'>): number | undefined {
  return ILLUSTRATIONS[w.id] ?? ILLUSTRATIONS[w.word.trim().toLowerCase()];
}

const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries([...TOPICS, ...phrases.topics].map((t) => [t.id, t]));

/** Thẻ người dùng tự thêm từ từ điển dùng topic này. */
export const CUSTOM_TOPIC: Topic = { id: 'custom', en: 'My words', vi: 'Sổ tay từ của tôi' };

export function findTopic(id?: string): Topic | undefined {
  return id === 'custom' ? CUSTOM_TOPIC : id ? TOPIC_BY_ID[id] : undefined;
}
