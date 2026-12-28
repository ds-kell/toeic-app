import exam from './exam-vocab.json';
import extra from './extra-vocab.json';
import { ILLUSTRATIONS } from './illustrations';
import { MEMORY_TIPS } from './memory-tips';
import phrases from './phrases.json';
import data from './toeic600.json';
import path from './word-topics.json';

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

// Lộ trình học: chặng → chủ đề → từ (scripts/word-topics.txt). Ghi đè trường topic của ba bộ từ;
// thứ tự từ mới mỗi ngày đi theo lộ trình này. Id của từ không đổi nên tiến độ giữ nguyên.
export const SECTIONS: { vi: string; topics: Topic[] }[] = path.sections;
export const TOPICS: Topic[] = SECTIONS.flatMap((s) => s.topics);
// Ba bộ từ: toeic600, exam (scripts/tests/vocab.txt), extra (scripts/extra-vocab.txt)
const SOURCE: Record<string, Word> = Object.fromEntries([...data.words, ...exam.words, ...extra.words].map((w) => [w.id, w]));
export const WORDS: Word[] = path.sections.flatMap((s) => s.topics.flatMap((t) => t.words.map((id) => ({ ...SOURCE[id], topic: t.id }))));
// Cụm từ + cấu trúc ngữ pháp (scripts/phrases.txt → phrases.json). Học bằng flashcard/trắc nghiệm như từ,
// nhưng KHÔNG nằm trong WORDS: không chiếm quota từ mới mỗi ngày, không trộn vào bài luyện từ tổng hợp.
export const PHRASES: Word[] = phrases.words;
export const PHRASE_TOPICS: Topic[] = phrases.topics.filter((t) => t.id.startsWith('phr-')); // tab Từ vựng
export const STRUCTURE_TOPICS: Topic[] = phrases.topics.filter((t) => t.id.startsWith('gram-')); // tab Ngữ pháp
export const isStructureTopic = (id?: string) => !!id?.startsWith('gram-');

export const WORD_BY_ID: Record<string, Word> = Object.fromEntries([
  ...path.retired.map((id) => SOURCE[id]), // từ quá dễ: không còn trong danh sách học, bộ câu và thẻ cũ vẫn tra được
  ...WORDS,
  ...PHRASES,
].map((w) => [w.id, w]));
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
