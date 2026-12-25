// Khoá câu Part 5 trong danh sách câu sai (state.wrong), dạng `<chủ điểm>#<phần sau>`:
//   #12       câu soạn trong grammar.ts (theo vị trí)
//   #x12      câu trong part5-extra.json (theo vị trí)
//   #o1-101   câu trong 10 đề tự soạn (theo id, không phụ thuộc thứ tự)
//
// Trước phiên bản dữ liệu 3, cả ba nguồn dùng chung một dãy số: câu soạn riêng → câu trích từ đề → part5-extra.
// Câu trích từ đề đã gỡ khỏi app nên khoá của chúng bị bỏ, hai nguồn còn lại được đổi sang khoá mới.

/** Số câu [soạn riêng, trích từ đề] của mỗi chủ điểm ở dữ liệu cũ. Số liệu lịch sử, đừng cập nhật khi thêm câu. */
const V2_COUNTS: Record<string, [own: number, removed: number]> = {
  'word-form': [12, 263],
  tenses: [11, 32],
  passive: [10, 26],
  prepositions: [11, 39],
  conjunctions: [11, 50],
  relative: [10, 9],
  pronouns: [10, 56],
  comparison: [10, 25],
  'verb-forms': [11, 36],
  agreement: [9, 12],
  quantifiers: [9, 10],
  'vocab-in-context': [10, 143],
  confusables: [0, 0],
  modals: [8, 3],
  'nouns-articles': [8, 6],
  conditionals: [8, 1],
  'noun-clauses': [8, 0],
  participles: [8, 18],
  subjunctive: [8, 0],
};

/** Đổi danh sách câu sai của dữ liệu cũ (version ≤ 2) sang khoá mới, bỏ câu không còn trong app. */
export function upgradeWrongKeys(wrong: string[]): string[] {
  return wrong.flatMap((key) => {
    const [topic, rest = ''] = key.split('#');
    if (!/^\d+$/.test(rest)) return [];
    const i = Number(rest);
    const [own, removed] = V2_COUNTS[topic] ?? [0, 0];
    if (i < own) return [key];
    return i < own + removed ? [] : [`${topic}#x${i - own - removed}`];
  });
}
