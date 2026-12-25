import { isMature } from './srs';
import { bestStreakOf, type State, totalXpOf } from './store';
import { type IconName } from '@/components/Icon';

export type Achievement = {
  id: string;
  title: string;
  desc: string;
  icon: IconName;
  value: (s: State) => number;
  goal: number;
};

const seen = (s: State) => Object.keys(s.cards).length;
const mature = (s: State) => Object.values(s.cards).filter(isMature).length;
const grammarCorrect = (s: State) => Object.values(s.grammar).reduce((a, g) => a + g.correct, 0);
const bestTestPct = (s: State) => Math.max(0, ...s.tests.map((t) => Math.round((t.correct / t.total) * 100)));

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Khởi động', desc: 'Học 1 từ đầu tiên', icon: 'sparkles', value: seen, goal: 1 },
  { id: 'words50', title: 'Vốn từ 50', desc: 'Gặp 50 từ', icon: 'cards', value: seen, goal: 50 },
  { id: 'words200', title: 'Vốn từ 200', desc: 'Gặp 200 từ', icon: 'cards', value: seen, goal: 200 },
  { id: 'words600', title: 'Trọn bộ 600', desc: 'Gặp toàn bộ 600 từ TOEIC', icon: 'trophy', value: seen, goal: 600 },
  { id: 'mature50', title: 'Nhớ lâu', desc: '50 từ đã thuộc (ôn cách ≥ 21 ngày)', icon: 'brain', value: mature, goal: 50 },
  { id: 'streak3', title: 'Đều đặn', desc: 'Chuỗi 3 ngày', icon: 'flame', value: (s) => bestStreakOf(s.daily), goal: 3 },
  { id: 'streak7', title: 'Một tuần', desc: 'Chuỗi 7 ngày', icon: 'flame', value: (s) => bestStreakOf(s.daily), goal: 7 },
  { id: 'streak30', title: 'Kỷ luật thép', desc: 'Chuỗi 30 ngày', icon: 'flame', value: (s) => bestStreakOf(s.daily), goal: 30 },
  { id: 'grammar50', title: 'Ngữ pháp vững', desc: 'Trả lời đúng 50 câu Part 5', icon: 'pencil', value: grammarCorrect, goal: 50 },
  { id: 'test1', title: 'Vào phòng thi', desc: 'Hoàn thành 1 đề thi thử', icon: 'timer', value: (s) => s.tests.length + s.exams.length, goal: 1 },
  { id: 'test80', title: 'Điểm cao', desc: 'Đạt ≥ 80% một đề thi thử', icon: 'star', value: bestTestPct, goal: 80 },
  { id: 'xp1000', title: '1000 XP', desc: 'Tích luỹ 1000 XP', icon: 'bolt', value: totalXpOf, goal: 1000 },
];
