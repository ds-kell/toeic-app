import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { type Word } from '@/data/vocab';
import { DEFAULT_THEME, type ThemeName } from '@/theme/palettes';
import { clearExam, type ExamResult } from './exam';
import { upgradeWrongKeys } from './question-keys';
import { type Card, type Grade, dayKey, newCard, review } from './srs';

export type DayLog = { xp: number; reviews: number; learned: number; answered: number; correct: number };

export type TestResult = { at: number; correct: number; total: number; seconds: number };

export type Settings = {
  newPerDay: number;
  dailyGoal: number;
  targetScore: number;
  reminder: { enabled: boolean; hour: number; minute: number };
  speechRate: number;
  accent: 'en-US' | 'en-GB';
  haptics: boolean;
  /** Android: thông báo ghim từ khó trên màn hình khoá */
  lockWords: boolean;
  /** Bài viết lại: nghĩa tiếng Việt tự gõ hay ghép chữ */
  meaningInput: 'type' | 'tiles';
  /** Bộ màu của app (sáng/tối theo máy) */
  theme: ThemeName;
  /** Lộ trình 700+: điểm xuất phát tự chọn (null = theo bài thi thử gần nhất) và số phút học mỗi ngày */
  plan: { start: number | null; minutes: number };
};

export type State = {
  version: 3;
  onboarded: boolean;
  cards: Record<string, Card>;
  customWords: Record<string, Word>;
  daily: Record<string, DayLog>;
  grammar: Record<string, { answered: number; correct: number }>;
  wrong: string[];
  tests: TestResult[];
  /** Lịch sử thi thử Listening & Reading, cũ → mới */
  exams: ExamResult[];
  /** Kết quả lần làm gần nhất của mỗi bài đọc Part 6/7 (id bài → số câu đúng/tổng) */
  reading: Record<string, { correct: number; total: number; at: number }>;
  vocabQuiz: { answered: number; correct: number };
  /** Bộ câu: lần ôn gần nhất của mỗi câu (id câu → có sai lần nào không) */
  sentences: Record<string, { ok: boolean; at: number }>;
  /** Bài nghe: kết quả lần làm gần nhất (id câu Part 2 hoặc id bài Part 3/4 → số câu đúng/tổng) */
  listening: Record<string, { correct: number; total: number; at: number }>;
  /** Số lần trả lời sai của từng từ (bài học, trắc nghiệm, nghe, gõ) → chọn "từ khó" cho widget */
  misses: Record<string, number>;
  settings: Settings;
};

const KEY = 'toeic-app/state/v1';

export const initialState: State = {
  version: 3,
  onboarded: false,
  cards: {},
  customWords: {},
  daily: {},
  grammar: {},
  wrong: [],
  tests: [],
  exams: [],
  reading: {},
  vocabQuiz: { answered: 0, correct: 0 },
  sentences: {},
  listening: {},
  misses: {},
  settings: {
    newPerDay: 10,
    dailyGoal: 50,
    targetScore: 650,
    reminder: { enabled: false, hour: 20, minute: 0 },
    speechRate: 0.9,
    accent: 'en-US',
    haptics: true,
    lockWords: false,
    meaningInput: 'type',
    theme: DEFAULT_THEME,
    plan: { start: null, minutes: 90 },
  },
};

/** Gộp dữ liệu cũ/nhập từ file với giá trị mặc định để không thiếu trường mới. */
export function migrate(raw: unknown): State {
  const r = (raw ?? {}) as Omit<Partial<State>, 'version'> & { version?: number; settings?: Partial<Settings> };
  // Trước v3, bài đọc và một phần câu Part 5 là nội dung đã gỡ: bỏ kết quả gắn với chúng. XP, chuỗi ngày, thống kê chủ điểm giữ nguyên.
  const old = (r.version ?? 1) < 3;
  return {
    ...initialState,
    ...r,
    version: 3,
    wrong: old ? upgradeWrongKeys(r.wrong ?? []) : (r.wrong ?? []),
    reading: old ? {} : (r.reading ?? {}),
    // Dữ liệu v1 đã có tiến độ thì không bắt làm onboarding lại
    onboarded: r.onboarded ?? Object.keys(r.cards ?? {}).length > 0,
    vocabQuiz: { ...initialState.vocabQuiz, ...r.vocabQuiz },
    settings: {
      ...initialState.settings,
      ...r.settings,
      reminder: { ...initialState.settings.reminder, ...r.settings?.reminder },
    },
  };
}

export const XP = { review: 2, learnNew: 5, correct: 5, wrong: 1, vocabCorrect: 3, testBonus: 20 };

const emptyDay = (): DayLog => ({ xp: 0, reviews: 0, learned: 0, answered: 0, correct: 0 });

function bumpDay(s: State, patch: Partial<DayLog>): State['daily'] {
  const k = dayKey();
  const next = { ...(s.daily[k] ?? emptyDay()) };
  for (const [f, v] of Object.entries(patch) as [keyof DayLog, number][]) next[f] += v;
  return { ...s.daily, [k]: next };
}

export function streakOf(daily: State['daily']) {
  let n = 0;
  const d = new Date();
  if (!(daily[dayKey(d.getTime())]?.xp > 0)) d.setDate(d.getDate() - 1);
  while (daily[dayKey(d.getTime())]?.xp > 0) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export function bestStreakOf(daily: State['daily']) {
  const days = Object.keys(daily)
    .filter((k) => daily[k].xp > 0)
    .sort();
  let best = 0;
  let cur = 0;
  let prev: number | null = null;
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number);
    const t = new Date(y, m - 1, d).getTime();
    cur = prev !== null && Math.round((t - prev) / 86_400_000) === 1 ? cur + 1 : 1;
    best = Math.max(best, cur);
    prev = t;
  }
  return best;
}

export const totalXpOf = (s: State) => Object.values(s.daily).reduce((a, d) => a + d.xp, 0);

/** Level L cần 50·L·(L−1) XP: L2 = 100, L3 = 300, L4 = 600… */
export function levelOf(xp: number) {
  let level = 1;
  while (50 * (level + 1) * level <= xp) level++;
  const from = 50 * level * (level - 1);
  const to = 50 * (level + 1) * level;
  return { level, progress: (xp - from) / (to - from), toNext: to - xp };
}

export function today(state: State): DayLog {
  return state.daily[dayKey()] ?? emptyDay();
}

type Store = {
  state: State;
  ready: boolean;
  gradeCard: (id: string, grade: Grade) => void;
  answerQuestion: (topicId: string, key: string, correct: boolean) => void;
  answerVocab: (wordId: string, correct: boolean) => void;
  finishSentence: (sentenceId: string, ok: boolean) => void;
  saveTest: (r: TestResult) => void;
  saveExam: (r: ExamResult) => void;
  answerReading: (correct: boolean) => void;
  finishReading: (setId: string, correct: number, total: number) => void;
  finishListening: (id: string, correct: number, total: number) => void;
  addCustomWord: (w: Word) => void;
  removeCustomWord: (id: string) => void;
  setSettings: (s: Partial<Settings>) => void;
  completeOnboarding: (s: Partial<Settings>) => void;
  replaceAll: (s: State) => void;
  resetAll: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initialState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState(migrate(JSON.parse(raw)));
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    const t = setTimeout(() => AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {}), 300);
    return () => clearTimeout(t);
  }, [state]);

  const gradeCard = useCallback((id: string, grade: Grade) => {
    setState((s) => {
      const prev = s.cards[id];
      const isNew = !prev;
      const xp = isNew ? XP.learnNew : grade === 0 ? 0 : XP.review;
      return {
        ...s,
        cards: { ...s.cards, [id]: review(prev ?? newCard(), grade) },
        daily: bumpDay(s, { xp, reviews: 1, learned: isNew ? 1 : 0 }),
      };
    });
  }, []);

  const answerQuestion = useCallback((topicId: string, key: string, correct: boolean) => {
    setState((s) => {
      const g = s.grammar[topicId] ?? { answered: 0, correct: 0 };
      const wrong = correct ? s.wrong.filter((k) => k !== key) : s.wrong.includes(key) ? s.wrong : [...s.wrong, key];
      return {
        ...s,
        grammar: { ...s.grammar, [topicId]: { answered: g.answered + 1, correct: g.correct + (correct ? 1 : 0) } },
        wrong,
        daily: bumpDay(s, { xp: correct ? XP.correct : XP.wrong, answered: 1, correct: correct ? 1 : 0 }),
      };
    });
  }, []);

  const answerVocab = useCallback((wordId: string, correct: boolean) => {
    setState((s) => {
      const card = s.cards[wordId];
      // Trả lời sai một từ đã học → đưa thẻ về "đến hạn" để ôn lại
      const cards = !correct && card ? { ...s.cards, [wordId]: { ...card, due: Date.now() } } : s.cards;
      return {
        ...s,
        cards,
        misses: correct ? s.misses : { ...s.misses, [wordId]: (s.misses[wordId] ?? 0) + 1 },
        vocabQuiz: { answered: s.vocabQuiz.answered + 1, correct: s.vocabQuiz.correct + (correct ? 1 : 0) },
        daily: bumpDay(s, { xp: correct ? XP.vocabCorrect : XP.wrong }),
      };
    });
  }, []);

  const finishSentence = useCallback((sentenceId: string, ok: boolean) => {
    setState((s) => ({
      ...s,
      sentences: { ...s.sentences, [sentenceId]: { ok, at: Date.now() } },
      daily: bumpDay(s, { xp: ok ? XP.vocabCorrect : XP.wrong }),
    }));
  }, []);

  const saveTest = useCallback((r: TestResult) => {
    setState((s) => ({ ...s, tests: [...s.tests, r], daily: bumpDay(s, { xp: XP.testBonus }) }));
  }, []);

  const saveExam = useCallback((r: ExamResult) => {
    const [correct, total] = Object.values(r.parts).reduce(([a, b], [ok, n]) => [a + ok, b + n], [0, 0]);
    const answered = Object.keys(r.answers).length;
    setState((s) => ({
      ...s,
      exams: [...s.exams, r],
      // Câu bỏ trống không được cộng XP
      daily: bumpDay(s, { xp: correct * XP.correct + (answered - correct) * XP.wrong + (answered ? XP.testBonus : 0), answered: total, correct }),
    }));
  }, []);

  const answerReading = useCallback((correct: boolean) => {
    setState((s) => ({ ...s, daily: bumpDay(s, { xp: correct ? XP.correct : XP.wrong, answered: 1, correct: correct ? 1 : 0 }) }));
  }, []);

  const finishReading = useCallback((setId: string, correct: number, total: number) => {
    setState((s) => ({ ...s, reading: { ...s.reading, [setId]: { correct, total, at: Date.now() } } }));
  }, []);

  const finishListening = useCallback((id: string, correct: number, total: number) => {
    setState((s) => ({
      ...s,
      listening: { ...s.listening, [id]: { correct, total, at: Date.now() } },
      daily: bumpDay(s, { xp: correct * XP.correct + (total - correct) * XP.wrong, answered: total, correct }),
    }));
  }, []);

  const addCustomWord = useCallback((w: Word) => {
    setState((s) => ({ ...s, customWords: { ...s.customWords, [w.id]: w } }));
  }, []);

  const removeCustomWord = useCallback((id: string) => {
    setState((s) => {
      const { [id]: _w, ...customWords } = s.customWords;
      const { [id]: _c, ...cards } = s.cards;
      return { ...s, customWords, cards };
    });
  }, []);

  const setSettings = useCallback((p: Partial<Settings>) => {
    setState((s) => ({ ...s, settings: { ...s.settings, ...p } }));
  }, []);

  const completeOnboarding = useCallback((p: Partial<Settings>) => {
    setState((s) => ({ ...s, onboarded: true, settings: { ...s.settings, ...p } }));
  }, []);

  const replaceAll = useCallback((next: State) => setState(migrate(next)), []);
  // Về đúng trạng thái như mới cài: xoá tiến độ, cài đặt, sổ tay; quay lại onboarding.
  // Ghi ngay (không chờ debounce) để tắt app liền sau đó cũng không còn dữ liệu cũ.
  const resetAll = useCallback(() => {
    setState(initialState);
    AsyncStorage.setItem(KEY, JSON.stringify(initialState)).catch(() => {});
    clearExam();
  }, []);

  const value = useMemo(
    () => ({
      state,
      ready,
      gradeCard,
      answerQuestion,
      answerVocab,
      finishSentence,
      saveTest,
      saveExam,
      answerReading,
      finishReading,
      finishListening,
      addCustomWord,
      removeCustomWord,
      setSettings,
      completeOnboarding,
      replaceAll,
      resetAll,
    }),
    [state, ready, gradeCard, answerQuestion, answerVocab, finishSentence, saveTest, saveExam, answerReading, finishReading, finishListening, addCustomWord, removeCustomWord, setSettings, completeOnboarding, replaceAll, resetAll],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore phải nằm trong StoreProvider');
  return s;
}
