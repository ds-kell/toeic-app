import data from './reading.json';

/** Câu hỏi Part 6 (chỗ trống [num] trong đoạn văn) hoặc Part 7 (có câu hỏi q). */
export type ReadingQuestion = { num: number; q?: string; options: string[]; answer: number; explain: string; vi: string };

/** Một bài đọc: một hoặc nhiều văn bản (docs), mỗi văn bản là danh sách đoạn. */
export type ReadingSet = {
  id: string;
  part: 6 | 7;
  source: string;
  from: number;
  to: number;
  docs: string[][];
  questions: ReadingQuestion[];
};

export const READING_SETS = data.sets as ReadingSet[];
export const READING_BY_ID: Record<string, ReadingSet> = Object.fromEntries(READING_SETS.map((s) => [s.id, s]));

export const setsOfPart = (part: 6 | 7) => READING_SETS.filter((s) => s.part === part);
export const questionCount = (sets: ReadingSet[]) => sets.reduce((n, s) => n + s.questions.length, 0);

/** Nhãn ngắn của bài: "Câu 131–134" hoặc "Câu 147–148 · 2 văn bản". */
export function setLabel(s: ReadingSet) {
  const range = s.from === s.to ? `Câu ${s.from}` : `Câu ${s.from}–${s.to}`;
  return s.docs.length > 1 ? `${range} · ${s.docs.length} văn bản` : range;
}

/** Chọn bài kế tiếp: ưu tiên bài chưa làm, theo thứ tự đề; làm hết rồi thì chọn ngẫu nhiên. */
export function nextSet(part: 6 | 7, done: Record<string, unknown>, exclude?: string): ReadingSet | undefined {
  const all = setsOfPart(part).filter((s) => s.id !== exclude);
  return all.find((s) => !done[s.id]) ?? all[Math.floor(Math.random() * all.length)];
}
