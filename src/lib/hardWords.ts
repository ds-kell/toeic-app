// Chọn "từ khó" để đưa lên widget màn hình chính và thông báo màn hình khoá (Android).
import { lookupWord } from './session';
import { type State } from './store';

/** Dữ liệu gọn gửi sang widget (props phải là JSON đơn giản). */
export type WidgetWord = {
  w: string;
  ipa: string;
  pos: string;
  vi: string;
  /** Android: tên tài nguyên res/raw của file phát âm làm sẵn (rỗng → widget dùng TTS của máy) */
  a?: string;
};

/** Điểm khó: sai nhiều + hay quên + bị chấm "Khó" (ease giảm). 0 = không khó. */
export function hardScore(state: State, id: string): number {
  const card = state.cards[id];
  const misses = state.misses[id] ?? 0;
  const lapses = card?.lapses ?? 0;
  const easeDrop = card ? Math.max(0, 2.5 - card.ease) : 0;
  return misses * 2 + lapses * 3 + easeDrop * 4;
}

export function hardWords(state: State, max = 15): WidgetWord[] {
  const ids = new Set([...Object.keys(state.misses), ...Object.keys(state.cards)]);
  return [...ids]
    .map((id) => ({ id, score: hardScore(state, id) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .flatMap(({ id }) => {
      const w = lookupWord(state, id);
      return w && w.vi ? [{ w: w.word, ipa: w.ipa ?? '', pos: w.pos ?? '', vi: w.vi }] : [];
    })
    .slice(0, max);
}
