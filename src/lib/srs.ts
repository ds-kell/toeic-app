// Lặp lại ngắt quãng, biến thể đơn giản của SM-2 (giống Anki).
export type Card = {
  ease: number; // hệ số dễ, 1.3 – 3.0
  interval: number; // số ngày tới lần ôn sau
  due: number; // timestamp (ms) đến hạn
  reps: number; // số lần nhớ liên tiếp
  lapses: number; // số lần quên
};

export type Grade = 0 | 1 | 2 | 3; // Quên / Khó / Nhớ / Dễ

const DAY = 86_400_000;

export function startOfDay(t = Date.now()) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function newCard(): Card {
  return { ease: 2.5, interval: 0, due: 0, reps: 0, lapses: 0 };
}

export function review(card: Card, grade: Grade, now = Date.now()): Card {
  let { ease, interval, reps, lapses } = card;
  if (grade === 0) {
    // Quên: học lại từ đầu, gặp lại ngay trong phiên và lại vào ngày mai
    return { ease: Math.max(1.3, ease - 0.2), interval: 0, due: now, reps: 0, lapses: lapses + 1 };
  }
  if (grade === 1) {
    interval = reps === 0 ? 1 : Math.max(1, Math.round(interval * 1.2));
    ease = Math.max(1.3, ease - 0.15);
  } else if (grade === 2) {
    interval = reps === 0 ? 1 : reps === 1 ? 3 : Math.round(interval * ease);
  } else {
    interval = reps === 0 ? 4 : Math.round(Math.max(interval, 1) * ease * 1.3);
    ease = Math.min(3, ease + 0.15);
  }
  return { ease, interval, due: startOfDay(now) + interval * DAY, reps: reps + 1, lapses };
}

export function isDue(card: Card, now = Date.now()) {
  return card.due <= now;
}

/** Từ được coi là "đã thuộc" khi khoảng ôn ≥ 21 ngày (cách tính của Anki). */
export function isMature(card: Card) {
  return card.interval >= 21;
}

export function intervalLabel(card: Card, grade: Grade) {
  if (grade === 0) return '<1 phút';
  const d = review(card, grade).interval;
  if (d < 30) return `${d} ngày`;
  if (d < 365) return `${Math.round(d / 30)} tháng`;
  return `${(d / 365).toFixed(1)} năm`;
}
