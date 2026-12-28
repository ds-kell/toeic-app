import AsyncStorage from '@react-native-async-storage/async-storage';
import { listeningAudio } from '@/data/listening';
import { isListening, PARTS, questionsOf, type MockGroup, type MockTest, type Part } from '@/data/mock';

/**
 * Bài thi đang làm dở. Lưu riêng khỏi tiến độ chung vì được ghi vài giây một lần.
 * Đồng hồ chỉ chạy khi đang mở bài: tạm dừng hay thoát app thì đứng lại đúng chỗ.
 */
export type ExamSession = {
  test: string;
  /** Đoạn nghe hiện tại (chỉ số trong listeningClips); bằng số đoạn = đã sang phần đọc */
  clip: number;
  /** Đã nghe tới giây thứ mấy của đoạn */
  at: number;
  /** Số giây còn lại của phần đọc */
  left: number;
  /** Câu đọc đang mở (thứ tự trong phần đọc) */
  pos: number;
  answers: Record<number, number>;
  flags: number[];
  pauses: number;
};

export type ExamResult = {
  test: string;
  at: number;
  /** Thời gian làm thật, không tính lúc tạm dừng */
  seconds: number;
  answers: Record<number, number>;
  /** Part → [số câu đúng, tổng] */
  parts: Partial<Record<Part, [number, number]>>;
  pauses: number;
  timedOut: boolean;
};

const KEY = 'toeic-app/exam/v1';

export async function loadExam(): Promise<ExamSession | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ExamSession) : null;
  } catch {
    return null;
  }
}
export const saveExamSession = (s: ExamSession) => AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
export const clearExam = () => AsyncStorage.removeItem(KEY).catch(() => {});

export const newExam = (t: MockTest): ExamSession => ({ test: t.id, clip: 0, at: 0, left: t.readingMinutes * 60, pos: 0, answers: {}, flags: [], pauses: 0 });

/** Đã nghe hoặc đã chạy đồng hồ đọc. */
export const started = (t: MockTest, s: ExamSession) => s.clip > 0 || s.at > 0 || s.left < t.readingMinutes * 60;

export type Clip = { id: string; part: Part; group?: MockGroup };

/** Các đoạn nghe theo thứ tự phát: lời hướng dẫn đầu mỗi phần rồi tới từng nhóm câu. */
export function listeningClips(t: MockTest): Clip[] {
  return PARTS.filter((p) => p <= 4).flatMap((part) => {
    const groups = t.groups.filter((g) => g.part === part);
    return groups.length ? [{ id: `m-dir-${part}`, part }, ...groups.map((group) => ({ id: group.id, part, group }))] : [];
  });
}
export const clipSeconds = (clips: Clip[]) => clips.reduce((s, c) => s + listeningAudio(c.id).dur, 0);

/** Số giây nghe còn lại tính từ vị trí hiện tại. */
export const listeningLeft = (clips: Clip[], s: ExamSession) => Math.max(0, clipSeconds(clips.slice(s.clip)) - s.at);

/** Tổng số giây còn lại của cả bài. */
export const examLeft = (t: MockTest, s: ExamSession) => listeningLeft(listeningClips(t), s) + s.left;

export function gradeExam(t: MockTest, s: ExamSession, timedOut: boolean): ExamResult {
  const parts: ExamResult['parts'] = {};
  for (const g of t.groups)
    for (const q of g.questions) {
      const [ok, n] = parts[g.part] ?? [0, 0];
      parts[g.part] = [ok + (s.answers[q.num] === q.answer ? 1 : 0), n + 1];
    }
  const total = clipSeconds(listeningClips(t)) + t.readingMinutes * 60;
  return { test: t.id, at: Date.now(), seconds: Math.round(total - examLeft(t, s)), answers: s.answers, parts, pauses: s.pauses, timedOut };
}

export function sumParts(r: ExamResult, parts: Part[]): [number, number] {
  return parts.reduce<[number, number]>(([a, b], p) => [a + (r.parts[p]?.[0] ?? 0), b + (r.parts[p]?.[1] ?? 0)], [0, 0]);
}

// Đường quy đổi gần đúng (tỉ lệ đúng → điểm), tự nội suy; không phải bảng quy đổi của ETS. Bảng thật thay đổi theo từng đề.
const CURVE = {
  listening: [[0, 5], [0.1, 20], [0.25, 85], [0.5, 225], [0.75, 365], [0.9, 445], [0.97, 495], [1, 495]],
  reading: [[0, 5], [0.1, 20], [0.25, 75], [0.5, 205], [0.75, 355], [0.9, 440], [1, 495]],
} as const;

function curve(skill: keyof typeof CURVE, p: number) {
  const pts = CURVE[skill];
  const i = Math.max(1, pts.findIndex(([x]) => x >= p));
  const [x0, y0] = pts[i - 1];
  const [x1, y1] = pts[i];
  return Math.round((y0 + ((p - x0) / (x1 - x0)) * (y1 - y0)) / 5) * 5;
}

/** Khoảng điểm ước lượng: sai số thống kê theo số câu (Wilson, ±1 độ lệch chuẩn), nên đề ngắn cho khoảng rất rộng. */
export function estimate(skill: keyof typeof CURVE, [ok, n]: [number, number]): [number, number] {
  if (!n) return [5, 495];
  const p = ok / n;
  const mid = (p + 1 / (2 * n)) / (1 + 1 / n);
  const half = Math.sqrt((p * (1 - p)) / n + 1 / (4 * n * n)) / (1 + 1 / n);
  return [curve(skill, Math.max(0, mid - half)), curve(skill, Math.min(1, mid + half))];
}

/** Điểm ước lượng từng kỹ năng; kỹ năng không thi thì bỏ trống, tổng chỉ tính phần đã thi (tối đa 495 hoặc 990). */
export function estimateTotal(r: ExamResult) {
  const one = (skill: keyof typeof CURVE, parts: Part[]) => {
    const sum = sumParts(r, parts);
    return sum[1] ? estimate(skill, sum) : undefined;
  };
  const listening = one('listening', [1, 2, 3, 4]);
  const reading = one('reading', [5, 6, 7]);
  const total: [number, number] = [(listening?.[0] ?? 0) + (reading?.[0] ?? 0), (listening?.[1] ?? 0) + (reading?.[1] ?? 0)];
  return { listening, reading, total, max: listening && reading ? 990 : 495 };
}

export const readingQuestions = (t: MockTest) => t.groups.filter((g) => !isListening(g)).flatMap((group) => group.questions.map((q) => ({ q, group })));
export const answeredCount = (t: MockTest, s: ExamSession) => questionsOf(t).filter((q) => s.answers[q.num] !== undefined).length;

/** 5400 → "90:00" */
export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
