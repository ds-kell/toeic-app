// Bài học kiểu Duolingo: mỗi từ mới gặp lại nhiều lần với độ khó tăng dần,
// có cả bài tập theo câu (Anh → Việt, Việt → Anh) và tự viết. Sai thì câu đó quay lại cuối bài.
import { findTopic, isStructureTopic, PHRASES, type Topic, WORDS, type Word } from "@/data/vocab";
import {
  allWords,
  distractors,
  dueIds,
  lookupWord,
  newIds,
  shuffle,
} from "./session";
import { type State, today } from "./store";

export const LESSON_NEW = 3; // số từ mới mỗi bài
export const LESSON_REVIEW = 3; // số từ ôn mỗi bài

export type Blank = { before: string; answer: string; after: string };

export type Exercise = { uid: string } & (
  | { kind: "intro"; word: Word }
  | { kind: "meaning" | "reverse" | "listen"; word: Word; options: Word[] }
  | { kind: "blank"; word: Word; blank: Blank; options: Word[] }
  | { kind: "transEnVi"; word: Word; options: string[] }
  | { kind: "buildWord"; word: Word; tiles: string[] }
  | { kind: "buildSentence"; word: Word; tiles: string[]; answer: string }
  | { kind: "typeBlank"; word: Word; blank: Blank }
  | { kind: "spell"; word: Word }
  | { kind: "match"; words: Word[] }
  /** Viết lại từ (gõ) + ghép nghĩa tiếng Việt từ chữ cái không dấu xáo trộn */
  | { kind: "write"; word: Word; meaning: string; plain: string; hidden: number[]; tiles: string[] }
);

export type ExerciseKind = Exercise["kind"];

export const EXERCISE_TITLE: Record<ExerciseKind, string> = {
  intro: "Từ mới",
  meaning: "Chọn nghĩa đúng",
  reverse: "Chọn từ tiếng Anh",
  listen: "Nghe và chọn từ",
  blank: "Chọn từ điền vào câu",
  transEnVi: "Dịch câu sang tiếng Việt",
  buildWord: "Ráp lại từ",
  buildSentence: "Dịch câu sang tiếng Anh",
  typeBlank: "Viết từ còn thiếu",
  spell: "Nghe và viết lại từ",
  match: "Nối từ với nghĩa",
  write: "Viết lại từ và nghĩa",
};

/** Bỏ dấu tiếng Việt: "Nền tảng" → "nen tang". */
export function stripVi(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Chữ đệm đầu nghĩa không bắt gõ: "sự chắc chắn" ≈ "chắc chắn". */
const VI_FILLER = /^(su|viec|mot cach|cai|tinh|nhung|cac) /;
const viKey = (s: string) => stripVi(s).replace(VI_FILLER, "");

/** Nghĩa tự gõ: đúng nếu khớp một trong các nghĩa của từ (không cần dấu, bỏ qua chữ đệm, phần trong ngoặc tuỳ ý). */
export function meaningMatches(vi: string, typed: string): boolean {
  const t = viKey(typed);
  if (!t) return false;
  const variants = [vi.replace(/‹[^›]*›/g, " "), vi.replace(/[‹›]/g, " ")];
  for (const v of variants) {
    if (viKey(v) === t) return true;
    for (const part of v.split(/[;,/]/)) {
      if (viKey(part.replace(/\(.*?\)/g, " ")) === t || viKey(part) === t) return true;
    }
  }
  return false;
}

/** Chọn một nghĩa ngắn để ghép (nghĩa đầu tiên nếu không quá dài, không thì nghĩa ngắn nhất). */
export function meaningTarget(vi: string): string | null {
  const parts = vi
    .replace(/\(.*?\)/g, " ")
    .replace(/‹[^›]*›/g, " ")
    .split(/[;,/]/)
    .map((s) => s.trim())
    .filter((s) => stripVi(s).replace(/ /g, "").length >= 2);
  if (!parts.length) return null;
  const len = (s: string) => stripVi(s).replace(/ /g, "").length;
  if (len(parts[0]) <= 14) return parts[0];
  return [...parts].sort((a, b) => len(a) - len(b))[0];
}

/** Số chữ tối đa phải ghép; nghĩa dài hơn thì chỉ che một phần (giữ chữ đầu mỗi tiếng làm gợi ý). */
const MEANING_MAX_TILES = 12;

/** Bài ghép nghĩa: các chữ cái (không dấu) bị che phải ghép lại từ ô chữ xáo trộn. */
export function meaningPuzzle(meaning: string) {
  const plain = stripVi(meaning);
  const letters = [...plain].map((ch, i) => (ch === " " ? -1 : i)).filter((i) => i >= 0);
  let hidden = letters;
  if (letters.length > 14) {
    const inner = letters.filter((i) => i > 0 && plain[i - 1] !== " ");
    hidden = shuffle(inner).slice(0, MEANING_MAX_TILES).sort((a, b) => a - b);
  }
  return { plain, hidden, tiles: shuffle(hidden.map((i) => plain[i])) };
}

/** Nghĩa ngắn gọn (nghĩa đầu tiên) để hiển thị trong ô nối. */
export function shortVi(vi: string) {
  return vi.split(/[;,]/)[0].trim();
}

/** Tìm từ trong câu ví dụ (chấp nhận dạng biến đổi: benefit → benefits, arrange → arranged). */
export function blankOf(word: Word): Blank | null {
  const ex = word.ex;
  if (!ex) return null;
  const w = word.word.trim();
  const lower = ex.toLowerCase();
  if (/\s/.test(w)) {
    const i = lower.indexOf(w.toLowerCase());
    if (i >= 0)
      return {
        before: ex.slice(0, i),
        answer: ex.slice(i, i + w.length),
        after: ex.slice(i + w.length),
      };
    // Cụm có động từ chia (attended a meeting) hoặc chỗ trống "someone" (remind him of)
    if (/[…+]/.test(w)) return null;
    const pattern = w
      .toLowerCase()
      .split(/\s+/)
      .map((t) =>
        /^(someone|something|somebody|sb|sth|one's|someone's)$/.test(t)
          ? "[\\w'-]+(?:\\s[\\w'-]+)?"
          : t === "be"
            ? "(?:be|is|are|was|were|been|being|am)"
            : /^(a|an|the)$/.test(t)
              ? "(?:a|an|the|my|your|his|her|our|their|its)"
              : (t.length > 3 ? t.replace(/(e|y)$/, "") : t).replace(
                  /[.*+?^${}()|[\]\\]/g,
                  "\\$&",
                ) + "[\\w'-]*",
      )
      .join("\\s+");
    const m = new RegExp(`\\b${pattern}`, "i").exec(ex);
    return m
      ? {
          before: ex.slice(0, m.index),
          answer: m[0],
          after: ex.slice(m.index + m[0].length),
        }
      : null;
  }
  const base = w.toLowerCase();
  const stem = base.length > 4 ? base.replace(/(e|y)$/, "") : base;
  const re = /[A-Za-z][A-Za-z'-]*/g;
  let m: RegExpExecArray | null;
  let best: RegExpExecArray | null = null;
  while ((m = re.exec(ex))) {
    const t = m[0].toLowerCase();
    if (t === base) {
      best = m;
      break;
    }
    if (
      !best &&
      t.startsWith(stem) &&
      t.length - base.length <= 4 &&
      t.length >= base.length - 1
    )
      best = m;
  }
  if (!best) return null;
  return {
    before: ex.slice(0, best.index),
    answer: best[0],
    after: ex.slice(best.index + best[0].length),
  };
}

/** Chia từ thành mảnh gần giống âm tiết để ráp lại (re·im·burse·ment). */
export function syllables(word: string): string[] {
  const w = word.trim();
  if (/\s/.test(w)) return w.split(/\s+/);
  if (w.length <= 4) return w.split("");
  const parts =
    w.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]+$|[^aeiouy](?=[^aeiouy]))?/gi) ??
    [];
  if (parts.join("") !== w) {
    const out: string[] = [];
    for (let i = 0; i < w.length; i += 3) out.push(w.slice(i, i + 3));
    return out;
  }
  // Không tách đôi phụ âm ghép: accompli|sh|ment
  for (let i = 0; i + 1 < parts.length; i++) {
    const a = parts[i];
    const b = parts[i + 1];
    if (/^h/i.test(b) && /[sctpgw]$/i.test(a) && a.length > 1) {
      parts[i] = a + b[0];
      parts[i + 1] = b.slice(1);
    }
  }
  // Gộp mảnh 1 chữ vào mảnh trước cho đỡ vụn
  const merged: string[] = [];
  for (const p of parts) {
    if (p.length === 1 && merged.length) merged[merged.length - 1] += p;
    else merged.push(p);
  }
  if (merged.length < 3) {
    // Từ ngắn: tách tiếp thành chữ cái cho có cái để ráp
    return w.length <= 6
      ? w.split("")
      : merged.flatMap((p) =>
          p.length > 3
            ? [
                p.slice(0, Math.ceil(p.length / 2)),
                p.slice(Math.ceil(p.length / 2)),
              ]
            : [p],
        );
  }
  return merged;
}

/** Chia câu thành từng từ riêng lẻ để ráp câu (dấu câu dính theo từ: "Friday." là một ô). */
export function sentenceChunks(sentence: string): string[] {
  return sentence.trim().split(/\s+/);
}

let seq = 0;
const uid = () => `e${++seq}`;

/** Tạo lại bài tập (đáp án đảo thứ tự) khi người học làm sai và phải làm lại. */
export function retry(ex: Exercise): Exercise {
  const next = { ...ex, uid: uid() } as Exercise;
  if ("options" in next)
    (next as { options: unknown[] }).options = shuffle(
      next.options as unknown[],
    );
  if ("tiles" in next)
    (next as { tiles: string[] }).tiles = shuffle(next.tiles);
  return next;
}

type Ctx = { pool: Word[]; structure: boolean };

function wordOptions(word: Word, ctx: Ctx) {
  return shuffle([word, ...distractors(word, ctx.pool, 3)]);
}

function viSentenceOptions(word: Word, ctx: Ctx): string[] | null {
  if (!word.exVi) return null;
  const others = shuffle([
    ...ctx.pool,
    ...(word.pos === "phr" ? PHRASES : WORDS),
  ])
    .filter((w) => w.exVi && w.exVi !== word.exVi)
    .sort(
      (a, b) => Number(b.topic === word.topic) - Number(a.topic === word.topic),
    );
  const picked: string[] = [];
  for (const w of others) {
    if (!picked.includes(w.exVi!)) picked.push(w.exVi!);
    if (picked.length === 2) break;
  }
  return picked.length === 2 ? shuffle([word.exVi, ...picked]) : null;
}

function make(kind: ExerciseKind, word: Word, ctx: Ctx): Exercise | null {
  switch (kind) {
    case "intro":
      return { uid: uid(), kind, word };
    case "meaning":
    case "reverse":
      return { uid: uid(), kind, word, options: wordOptions(word, ctx) };
    case "listen":
      return ctx.structure
        ? null
        : { uid: uid(), kind, word, options: wordOptions(word, ctx) };
    case "blank": {
      const blank = blankOf(word);
      return blank
        ? { uid: uid(), kind, word, blank, options: wordOptions(word, ctx) }
        : null;
    }
    case "transEnVi": {
      const options = word.ex ? viSentenceOptions(word, ctx) : null;
      return options ? { uid: uid(), kind, word, options } : null;
    }
    case "buildWord": {
      if (ctx.structure) return null;
      const tiles = syllables(word.word);
      return tiles.length >= 2
        ? { uid: uid(), kind, word, tiles: shuffle(tiles) }
        : null;
    }
    case "buildSentence": {
      if (!word.ex || !word.exVi) return null;
      const chunks = sentenceChunks(word.ex);
      return chunks.length >= 3
        ? {
            uid: uid(),
            kind,
            word,
            tiles: shuffle(chunks),
            answer: chunks.join(" "),
          }
        : null;
    }
    case "typeBlank": {
      if (ctx.structure) return null;
      const blank = blankOf(word);
      return blank ? { uid: uid(), kind, word, blank } : null;
    }
    case "spell":
      return ctx.structure ||
        (/\s/.test(word.word.trim()) && word.word.length > 20)
        ? null
        : { uid: uid(), kind, word };
    case "write": {
      // Cấu trúc có "+ V-ing", "…" không gõ lại được
      if (ctx.structure || !/^[a-zA-Z][a-zA-Z'’\- ]*$/.test(word.word.trim())) return null;
      const meaning = meaningTarget(word.vi);
      return meaning ? { uid: uid(), kind, word, meaning, ...meaningPuzzle(meaning) } : null;
    }
    default:
      return null;
  }
}

/**
 * Học từ mới hằng ngày: thẻ thông tin đầy đủ → chọn nghĩa → viết lại từ + ghép nghĩa.
 * Bậc 3 luôn là bài viết; chỉ khi không tạo được (cấu trúc ngữ pháp…) mới thay bằng chọn từ.
 */
const NEW_LADDER: ExerciseKind[][] = [
  ["intro"],
  ["meaning"],
  ["write", "reverse"],
];

/** Từ ôn: 3 bài, xen câu và viết. */
const REVIEW_LADDER: ExerciseKind[][] = [
  ["blank", "meaning"],
  ["buildSentence", "transEnVi", "reverse"],
  ["typeBlank", "spell", "buildWord"],
];

function ladderFor(word: Word, ladder: ExerciseKind[][], ctx: Ctx, randomize: boolean): Exercise[] {
  const out: Exercise[] = [];
  for (const step of ladder) {
    // Bậc có nhiều lựa chọn: thử theo thứ tự ngẫu nhiên (trừ bậc đầu luôn ưu tiên phần tử đầu)
    const order = step.length > 1 ? shuffle(step) : step;
    for (const k of order) {
      const e = make(k, word, ctx);
      if (e) {
        out.push(e);
        break;
      }
    }
  }
  return out;
}

export type Lesson = {
  exercises: Exercise[];
  newWords: Word[];
  reviewWords: Word[];
};

/** Chủ đề của "Bài học hôm nay": theo các từ mới sắp học, hết từ mới thì theo các từ sẽ ôn. */
export function lessonTopics(state: State): Topic[] {
  const fresh = newIds(state).slice(0, LESSON_NEW);
  const ids = fresh.length ? fresh : dueIds(state).slice(0, LESSON_REVIEW);
  const topics = ids.map((id) => findTopic(lookupWord(state, id)?.topic));
  return [...new Set(topics)].filter((t): t is Topic => !!t);
}

/** Ghép bài: lần lượt từng "vòng" bậc của mọi từ, để mỗi từ quay lại nhiều lần xen kẽ nhau. */
export function buildLesson(state: State, topic?: string): Lesson {
  const ctx: Ctx = {
    pool: allWords(state, topic).filter((w) => w.word && w.vi),
    structure: isStructureTopic(topic),
  };
  const quota = topic
    ? LESSON_NEW
    : Math.min(
        LESSON_NEW,
        Math.max(0, state.settings.newPerDay - today(state).learned),
      );
  const newWords = newIds(state, topic, quota)
    .map((id) => lookupWord(state, id))
    .filter((w): w is Word => !!w && !!w.vi);
  let reviewWords = dueIds(state, topic)
    .slice(0, LESSON_REVIEW)
    .map((id) => lookupWord(state, id))
    .filter((w): w is Word => !!w && !!w.vi);
  // Không có từ mới lẫn từ đến hạn → luyện lại từ đã học, ưu tiên từ hay quên
  if (!newWords.length && !reviewWords.length) {
    reviewWords = shuffle(ctx.pool.filter((w) => state.cards[w.id]))
      .sort(
        (a, b) =>
          (state.cards[b.id].lapses ?? 0) - (state.cards[a.id].lapses ?? 0),
      )
      .slice(0, LESSON_REVIEW + 2);
  }

  const ladders = [
    ...newWords.map((w) => ladderFor(w, NEW_LADDER, ctx, false)),
    ...reviewWords.map((w) => ladderFor(w, REVIEW_LADDER, ctx, true)),
  ];
  const exercises: Exercise[] = [];
  // Vòng 1: giới thiệu + chọn nghĩa của từng từ mới đi liền nhau
  for (let i = 0; i < newWords.length; i++)
    exercises.push(...ladders[i].splice(0, 2));
  const all = [...newWords, ...reviewWords];
  let round = 0;
  while (ladders.some((l) => l.length)) {
    const batch = shuffle(
      ladders.filter((l) => l.length).map((l) => l.shift()!),
    );
    // Tránh 2 bài liên tiếp cùng một từ
    if (
      exercises.length &&
      batch.length > 1 &&
      "word" in batch[0] &&
      "word" in exercises[exercises.length - 1]
    ) {
      const last = exercises[exercises.length - 1] as { word: Word };
      if ((batch[0] as { word: Word }).word.id === last.word.id)
        batch.push(batch.shift()!);
    }
    exercises.push(...batch);
    round++;
    if (round === 2 && all.length >= 3)
      exercises.push({
        uid: uid(),
        kind: "match",
        words: shuffle(all).slice(0, 5),
      });
  }
  return { exercises, newWords, reviewWords };
}

export function wordOf(ex: Exercise): Word | null {
  return "word" in ex ? ex.word : null;
}
