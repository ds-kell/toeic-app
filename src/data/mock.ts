import part5 from './exam-part5.json';
import { listeningAudio, type ListeningLine, type ListeningTalk } from './listening';
import data from './mock-tests.json';
import { PART1_PICTURES } from './part1-pictures';
import { READING_SETS } from './reading';

export type Part = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const PARTS: Part[] = [1, 2, 3, 4, 5, 6, 7];
export const PART_NAME: Record<Part, string> = {
  1: 'Mô tả tranh',
  2: 'Hỏi – đáp',
  3: 'Hội thoại',
  4: 'Bài nói',
  5: 'Hoàn thành câu',
  6: 'Điền đoạn văn',
  7: 'Đọc hiểu',
};

/** `vi`: bản dịch câu hỏi (Part 6: câu chứa chỗ trống). `optionsVi`: chỉ có ở Part 1 và đáp án đúng của Part 2. */
export type MockQuestion = { num: number; q?: string; vi?: string; options: string[]; optionsVi?: string[]; answer: number; explain: string };

/** Một nhóm câu đi cùng nhau: một tranh, một câu Part 2/5, một bài nghe hoặc một bài đọc. `id` cũng là khoá file nghe. */
export type MockGroup = {
  id: string;
  part: Part;
  title?: string;
  /** Dạng câu Part 2 hoặc chủ điểm ngữ pháp Part 5 → dẫn về đúng bài luyện */
  topic?: string;
  picture?: string;
  lines?: ListeningLine[];
  graphic?: ListeningTalk['graphic'];
  docs?: string[][];
  questions: MockQuestion[];
};
export type MockTest = { id: string; title: string; full: boolean; readingMinutes: number; groups: MockGroup[] };

export const MOCK_TESTS = data.tests as unknown as MockTest[];

export type Skill = 'listening' | 'reading';
/** Nửa đề: chỉ phần nghe hoặc chỉ phần đọc. Id riêng nên bài dở và lịch sử không lẫn với cả đề. */
export const halfId = (id: string, skill: Skill) => `${id}:${skill}`;
const half = (t: MockTest, skill: Skill): MockTest => ({
  ...t,
  id: halfId(t.id, skill),
  title: `${t.title} · ${skill === 'listening' ? 'phần nghe' : 'phần đọc'}`,
  readingMinutes: skill === 'reading' ? t.readingMinutes : 0,
  groups: t.groups.filter((g) => isListening(g) === (skill === 'listening')),
});

/** Đề đã có đủ giọng đọc cho phần nghe. Chưa đủ thì chỉ cho thi phần đọc. */
export const hasVoices = (t: MockTest) => t.groups.every((g) => !isListening(g) || listeningAudio(g.id));

/** 10 đề Reading đủ 100 câu, ghép từ câu Part 5 (o1-101…) và bài đọc Part 6–7 (o1-131…) cùng đề trong phần luyện tập. */
export const READING_TESTS: MockTest[] = [...new Set(READING_SETS.map((s) => s.id.split('-')[0]))].map((pre, i) => ({
  id: `doc-${pre}`,
  title: `Đề Reading ${i + 1}`,
  full: true,
  readingMinutes: 75,
  groups: [
    ...part5
      .filter((q) => q.id.startsWith(`${pre}-`))
      .map((q): MockGroup => ({
        id: `doc-${q.id}`,
        part: 5,
        topic: q.topicId,
        questions: [{ num: Number(q.id.split('-')[1]), q: q.q, vi: q.vi, options: q.options, answer: q.answer, explain: q.explain }],
      })),
    ...READING_SETS.filter((s) => s.id.startsWith(`${pre}-`)).map((s): MockGroup => ({ id: `doc-${s.id}`, part: s.part, docs: s.docs, questions: s.questions })),
  ],
}));

const BY_ID = new Map([...MOCK_TESTS.flatMap((t) => (hasVoices(t) ? [t, half(t, 'listening'), half(t, 'reading')] : [half(t, 'reading')])), ...READING_TESTS].map((t) => [t.id, t]));
export const mockTest = (id: string | undefined) => (id ? BY_ID.get(id) : undefined);
export const pictureOf = (g: MockGroup) => (g.picture ? PART1_PICTURES[g.picture] : undefined);

export const questionsOf = (t: MockTest) => t.groups.flatMap((g) => g.questions);
export function isListening(g: Pick<MockGroup, 'part'>) {
  return g.part <= 4;
}
