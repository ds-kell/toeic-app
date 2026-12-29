import type { IconName } from '@/components/Icon';
import { GRAMMAR } from '@/data/grammar';
import { PART_GUIDES } from '@/data/guide';
import { PART2, PART3, PART4 } from '@/data/listening';
import { READING_TESTS } from '@/data/mock';
import { READING_SETS } from '@/data/reading';
import { WORDS } from '@/data/vocab';
import { estimateTotal, sumParts, type ExamResult } from './exam';
import type { State } from './store';

export const TARGET = 700;
/** Số câu nên đúng ở mỗi kỹ năng. Theo đường quy đổi ước lượng của app (src/lib/exam.ts) thì tổng khoảng 700–720. */
const goalOf = (parts: number[]) => PART_GUIDES.filter((g) => parts.includes(g.part)).reduce((n, g) => n + g.goal, 0);
export const GOAL_LISTENING = goalOf([1, 2, 3, 4]);
export const GOAL_READING = goalOf([5, 6, 7]);

export type Task = { title: string; have: number; need: number; unit: string; icon: IconName; href: string };
export type Stage = { title: string; score: string; aim: string; tasks: Task[]; done: boolean; progress: number };

/** Chủ điểm nền: Part 5, 6, 7 đều dùng tới. */
const CORE = ['word-form', 'tenses', 'passive', 'prepositions', 'conjunctions', 'pronouns', 'verb-forms', 'agreement'];
const TOPIC_MIN = 15;
const TOPIC_OK = 0.7;

const FULL = ['de-1', 'de-2'];
const LISTENING_PARTS = [1, 2, 3, 4] as const;
const READING_PARTS = [5, 6, 7] as const;

export function stagesOf(state: State): Stage[] {
  const words = WORDS.filter((w) => state.cards[w.id]).length;
  const topicOk = (id: string) => {
    const g = state.grammar[id];
    return !!g && g.answered >= TOPIC_MIN && g.correct / g.answered >= TOPIC_OK;
  };
  const core = CORE.filter(topicOk).length;
  const topics = GRAMMAR.filter((t) => topicOk(t.id)).length;
  const heard = (items: { id: string }[]) => items.filter((x) => state.listening[x.id]).length;
  const read = (part: 6 | 7, many?: boolean) => READING_SETS.filter((s) => s.part === part && (many === undefined || s.docs.length > 1 === many) && state.reading[s.id]).length;
  const full = state.exams.filter((r) => FULL.includes(r.test));
  const readingTests = new Set(state.exams.filter((r) => READING_TESTS.some((t) => t.id === r.test)).map((r) => r.test)).size;
  // Chỉ tính đề đủ 100 câu mỗi kỹ năng: đề rút gọn quá ít câu để kết luận
  const best = (parts: readonly (1 | 2 | 3 | 4 | 5 | 6 | 7)[]) => Math.max(0, ...state.exams.map((r) => sumParts(r, [...parts])).map(([ok, n]) => (n === 100 ? ok : 0)));
  const fastTest = Math.max(0, ...state.tests.filter((t) => t.total === 30 && t.seconds <= 12 * 60).map((t) => t.correct));

  const wordTask = (need: number): Task => ({ title: 'Học từ theo chủ đề', have: words, need, unit: 'từ', icon: 'cards', href: '/learn/lesson' });
  const raw: Omit<Stage, 'done' | 'progress'>[] = [
    {
      title: 'Xây nền',
      score: 'Tới khoảng 500',
      aim: 'Biết mình đang ở đâu, có vốn từ cơ bản và nắm chắc các quy tắc hay hỏi nhất.',
      tasks: [
        { title: 'Thi thử cả bài để biết điểm đầu vào', have: full.length, need: 1, unit: 'lần', icon: 'timer', href: '/home/exam' },
        wordTask(350),
        { title: 'Chủ điểm ngữ pháp nền đạt 70%', have: core, need: CORE.length, unit: 'chủ điểm', icon: 'pencil', href: '/grammar' },
        { title: 'Nghe Part 2, làm quen các dạng câu hỏi', have: heard(PART2), need: 50, unit: 'câu', icon: 'headphones', href: '/home/listening?part=2' },
        { title: 'Nghe Part 3, đọc trước câu hỏi', have: heard(PART3), need: 5, unit: 'bài', icon: 'headphones', href: '/home/listening?part=3' },
      ],
    },
    {
      title: 'Quen dạng bài',
      score: 'Khoảng 500 lên 600',
      aim: 'Làm đủ mọi dạng câu, chưa cần nhanh. Sai câu nào chữa kỹ câu đó.',
      tasks: [
        wordTask(700),
        { title: 'Mọi chủ điểm Part 5 đạt 70%', have: topics, need: GRAMMAR.length, unit: 'chủ điểm', icon: 'pencil', href: '/grammar' },
        { title: 'Làm hết Part 2', have: heard(PART2), need: PART2.length, unit: 'câu', icon: 'headphones', href: '/home/listening?part=2' },
        { title: 'Nghe Part 3', have: heard(PART3), need: 15, unit: 'bài', icon: 'headphones', href: '/home/listening?part=3' },
        { title: 'Nghe Part 4', have: heard(PART4), need: 10, unit: 'bài', icon: 'headphones', href: '/home/listening?part=4' },
        { title: 'Điền đoạn văn Part 6', have: read(6), need: 20, unit: 'bài', icon: 'book', href: '/grammar/reading?part=6' },
        { title: 'Part 7, bài một văn bản', have: read(7, false), need: 50, unit: 'bài', icon: 'book', href: '/grammar/reading?part=7' },
      ],
    },
    {
      title: 'Tăng tốc',
      score: 'Khoảng 600 lên 700',
      aim: 'Giữ độ chính xác nhưng làm kịp giờ. Đây là chặng quyết định của phần đọc.',
      tasks: [
        wordTask(1000),
        { title: 'Thi Part 5 dưới 12 phút, đúng 24 câu', have: fastTest, need: 24, unit: 'câu đúng', icon: 'bolt', href: '/learn/test' },
        { title: 'Làm hết Part 3', have: heard(PART3), need: PART3.length, unit: 'bài', icon: 'headphones', href: '/home/listening?part=3' },
        { title: 'Làm hết Part 4', have: heard(PART4), need: PART4.length, unit: 'bài', icon: 'headphones', href: '/home/listening?part=4' },
        { title: 'Part 7, bài hai và ba văn bản', have: read(7, true), need: 20, unit: 'bài', icon: 'book', href: '/grammar/reading?part=7' },
        { title: 'Đề Reading 75 phút, bấm giờ', have: readingTests, need: 3, unit: 'đề', icon: 'timer', href: '/home/exam' },
      ],
    },
    {
      title: 'Luyện đề',
      score: 'Chạm và giữ mốc 700',
      aim: 'Mỗi tuần một đề đủ giờ, không dừng giữa chừng. Các ngày còn lại chữa đề và luyện phần yếu nhất.',
      tasks: [
        { title: `Phần nghe đúng ${GOAL_LISTENING}/100 trong đề thi thử`, have: best(LISTENING_PARTS), need: GOAL_LISTENING, unit: 'câu đúng', icon: 'headphones', href: '/home/exam' },
        { title: `Phần đọc đúng ${GOAL_READING}/100 trong 75 phút`, have: best(READING_PARTS), need: GOAL_READING, unit: 'câu đúng', icon: 'book', href: '/home/exam' },
        { title: 'Làm trọn cả hai đề 200 câu', have: new Set(full.map((r) => r.test)).size, need: FULL.length, unit: 'đề', icon: 'timer', href: '/home/exam' },
        { title: 'Đề Reading 75 phút, bấm giờ', have: readingTests, need: 8, unit: 'đề', icon: 'timer', href: '/home/exam' },
      ],
    },
  ];
  return raw.map((s) => {
    const parts = s.tasks.map((t) => Math.min(1, t.have / t.need));
    return { ...s, done: parts.every((p) => p >= 1), progress: parts.reduce((a, b) => a + b, 0) / parts.length };
  });
}

/** Chặng đang học: chặng đầu tiên chưa xong, bỏ qua các chặng thấp hơn điểm hiện tại; xong hết thì ở lại chặng cuối. */
export function currentStage(stages: Stage[], score: number | null) {
  const from = score === null || score < 500 ? 0 : score < 600 ? 1 : score < TARGET ? 2 : 3;
  const i = stages.findIndex((s, k) => k >= from && !s.done);
  return i < 0 ? stages.length - 1 : i;
}

/** Việc nên làm trước: việc còn thiếu nhiều nhất theo tỉ lệ. */
export const nextTask = (s: Stage) => s.tasks.filter((t) => t.have < t.need).sort((a, b) => a.have / a.need - b.have / b.need)[0];

const mid = ([a, b]: [number, number]) => Math.round((a + b) / 10) * 5;
/** Điểm ước lượng của lần thi đủ 200 câu gần nhất. */
export function lastFullScore(exams: ExamResult[]): number | null {
  const r = exams.findLast((x) => FULL.includes(x.test));
  return r ? mid(estimateTotal(r).total) : null;
}

/** Điểm hiện tại: người dùng tự chọn, không thì theo bài thi thử gần nhất, chưa có gì thì null. */
export const scoreOf = (state: State) => state.settings.plan.start ?? lastFullScore(state.exams);

export const STARTS = [300, 400, 500, 600] as const;
export const MINUTES = [60, 90, 120, 180] as const;
const DAYS_PER_WEEK = 6;
/** Số giờ cho mỗi 100 điểm: khoảng các trung tâm luyện thi hay nêu, không phải số liệu của ETS. */
const HOURS_PER_100 = [200, 300] as const;

export function timeNeeded(start: number, minutes: number) {
  const steps = Math.max(0, TARGET - start) / 100;
  const hours = HOURS_PER_100.map((h) => Math.round((h * steps) / 10) * 10);
  const months = hours.map((h) => Math.max(1, Math.round(((h * 60) / minutes / DAYS_PER_WEEK / 52) * 12)));
  return { hours, months };
}

/** Chia một buổi học theo chặng (phần trăm), làm tròn xuống 5 phút. */
const SPLIT: [string, IconName, [number, number, number, number]][] = [
  ['Ôn thẻ đến hạn, học từ mới', 'cards', [30, 25, 15, 15]],
  ['Nghe', 'headphones', [30, 30, 30, 30]],
  ['Ngữ pháp Part 5', 'pencil', [25, 15, 10, 5]],
  ['Đọc Part 6 và 7', 'book', [5, 15, 30, 30]],
];
export function dayPlan(stage: number, minutes: number) {
  const items = SPLIT.map(([title, icon, share]) => ({ title, icon, minutes: Math.max(5, Math.floor((minutes * share[stage]) / 500) * 5) }));
  // Phần còn lại dành cho chữa câu sai, để tổng luôn đúng bằng số phút đã chọn
  const rest = minutes - items.reduce((n, x) => n + x.minutes, 0);
  return [...items, { title: 'Chữa câu sai, nghe lại và nói theo', icon: 'refresh' as IconName, minutes: rest }];
}
