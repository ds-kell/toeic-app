// Gộp bài đọc Part 6/7 từ đề thật (scripts/reading/*.txt) thành src/data/reading.json.
// Chạy: node scripts/build-reading.mjs
//
// Định dạng mỗi file (một đề):
//   #SOURCE ETS 2026 · Test 1        ← nhãn nguồn hiện trong app
//   #KEY DCAB…                       ← (tuỳ chọn) đáp án các câu 131–200 theo thứ tự
//   @SET 131-134 [6|7]               ← một bài đọc; Part tự suy ra từ số câu (131–146 = Part 6), số thứ ba để ghi đè
//   P: đoạn văn                      ← mỗi dòng P là một đoạn; chỗ trống Part 6 viết [131];
//                                       vị trí chèn câu Part 7 viết [1] [2] [3] [4]
//   P: ---                           ← sang văn bản tiếp theo (bài nhiều văn bản)
//   @131                             ← câu hỏi
//   Q: câu hỏi (Part 7; Part 6 bỏ trống)
//   O: a | b | c | d
//   A: B                             ← (tuỳ chọn) đáp án, ghi đè #KEY
//   E: giải thích
//   V: bản dịch (câu chứa chỗ trống / câu hỏi + đáp án)
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('./reading/', import.meta.url));
const out = fileURLToPath(new URL('../src/data/reading.json', import.meta.url));
const LETTER = { A: 0, B: 1, C: 2, D: 3 };

const sets = [];
const errors = [];
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.txt'))
  .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));

for (const file of files) {
  const base = file.replace(/\.txt$/, '');
  let source = base;
  let key = '';
  let set = null;
  let q = null;

  const flushQ = () => {
    if (!q) return;
    const where = `${file} @${q.num}`;
    const letter = q.a ?? key[q.num - 131];
    if (q.options?.length !== 4) errors.push(`${where}: cần đúng 4 đáp án`);
    if (!(letter in LETTER)) errors.push(`${where}: thiếu đáp án`);
    if (!q.explain || !q.vi) errors.push(`${where}: thiếu giải thích (E:) hoặc bản dịch (V:)`);
    if (!set) errors.push(`${where}: câu hỏi nằm ngoài @SET`);
    else set.questions.push({ num: q.num, ...(q.q ? { q: q.q } : {}), options: q.options, answer: LETTER[letter], explain: q.explain, vi: q.vi });
    q = null;
  };
  const flushSet = () => {
    flushQ();
    if (!set) return;
    const where = `${file} @SET ${set.from}`;
    const text = set.docs.flat().join('\n');
    for (let n = set.from; n <= set.to; n++) {
      const qq = set.questions.find((x) => x.num === n);
      if (!qq) errors.push(`${where}: thiếu câu ${n}`);
      else if (!qq.q && !text.includes(`[${n}]`)) errors.push(`${where}: câu ${n} không có câu hỏi (Q:) cũng không có chỗ trống [${n}]`);
    }
    if (set.questions.length !== set.to - set.from + 1) errors.push(`${where}: số câu không khớp ${set.from}-${set.to}`);
    if (!text.trim()) errors.push(`${where}: chưa có đoạn văn (P:)`);
    sets.push(set);
    set = null;
  };

  for (const raw of readFileSync(dir + file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#SOURCE ')) source = line.slice(8).trim();
    else if (line.startsWith('#KEY ')) key = line.slice(5).trim();
    else if (line.startsWith('@SET ')) {
      flushSet();
      const [range, part] = line.slice(5).trim().split(/\s+/);
      const [from, to] = range.split('-').map(Number);
      set = { id: `${base}-${from}`, part: part ? Number(part) : from <= 146 ? 6 : 7, source, from, to: to ?? from, docs: [[]], questions: [] };
    } else if (/^@\d+$/.test(line)) {
      flushQ();
      q = { num: Number(line.slice(1)) };
    } else if (line.startsWith('P: ')) {
      if (!set || q) errors.push(`${file}: đoạn văn phải nằm ngay sau @SET: ${line.slice(0, 60)}`);
      else if (line === 'P: ---') set.docs.push([]);
      else set.docs[set.docs.length - 1].push(line.slice(3).trim());
    } else if (!q) errors.push(`${file}: dòng không hiểu: ${line.slice(0, 80)}`);
    else if (line.startsWith('Q: ')) q.q = line.slice(3).trim();
    else if (line.startsWith('O: ')) q.options = line.slice(3).split('|').map((s) => s.trim());
    else if (line.startsWith('A: ')) q.a = line.slice(3).trim();
    else if (line.startsWith('E: ')) q.explain = line.slice(3).trim();
    else if (line.startsWith('V: ')) q.vi = line.slice(3).trim();
    else errors.push(`${file} @${q.num}: dòng không hiểu: ${line.slice(0, 80)}`);
  }
  flushSet();
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
writeFileSync(out, JSON.stringify({ sets }) + '\n');
const count = (p) => sets.filter((s) => s.part === p);
const qs = (arr) => arr.reduce((n, s) => n + s.questions.length, 0);
console.log(`OK: Part 6 ${count(6).length} bài / ${qs(count(6))} câu, Part 7 ${count(7).length} bài / ${qs(count(7))} câu → src/data/reading.json`);
