// Phiên ôn bộ câu: mỗi câu đọc → điền từ của bộ vào chỗ trống, rồi cuối bài ráp lại cả câu từ bản dịch.
import { type Sentence, type SentenceSet, shownForm } from '@/data/sentences';
import { type Exercise, sentenceChunks } from './lesson';
import { shuffle } from './session';
import { type State } from './store';

export const SENTENCES_PER_SESSION = 5;
const EXTRA_TILES = 3; // số ô gây nhiễu ở bài điền từ

export type BuildSentence = Extract<Exercise, { kind: 'buildSentence' }>;

export type SentenceStep = { key: string; sentence: Sentence } & (
  | { kind: 'read' }
  | { kind: 'fill'; tiles: string[] }
  | { kind: 'build'; ex: BuildSentence }
);

export function sentenceProgress(state: State, set: SentenceSet) {
  return { total: set.sentences.length, seen: set.sentences.filter((s) => state.sentences[s.id]).length };
}

/** Câu chưa ôn trước, rồi câu lần trước còn sai, rồi câu lâu chưa ôn nhất. */
export function pickSentences(state: State, set: SentenceSet, n = SENTENCES_PER_SESSION): Sentence[] {
  const rank = (s: Sentence) => {
    const r = state.sentences[s.id];
    return !r ? 0 : r.ok ? 2 : 1;
  };
  return [...set.sentences]
    .sort((a, b) => rank(a) - rank(b) || (state.sentences[a.id]?.at ?? 0) - (state.sentences[b.id]?.at ?? 0))
    .slice(0, n);
}

/** Ô chữ của bài điền: viết thường hết để chữ hoa đầu câu không lộ đáp án. */
export const tileOf = (text: string) => text.toLowerCase();

function fillTiles(sentence: Sentence, set: SentenceSet): string[] {
  const answers = sentence.words.map((m) => tileOf(shownForm(sentence, m)));
  const own = new Set(sentence.words.map((m) => m.id));
  const others = set.sentences.flatMap((s) => s.words.filter((m) => !own.has(m.id)).map((m) => tileOf(shownForm(s, m))));
  const decoys = shuffle([...new Set(others)].filter((t) => !answers.includes(t))).slice(0, EXTRA_TILES);
  return shuffle([...answers, ...decoys]);
}

function buildStep(s: Sentence): BuildSentence {
  const chunks = sentenceChunks(s.en);
  return {
    uid: s.id,
    kind: 'buildSentence',
    // Bài ráp câu chỉ dùng câu và bản dịch của "từ"
    word: { id: s.id, word: '', pos: '', ipa: '', vi: '', ex: s.en, exVi: s.vi, topic: '' },
    tiles: shuffle(chunks),
    answer: chunks.join(' '),
  };
}

export function buildSentenceSession(state: State, set: SentenceSet): SentenceStep[] {
  const picked = pickSentences(state, set);
  return [
    ...picked.flatMap((sentence): SentenceStep[] => [
      { key: `${sentence.id}#read`, kind: 'read', sentence },
      { key: `${sentence.id}#fill`, kind: 'fill', sentence, tiles: fillTiles(sentence, set) },
    ]),
    ...shuffle(picked).map((sentence): SentenceStep => ({ key: `${sentence.id}#build`, kind: 'build', sentence, ex: buildStep(sentence) })),
  ];
}

/** Làm sai: bài đó quay lại cuối phiên, các ô xáo lại (key mới để vẽ lại từ đầu). */
export function retryStep(step: SentenceStep, attempt: number): SentenceStep {
  const key = `${step.key.split('~')[0]}~${attempt}`;
  if (step.kind === 'fill') return { ...step, key, tiles: shuffle(step.tiles) };
  if (step.kind === 'build') return { ...step, key, ex: { ...step.ex, tiles: shuffle(step.ex.tiles) } };
  return { ...step, key };
}
