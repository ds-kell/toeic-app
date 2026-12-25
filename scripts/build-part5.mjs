// Dựng và kiểm tra câu Part 5 tự soạn: scripts/part5/{confusables,practice}.txt → src/data/part5-extra.json
//   node scripts/build-part5.mjs           dựng lại
//   node scripts/build-part5.mjs --check   chỉ kiểm tra
// Đáp án đúng luôn viết đầu tiên trong file nguồn; script xáo thứ tự (cố định, chia đều A/B/C/D).
// Khoá câu sai lưu theo vị trí: thêm câu mới ở CUỐI mỗi chủ điểm, đừng chèn giữa hay xoá.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../src/data/part5-extra.json');
const CHECK = process.argv.includes('--check');
const BLANK = '-------';
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const errors = [];
const sha = (s) => createHash('sha1').update(s).digest('hex');
const lines = (f) => readFileSync(at(`./part5/${f}`), 'utf8').split('\n').map((l, i) => [l.trim(), `${f}:${i + 1}`]).filter(([l]) => l && !l.startsWith('//'));

const questions = { confusables: [] };
const pairs = [];

function parse(line, where) {
  const c = line.split('|').map((x) => x.trim()).slice(1);
  if (c.length !== 7 || c.some((x) => !x)) return errors.push(`${where}: cần đúng 7 ô, có ${c.length}`), null;
  const [q, correct, w1, w2, w3, explain, vi] = c;
  const opts = [correct, w1, w2, w3];
  if (q.split(BLANK).length !== 2) errors.push(`${where}: phải có đúng một chỗ trống`);
  if (new Set(opts.map((o) => o.toLowerCase())).size !== 4) errors.push(`${where}: đáp án trùng nhau`);
  if (VI.test([q, ...opts].join(' ').replace(/café/g, ''))) errors.push(`${where}: phần tiếng Anh có dấu tiếng Việt`);
  if (!VI.test(vi)) errors.push(`${where}: thiếu bản dịch tiếng Việt`);
  if (!/[.?]$/.test(q) || !/[.?]$/.test(vi)) errors.push(`${where}: câu hoặc bản dịch thiếu dấu kết`);
  if (/'/.test(q + opts.join(''))) errors.push(`${where}: dùng ’ thay cho '`);
  return { q, opts, explain, vi };
}

/** Mỗi nhóm 4 câu có đủ A/B/C/D, thứ tự suy từ mã băm nên không đổi giữa các lần dựng. */
function finish(list) {
  return list.map((x, i) => {
    const g = list[i - (i % 4)].q;
    const pos = [0, 1, 2, 3].sort((a, b) => (sha(`${g}#${a}`) < sha(`${g}#${b}`) ? -1 : 1))[i % 4];
    const rest = x.opts.slice(1).sort((a, b) => (sha(x.q + a) < sha(x.q + b) ? -1 : 1));
    return { q: x.q, options: [...rest.slice(0, pos), x.opts[0], ...rest.slice(pos)], answer: pos, explain: x.explain, vi: x.vi };
  });
}

let pair = null;
for (const [l, where] of lines('confusables.txt')) {
  if (l.startsWith('# ')) pairs.push((pair = { h: l.slice(2), points: [], ex: [], n: 0 }));
  else if (l.startsWith('- ')) pair.points.push(l.slice(2));
  else if (l.startsWith('ex |')) {
    const [, en, vi] = l.split('|').map((x) => x.trim());
    if (!en || !vi) errors.push(`${where}: ví dụ thiếu câu hoặc nghĩa`);
    pair.ex.push([en, vi]);
  } else if (l.startsWith('q |')) {
    const x = parse(l, where);
    if (x) questions.confusables.push(x);
    pair.n++;
  } else errors.push(`${where}: không hiểu dòng này`);
}
for (const p of pairs) {
  if (p.points.length < 2 || p.ex.length !== 2 || p.n !== 3) errors.push(`${p.h}: cần ≥ 2 gạch đầu dòng, 2 ví dụ, 3 câu`);
  delete p.n;
}

let topic = null;
for (const [l, where] of lines('practice.txt')) {
  if (l.startsWith('## ')) questions[(topic = l.slice(3))] = [];
  else if (l.startsWith('q |')) {
    const x = parse(l, where);
    if (x) questions[topic].push(x);
  } else errors.push(`${where}: không hiểu dòng này`);
}

const grammar = readFileSync(at('../src/data/grammar.ts'), 'utf8');
for (const t of Object.keys(questions)) if (!grammar.includes(`id: '${t}'`)) errors.push(`không có chủ điểm "${t}" trong grammar.ts`);

// Không trùng câu với nhau, không trùng 6 từ liên tiếp với đề hay câu đang có trong app
const words = (t) => t.toLowerCase().replace(/’/g, "'").replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const grams = (t) => { const w = words(t); return w.slice(5).map((_, i) => w.slice(i, i + 6).join(' ')); };
const used = new Set();
const walk = (x) => { if (typeof x === 'string') grams(x).forEach((g) => used.add(g)); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
for (const f of ['reading.json', 'exam-part5.json', 'exam-vocab.json', 'listening.json']) walk(JSON.parse(readFileSync(at(`../src/data/${f}`), 'utf8')));
const seen = new Set();
for (const [t, qs] of Object.entries(questions)) for (const x of qs) {
  const full = x.q.replace(BLANK, x.opts[0]);
  if (seen.has(full)) errors.push(`${t}: câu lặp lại "${full}"`);
  seen.add(full);
  for (const g of new Set([...grams(full), ...grams(x.q)])) if (used.has(g)) errors.push(`${t}: trùng 6 từ với nội dung có sẵn: "${g}"`);
}

const out = { pairs, questions: Object.fromEntries(Object.entries(questions).map(([t, qs]) => [t, finish(qs)])) };
const all = Object.values(out.questions).flat();
const longest = all.filter((x) => x.options.every((o, i) => i === x.answer || o.length < x.options[x.answer].length)).length;
for (const [t, qs] of Object.entries(out.questions)) console.log(`  ${t}: ${qs.length} câu`);
console.log(`${pairs.length} cặp từ · ${all.length} câu · đáp án A/B/C/D ${[0, 1, 2, 3].map((n) => all.filter((x) => x.answer === n).length).join('/')} · đáp án đúng dài nhất ${longest}`);

const text = JSON.stringify(out, null, 1) + '\n';
if (CHECK && !(existsSync(OUT) && readFileSync(OUT, 'utf8') === text)) errors.push('part5-extra.json chưa khớp file nguồn, chạy lại node scripts/build-part5.mjs');
if (errors.length) {
  console.error(errors.map((e) => `✖ ${e}`).join('\n'));
  process.exit(1);
}
if (!CHECK) writeFileSync(OUT, text);
console.log(CHECK ? '✔ dữ liệu hợp lệ' : '✔ đã ghi src/data/part5-extra.json');
