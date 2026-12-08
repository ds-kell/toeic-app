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

export type VocabMode = 'meaning' | 'reverse' | 'listen' | 'letters' | 'spell';

export const VOCAB_MODES: { id: VocabMode; title: string; desc: string }[] = [
  { id: 'meaning', title: 'Chọn nghĩa', desc: 'Xem từ tiếng Anh, chọn nghĩa tiếng Việt' },
  { id: 'reverse', title: 'Chọn từ', desc: 'Xem nghĩa tiếng Việt, chọn từ tiếng Anh' },
  { id: 'listen', title: 'Nghe chọn từ', desc: 'Nghe phát âm, chọn đúng từ (luyện Listening)' },
  { id: 'letters', title: 'Điền chữ', desc: 'Từ bị che vài chữ, bấm chữ cái để điền cho đủ' },
  { id: 'spell', title: 'Gõ chính tả', desc: 'Xem nghĩa + nghe, gõ lại từ tiếng Anh' },
];

export type VocabQuestion = {
  key: string; // duy nhất trong phiên (một từ có thể ra nhiều câu)
  word: Word;
  mode: VocabMode;
  options: Word[]; // chỉ dùng cho chọn nghĩa / chọn từ / nghe
  /** Điền chữ: vị trí chữ bị che + các ô chữ để bấm (gồm chữ đúng và vài chữ gây nhiễu) */
  hidden?: number[];
  tiles?: string[];
};

const isLetter = (ch: string) => /[a-z]/i.test(ch);

/** Che một phần chữ cái của từ (giữ chữ đầu mỗi từ). ratio càng lớn càng khó. */
export function makeLetterPuzzle(word: string, ratio: number): { hidden: number[]; tiles: string[] } {
  const chars = [...word];
  // Ứng viên: chữ cái không đứng đầu một từ (vd "look forward to": giữ l, f, t)
  const candidates = chars.map((ch, i) => (isLetter(ch) && i > 0 && isLetter(chars[i - 1]) ? i : -1)).filter((i) => i >= 0);
  const letterCount = chars.filter(isLetter).length;
  const want = Math.min(candidates.length, Math.max(1, Math.round(letterCount * ratio)));
  const hidden = shuffle(candidates).slice(0, want).sort((a, b) => a - b);
  const answer = hidden.map((i) => chars[i].toLowerCase());
  const pool = 'aeioulnrstdcmpbgh'.split('').filter((ch) => !answer.includes(ch));
  const extra = shuffle(pool).slice(0, Math.min(3, Math.max(2, Math.round(want / 3))));
  return { hidden, tiles: shuffle([...answer, ...extra]) };
}

/** Câu điền chữ đúng khi các chữ điền khớp chữ bị che (không phân biệt hoa/thường). */
export function lettersCorrect(word: string, hidden: number[], filled: string[]) {
  const chars = [...word];
  return hidden.every((pos, k) => (filled[k] ?? '').toLowerCase() === chars[pos].toLowerCase());
}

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

/** Số lần mỗi từ được hỏi lại trong một phiên (kiểu Duolingo). */
export const VOCAB_REPEATS = { mix: 3, single: 2 } as const;

/**
 * Tạo bài luyện: mỗi từ ra nhiều lần, khó dần, xen kẽ giữa các từ.
 * - mix: 6 từ × 3 vòng: chọn nghĩa → chọn từ / nghe → điền chữ (từ dài) hoặc gõ (từ ngắn)
 * - một chế độ: 8 từ × 2 vòng (điền chữ: vòng sau che nhiều chữ hơn)
 * Lấy từ đã học (ưu tiên từ hay quên/hay sai), thiếu thì bổ sung từ chưa học.
 */
export function buildVocabQuiz(state: State, mode: VocabMode | 'mix', topic?: string, n?: number): VocabQuestion[] {
  const count = n ?? (mode === 'mix' ? 6 : 8);
  const pool = allWords(state, topic).filter((w) => w.vi && w.word);
  const seen = pool.filter((w) => state.cards[w.id]);
  const weight = (id: string) => (state.cards[id]?.lapses ?? 0) * 3 + (state.misses?.[id] ?? 0) * 2;
  const weakFirst = shuffle(seen).sort((a, b) => weight(b.id) - weight(a.id));
  const picked = [...weakFirst.slice(0, count)];
  if (picked.length < count) picked.push(...shuffle(pool.filter((w) => !state.cards[w.id])).slice(0, count - picked.length));

  // Cấu trúc ngữ pháp có "…", "+ V-ing": không hợp để nghe/điền/gõ
  const structure = isStructureTopic(topic);
  const allowed: VocabMode[] = structure ? ['meaning', 'reverse'] : ['meaning', 'reverse', 'listen', 'letters', 'spell'];
  const single = mode !== 'mix' && allowed.includes(mode) ? mode : null;

  const stagesFor = (w: Word): { mode: VocabMode; ratio?: number }[] => {
    if (single === 'letters') return [{ mode: 'letters', ratio: 0.35 }, { mode: 'letters', ratio: 0.6 }];
    if (single) return Array.from({ length: VOCAB_REPEATS.single }, () => ({ mode: single }));
    if (structure) return [{ mode: 'meaning' }, { mode: 'reverse' }];
    const recall: VocabMode = Math.random() < 0.5 ? 'reverse' : 'listen';
    const letters = w.word.replace(/[^a-z]/gi, '').length;
    // Từ dài (≥ 5 chữ cái) → điền chữ cho đỡ nản; từ ngắn → gõ cả từ
    return [{ mode: 'meaning' }, { mode: recall }, letters >= 5 ? { mode: 'letters', ratio: 0.45 } : { mode: 'spell' }];
  };

  const make = (word: Word, s: { mode: VocabMode; ratio?: number }, round: number): VocabQuestion => {
    const base = { key: `${word.id}#${round}`, word, mode: s.mode, options: [] as Word[] };
    if (s.mode === 'letters') return { ...base, ...makeLetterPuzzle(word.word, s.ratio ?? 0.45) };
    if (s.mode === 'spell') return base;
    return { ...base, options: shuffle([word, ...distractors(word, pool, 3)]) };
  };

  // Từng vòng: mọi từ cùng một mức khó, thứ tự xáo; ghép các vòng nối tiếp nhau
  const stages = new Map(picked.map((w) => [w.id, stagesFor(w)]));
  const rounds = Math.max(...picked.map((w) => stages.get(w.id)!.length), 0);
  const out: VocabQuestion[] = [];
  for (let r = 0; r < rounds; r++) {
    const round = shuffle(picked.filter((w) => stages.get(w.id)![r])).map((w) => make(w, stages.get(w.id)![r], r));
    // Không để cùng một từ ra hai câu liền nhau ở chỗ nối giữa hai vòng
    if (out.length && round.length > 1 && round[0].word.id === out[out.length - 1].word.id) [round[0], round[1]] = [round[1], round[0]];
    out.push(...round);
  }
  return out;
}

/** Câu trả lời sai được hỏi lại sau ~3 câu (key mới để React vẽ lại). */
export function requeue(queue: VocabQuestion[], q: VocabQuestion, attempt: number): VocabQuestion[] {
  const again: VocabQuestion = { ...q, key: `${q.key}~${attempt}` };
  if (q.mode === 'letters') Object.assign(again, makeLetterPuzzle(q.word.word, Math.min(0.7, (q.hidden?.length ?? 1) / Math.max(1, q.word.word.length))));
  else if (q.options.length) again.options = shuffle(q.options);
  const at = Math.min(queue.length, 3);
  return [...queue.slice(0, at), again, ...queue.slice(at)];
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
