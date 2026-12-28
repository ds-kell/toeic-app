// scripts/word-topics.txt → src/data/word-topics.json: xếp mọi từ vựng vào lộ trình chặng → chủ đề.
//   node scripts/build-topics.mjs            dựng lại
//   node scripts/build-topics.mjs --check    chỉ kiểm tra
// Dừng với lỗi khi có từ chưa xếp, xếp hai lần, không tồn tại, hoặc chủ đề quá ngắn/dài.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../src/data/word-topics.json');
const CHECK = process.argv.includes('--check');
const errors = [];

const ids = new Map(); // từ → các id
for (const f of ['toeic600', 'exam-vocab', 'extra-vocab'])
  for (const w of JSON.parse(readFileSync(at(`../src/data/${f}.json`), 'utf8')).words) ids.set(w.word, [...(ids.get(w.word) ?? []), w.id]);

const sections = [];
const used = new Set();
const retired = [];
let tail = false;
for (const [i, raw] of readFileSync(at('./word-topics.txt'), 'utf8').split('\n').entries()) {
  const l = raw.trim();
  const where = `word-topics.txt:${i + 1}`;
  if (l.startsWith('## ')) {
    const [id, emoji, vi, en] = l.slice(3).split('|').map((x) => x.trim());
    if (!en) errors.push(`${where}: chủ đề cần đủ id | emoji | tên Việt | tên Anh`);
    sections.at(-1).topics.push({ id, emoji, vi, en, words: [] });
  } else if (l.startsWith('- ')) {
    // Dòng "- từ, từ": từ quá dễ, không xếp vào lộ trình
    for (const x of l.slice(2).split(',').map((s) => s.trim())) {
      const found = ids.get(x) ?? [];
      if (!found.length || found.some((id) => used.has(id))) errors.push(`${where}: "${x}" không có hoặc đã xếp chủ đề`);
      for (const id of found) {
        used.add(id);
        retired.push(id);
      }
    }
  } else if (l.startsWith('# Bỏ')) tail = true;
  else if (l.startsWith('# ') && i > 4 && !tail) sections.push({ vi: l.slice(2), topics: [] });
  else if (l && !l.startsWith('#')) {
    for (const x of l.split(',').map((s) => s.trim())) {
      const [word, prefix = ''] = x.split('@');
      const found = (ids.get(word) ?? []).filter((id) => id.startsWith(prefix));
      if (found.length !== 1) errors.push(`${where}: "${x}" khớp ${found.length} từ${found.length ? ` (${found.join(', ')}), thêm @đầu-id` : ''}`);
      else if (used.has(found[0])) errors.push(`${where}: "${x}" đã xếp ở chỗ khác`);
      else {
        used.add(found[0]);
        sections.at(-1).topics.at(-1).words.push(found[0]);
      }
    }
  }
}
for (const id of [...ids.values()].flat()) if (!used.has(id)) errors.push(`chưa xếp chủ đề: ${id}`);
const topics = sections.flatMap((s) => s.topics);
if (new Set(topics.map((t) => t.id)).size !== topics.length) errors.push('id chủ đề trùng nhau');
for (const t of topics) if (t.words.length < 12 || t.words.length > 28) errors.push(`${t.id}: có ${t.words.length} từ, nên từ 12 đến 28`);

const text = JSON.stringify({ sections, retired }, null, 1) + '\n';
if (CHECK && (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text)) errors.push('word-topics.json chưa khớp file nguồn, chạy lại node scripts/build-topics.mjs');
console.log(`${sections.length} chặng · ${topics.length} chủ đề · ${used.size - retired.length} từ (bỏ ${retired.length} từ quá dễ)`);
if (errors.length) {
  console.error(errors.map((e) => `✖ ${e}`).join('\n'));
  process.exit(1);
}
if (!CHECK) writeFileSync(OUT, text);
console.log(CHECK ? '✔ dữ liệu hợp lệ' : '✔ đã ghi src/data/word-topics.json');
