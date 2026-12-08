// Khoá tra file âm thanh làm sẵn: cùng một câu dù khác hoa/thường, dấu nháy, khoảng trắng vẫn ra một khoá.
// scripts/gen-audio.mjs dùng đúng quy tắc này (giữ hai bên giống nhau).
export function audioKey(text: string): string {
  return text
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Văn bản đem đi đọc: bỏ ký hiệu của cấu trúc ngữ pháp ("look forward to + V-ing", "not only … but also …").
 *  scripts/gen-audio.mjs dùng đúng quy tắc này. */
export function spokenText(text: string): string {
  return text
    .replace(/\s*\+\s*/g, ' ')
    .replace(/\s*…\s*/g, ' ')
    .replace(/\bV3\b/g, 'past participle')
    .replace(/\bS \+? ?V\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
