import { isStructureTopic, PHRASES, WORDS, WORD_BY_ID, WORDS_BY_TOPIC, type Word } from '@/data/vocab';
import { ALL_QUESTIONS } from '@/data/grammar';
import { isDue } from './srs';
import { type State, today } from './store';

export function lookupWord(state: State, id: string): Word | undefined {
  return WORD_BY_ID[id] ?? state.customWords[id];
}

export function allWords(state: State, topic?: string): Word[] {
  const custom = Object.values(state.customWords);
  if (topic === 'custom') return custom;
  if (topic) return WORDS_BY_TOPIC[topic] ?? [];
  return [...WORDS, ...custom];
}

export function dueIds(state: State, topic?: string): string[] {
  const now = Date.now();
  // Ôn đến hạn chung gồm cả cụm từ đã học
  return (topic ? allWords(state, topic) : [...allWords(state), ...PHRASES])
    .filter((w) => state.cards[w.id] && isDue(state.cards[w.id], now))
    .sort((a, b) => state.cards[a.id].due - state.cards[b.id].due)
    .map((w) => w.id);
}

export function newIds(state: State, topic?: string, limit?: number): string[] {
  const n = limit ?? Math.max(0, state.settings.newPerDay - today(state).learned);
  return allWords(state, topic)
    .filter((w) => !state.cards[w.id])
    .slice(0, n)
    .map((w) => w.id);
}

export function topicProgress(state: State, topic: string) {
  const words = allWords(state, topic);
  return { total: words.length, seen: words.filter((w) => state.cards[w.id]).length };
}

export function shuffle<T>(a: T[]): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

// ---------- Nguồn của một phiên học (truyền qua tham số route) ----------

export type FlashSource = 'due' | 'new' | 'topic';

export function flashIds(state: State, src: FlashSource, topic?: string): string[] {
  if (src === 'due') return dueIds(state);
  if (src === 'new') return newIds(state);
  const due = dueIds(state, topic);
  const fresh = newIds(state, topic, state.settings.newPerDay);
  const ids = [...due, ...fresh];
  // Học hết và chưa đến hạn → ôn sớm cả chủ đề
  return ids.length ? ids : shuffle(allWords(state, topic).map((w) => w.id));
}

export type QuizSource = 'mix' | 'wrong' | 'topic' | 'exam';

export const TOPIC_QUIZ_SIZE = 20;

export function quizKeys(state: State, src: QuizSource, topic?: string, n = 10): string[] {
  if (src === 'wrong') return shuffle(state.wrong);
  if (src === 'topic') return shuffle(ALL_QUESTIONS.filter((q) => q.topicId === topic).map((q) => q.key)).slice(0, TOPIC_QUIZ_SIZE);
  if (src === 'exam') return shuffle(ALL_QUESTIONS.filter((q) => q.source).map((q) => q.key)).slice(0, n);
  return shuffle(ALL_QUESTIONS.map((q) => q.key)).slice(0, n);
}

// ---------- Luyện từ kiểu trắc nghiệm ----------

export type VocabMode = 'meaning' | 'reverse' | 'listen' | 'spell';

export const VOCAB_MODES: { id: VocabMode; title: string; desc: string }[] = [
  { id: 'meaning', title: 'Chọn nghĩa', desc: 'Xem từ tiếng Anh, chọn nghĩa tiếng Việt' },
  { id: 'reverse', title: 'Chọn từ', desc: 'Xem nghĩa tiếng Việt, chọn từ tiếng Anh' },
  { id: 'listen', title: 'Nghe chọn từ', desc: 'Nghe phát âm, chọn đúng từ (luyện Listening)' },
  { id: 'spell', title: 'Gõ chính tả', desc: 'Xem nghĩa + nghe, gõ lại từ tiếng Anh' },
];

export type VocabQuestion = {
  word: Word;
  mode: VocabMode;
  options: Word[]; // rỗng với mode 'spell'
};

export function distractors(word: Word, pool: Word[], n: number): Word[] {
  const bad = new Set([word.word.toLowerCase(), word.vi.toLowerCase()]);
  const pick = (list: Word[]) =>
    shuffle(list).filter((w) => {
      if (bad.has(w.word.toLowerCase()) || bad.has(w.vi.toLowerCase())) return false;
      bad.add(w.word.toLowerCase());
      bad.add(w.vi.toLowerCase());
      return true;
    });
  // Ưu tiên cùng chủ đề và cùng từ loại cho khó hơn
  const all = word.pos === 'phr' ? PHRASES : WORDS;
  const same = pick(pool.filter((w) => w.topic === word.topic && w.pos === word.pos));
  const rest = same.length >= n ? [] : pick(all.filter((w) => w.pos === word.pos));
  const any = same.length + rest.length >= n ? [] : pick(all);
  return [...same, ...rest, ...any].slice(0, n);
}

/** Tạo bài luyện: mặc định lấy từ đã học (ưu tiên từ hay quên), thiếu thì bổ sung từ chưa học. */
export function buildVocabQuiz(state: State, mode: VocabMode | 'mix', topic?: string, n = 10): VocabQuestion[] {
  const pool = allWords(state, topic).filter((w) => w.vi && w.word);
  const seen = pool.filter((w) => state.cards[w.id]);
  const weakFirst = shuffle(seen).sort((a, b) => (state.cards[b.id].lapses ?? 0) - (state.cards[a.id].lapses ?? 0));
  const picked = [...weakFirst.slice(0, n)];
  if (picked.length < n) picked.push(...shuffle(pool.filter((w) => !state.cards[w.id])).slice(0, n - picked.length));
  // Cấu trúc ngữ pháp có "…", "+ V-ing": không hợp để nghe/gõ lại
  const modes: VocabMode[] = isStructureTopic(topic) ? ['meaning', 'reverse'] : ['meaning', 'reverse', 'listen', 'spell'];
  return shuffle(picked).map((word) => {
    const m = mode === 'mix' || !modes.includes(mode) ? modes[Math.floor(Math.random() * modes.length)] : mode;
    return { word, mode: m, options: m === 'spell' ? [] : shuffle([word, ...distractors(word, pool, 3)]) };
  });
}

/** So khớp đáp án gõ tay: bỏ hoa/thường, dấu câu, khoảng trắng thừa. */
export function normalizeAnswer(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
