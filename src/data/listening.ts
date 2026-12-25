import { LISTENING_AUDIO } from './listening-audio';
import data from './listening.json';

/** Part 2: nghe câu hỏi và ba câu đáp (không hiện chữ trước khi trả lời). */
export type ListeningQA = {
  id: string;
  group: string;
  q: string;
  vi: string;
  options: string[];
  answer: number;
  answerVi: string;
  explain: string;
};
export type ListeningLine = { who: string; en: string; vi: string };
export type ListeningQuestion = { q: string; vi: string; options: string[]; answer: number; explain: string };

/** Part 3 (hội thoại) và Part 4 (bài nói): một bài nghe, ba câu hỏi, có thể kèm bảng. */
export type ListeningTalk = {
  id: string;
  title: string;
  lines: ListeningLine[];
  graphic?: { title: string; head?: string[]; rows: string[][] };
  questions: ListeningQuestion[];
};

export const PART2_GROUPS = data.groups as { id: string; name: string }[];
export const PART2 = data.part2 as ListeningQA[];
export const PART3 = data.part3 as ListeningTalk[];
export const PART4 = data.part4 as ListeningTalk[];

/** File nghe, độ dài và mốc bắt đầu từng đoạn của một bài. */
export const listeningAudio = (id: string) => LISTENING_AUDIO[id];
