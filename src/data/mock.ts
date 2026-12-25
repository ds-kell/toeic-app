import type { ListeningLine, ListeningTalk } from './listening';
import data from './mock-tests.json';
import { PART1_PICTURES } from './part1-pictures';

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
export const mockTest = (id: string | undefined) => MOCK_TESTS.find((t) => t.id === id);
export const pictureOf = (g: MockGroup) => (g.picture ? PART1_PICTURES[g.picture] : undefined);

export const questionsOf = (t: MockTest) => t.groups.flatMap((g) => g.questions);
export const isListening = (g: MockGroup) => g.part <= 4;
