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
