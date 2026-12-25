// Dựng và kiểm tra 10 đề Reading tự soạn: scripts/tests/oN-part5.txt, oN-reading.txt, vocab.txt
//   → src/data/exam-part5.json, src/data/reading.json, src/data/exam-vocab.json
//   node scripts/build-tests.mjs             dựng lại
//   node scripts/build-tests.mjs --check     chỉ kiểm tra
//   thêm --so-voi <thư-mục>                  so trùng 6 từ liên tiếp với các file .json/.txt trong thư mục đó (vd nội dung không được chép)
//
// Định dạng: #SOURCE nhãn đề · @101 chủ-điểm (Part 5) · @SET 131-134 thể-loại rồi P: từng đoạn ("P: ---" sang văn bản khác,
//   [131] là chỗ trống Part 6) · @131 rồi Q: câu hỏi · O: đáp án đúng | sai | sai | sai · E: giải thích · V: bản dịch.
// Đáp án đúng luôn viết ĐẦU TIÊN; script xáo cố định theo id, chia đều A/B/C/D.
// Phương án là số hoặc vị trí [1]–[4] thì giữ nguyên thứ tự, đáp án đúng ghi ở dòng "A:".
// Tiến độ lưu theo id câu (o1-101) và id bài (o1-131): sửa chữ thì được, đừng đánh số lại; câu mới dùng số đề mới.
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const CHECK = process.argv.includes('--check');
const CMP = process.argv.includes('--so-voi') ? process.argv[process.argv.indexOf('--so-voi') + 1] : null;
const SRC = at('./tests/');
const BLANK = '-------', L = 'ABCD', errors = [];
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const TOPICS = new Set([...readFileSync(at('../src/data/grammar.ts'), 'utf8').matchAll(/^    id: '([^']+)'/gm)].map((m) => m[1]));
const sha = (s) => createHash('sha1').update(s).digest('hex');
const fancy = (s) => s.replace(/(^|[\s(—])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');

const items = [], sets = [];
function parse(file) {
  const pre = file.split('-')[0];
  let source = '', set = null, q = null;
  for (const [i, raw] of readFileSync(join(SRC, file), 'utf8').split('\n').entries()) {
    const l = raw.trim(), where = `${file}:${i + 1}`;
    if (!l) continue;
    if (l.startsWith('#SOURCE ')) source = l.slice(8);
    else if (l.startsWith('@SET ')) {
      const [r, genre] = l.slice(5).split(' '), [from, to] = r.split('-').map(Number);
      set = { id: `${pre}-${from}`, pre, part: from <= 146 ? 6 : 7, source, from, to, genre, docs: [[]], questions: [] };
      sets.push(set); q = null;
    } else if (/^@\d+/.test(l)) {
      const [n, topicId] = l.slice(1).split(' ');
      q = { id: `${pre}-${n}`, num: +n, pre, topicId, set, source };
      items.push(q); set?.questions.push(q);
    } else if (l === 'P: ---') set.docs.push([]);
    else if (l.startsWith('P: ')) set.docs.at(-1).push(fancy(l.slice(3)));
    else if (/^[QOAEV]: /.test(l) && q) {
      if (q[l[0]]) errors.push(`${where}: lặp dòng ${l[0]}`);
      q[l[0]] = l[0] === 'O' ? l.slice(3).split('|').map((x) => fancy(x.trim())) : fancy(l.slice(3));
    } else errors.push(`${where}: không hiểu dòng này`);
  }
}
const tests = [...new Set(readdirSync(SRC).map((f) => /^(o\d+)-/.exec(f)?.[1]).filter(Boolean))].sort((a, b) => a.slice(1) - b.slice(1));
for (const t of tests) { parse(`${t}-part5.txt`); parse(`${t}-reading.txt`); }
sets.sort((a, b) => a.pre.slice(1) - b.pre.slice(1) || a.from - b.from);
items.sort((a, b) => a.pre.slice(1) - b.pre.slice(1) || a.num - b.num);

// ---- Trường dữ liệu ----
for (const x of items) {
  const w = x.id;
  if (x.O?.length !== 4 || x.O.some((o) => !o)) { errors.push(`${w}: cần 4 phương án`); continue; }
  if (new Set(x.O.map((o) => o.toLowerCase())).size !== 4) errors.push(`${w}: phương án trùng nhau`);
  if (!x.E || !x.V) errors.push(`${w}: thiếu giải thích hoặc bản dịch`);
  if (!VI.test(x.V ?? '') || !VI.test(x.E ?? '')) errors.push(`${w}: giải thích/bản dịch không phải tiếng Việt`);
  if (VI.test([x.Q ?? "", ...x.O].join(" ").replace(/caf\u00e9|r\u00e9sum\u00e9/g, ""))) errors.push(`${w}: phần tiếng Anh có dấu tiếng Việt`);
  if (x.A && !x.O.includes(x.A)) errors.push(`${w}: "A:" không khớp phương án nào`);
  if (!x.set) {
    if (x.Q?.split(BLANK).length !== 2) errors.push(`${w}: phải có đúng một chỗ trống`);
    if (!TOPICS.has(x.topicId)) errors.push(`${w}: chủ điểm lạ ${x.topicId}`);
  } else if (x.set.part === 6 ? !x.set.docs.flat().join(' ').includes(`[${x.num}]`) : !x.Q) errors.push(`${w}: thiếu chỗ trống hoặc câu hỏi`);
}
for (const s of sets) if (s.questions.length !== s.to - s.from + 1 || s.questions.some((q, i) => q.num !== s.from + i)) errors.push(`${s.id}: số câu không khớp`);
if (new Set(items.map((x) => x.id)).size !== items.length) errors.push('id trùng');

// ---- Xáo đáp án: mỗi 4 câu liền nhau đủ A/B/C/D (trừ câu có phương án là số) ----
let order = [];
for (const x of items) {
  if (!order.length) order = [0, 1, 2, 3].sort((a, b) => (sha(x.id + a) < sha(x.id + b) ? -1 : 1));
  if (x.A) { x.options = x.O; x.answer = x.O.indexOf(x.A); order = order.filter((p) => p !== x.answer); continue; }
  x.answer = order.shift();
  const rest = x.O.slice(1).sort((a, b) => (sha(x.id + a) < sha(x.id + b) ? -1 : 1));
  x.options = [...rest.slice(0, x.answer), x.O[0], ...rest.slice(x.answer)];
}
const run = items.reduce((r, x, i) => { const n = i && items[i - 1].answer === x.answer ? r.n + 1 : 1; return { n, max: Math.max(r.max, n) }; }, { n: 0, max: 0 }).max;
if (run > 3) errors.push(`có ${run} câu liền nhau cùng một chữ cái đáp án`);

// ---- Trùng với nội dung có sẵn ----
// Giờ giấc ("9:00 A.M.") tính là một từ
const words = (t) => t.replace(/\b\d{1,2}(:\d\d)?\s*[AP]\.M\.?/g, ' gio ').toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);
const grams = (t, n) => { const w = words(t); return w.slice(n - 1).map((_, i) => w.slice(i, i + n).join(' ')); };
const N = 6, NQ = 9; // câu hỏi Part 7 có khung cố định ("What is the purpose of…") nên ngưỡng cao hơn
const old = new Map(), oldQ = new Map();
const walk = (x, f) => { if (typeof x === 'string') { grams(x, N).forEach((g) => old.set(g, f)); grams(x, NQ).forEach((g) => oldQ.set(g, f)); } else if (x && typeof x === 'object') Object.values(x).forEach((v) => walk(v, f)); };
const mock = new Set();
const walkMock = (x) => { if (typeof x === 'string') grams(x, 9).forEach((g) => mock.add(g)); else if (x && typeof x === 'object') Object.values(x).forEach(walkMock); };
const json = (f) => JSON.parse(readFileSync(at(`../src/data/${f}`), 'utf8'));
walkMock(json('mock-tests.json')); // đề thi thử cũng tự soạn: chỉ bắt câu gần như giống hệt
for (const f of ['toeic600.json', 'extra-vocab.json', 'phrases.json', 'sentence-sets.json', 'part5-extra.json', 'listening.json']) walk(json(f), f);
walk(readFileSync(at('../src/data/grammar.ts'), 'utf8').split('\n'), 'grammar.ts');
if (CMP) for (const f of readdirSync(CMP, { recursive: true }).filter((f) => /\.(json|txt)$/.test(f))) {
  const t = readFileSync(join(CMP, f), 'utf8'), d = f.endsWith('.json') ? JSON.parse(t) : t.split('\n').flatMap((l) => l.split('|'));
  walk(d, f);
  if (Array.isArray(d)) for (const q of d) if (q?.q && q.options) walk(q.q.replace(BLANK, q.options[q.answer]), f);
}
const mine = [];
for (const x of items) if (!x.set) mine.push([x.id, x.Q.replace(BLANK, x.O[0]), N], [x.id, x.Q, N]); else { x.options.forEach((o) => mine.push([x.id, o, N])); if (x.Q) mine.push([x.id, x.Q, NQ]); }
for (const s of sets) for (const p of s.docs.flat()) mine.push([s.id, p, N]);
for (const [id, t, n] of mine) { for (const g of new Set(grams(t, n))) { const hit = (n === N ? old : oldQ).get(g); if (hit) errors.push(`${id}: trùng ${n} từ với ${hit}: "${g}"`); } }
for (const [id, t] of mine) for (const g of new Set(grams(t, 9))) if (mock.has(g)) errors.push(`${id}: trùng 9 từ với đề thi thử: "${g}"`);
// Trùng trong chính bộ mới (khác câu / khác bài)
const own = new Map();
for (const [id, t, n] of mine) {
  const box = sets.find((s) => s.id === id || s.questions.some((q) => q.id === id))?.id ?? id;
  for (const g of new Set(grams(t, n === N ? N : 12))) { const o = own.get(g); if (o && o !== box) errors.push(`${id}: trùng "${g}" với ${o}`); else own.set(g, box); }
}
// Cấu trúc từng đề
const LAYOUT = [[131, 4], [135, 4], [139, 4], [143, 4], [147, 2], [149, 2], [151, 2], [153, 2], [155, 3], [158, 3], [161, 3], [164, 4], [168, 4], [172, 4], [176, 5], [181, 5], [186, 5], [191, 5], [196, 5]].map((x) => x.join(':')).join(' ');
const TARGET = { 'vocab-in-context': 10, 'word-form': 7, conjunctions: 3, prepositions: 3, pronouns: 2 };
for (const t of tests) {
  const p5 = items.filter((x) => x.pre === t && !x.set);
  if (p5.map((x) => x.num).join() !== Array.from({ length: 30 }, (_, i) => 101 + i).join()) errors.push(`${t}: Part 5 chưa đủ câu 101–130`);
  for (const [k, v] of Object.entries(TARGET)) { const n = p5.filter((x) => x.topicId === k).length; if (n !== v) errors.push(`${t}: ${k} có ${n} câu, cần ${v}`); }
  const got = sets.filter((s) => s.pre === t).map((s) => `${s.from}:${s.questions.length}`).join(' ');
  if (got !== LAYOUT) errors.push(`${t}: khung bài đọc lệch: ${got}`);
  for (const s of sets.filter((s) => s.pre === t && s.part === 7)) { const want = s.from >= 186 ? 3 : s.from >= 176 ? 2 : 1; if (s.docs.length !== want) errors.push(`${s.id}: có ${s.docs.length} văn bản, cần ${want}`); }
}

// ---- Từ vựng ----
const TOPIC = {
  n: { id: 'exam-n', en: 'Common test words · Nouns', vi: 'Từ thường gặp · Danh từ' },
  v: { id: 'exam-v', en: 'Common test words · Verbs', vi: 'Từ thường gặp · Động từ' },
  adj: { id: 'exam-adj', en: 'Common test words · Adjectives', vi: 'Từ thường gặp · Tính từ' },
  adv: { id: 'exam-adv', en: 'Common test words · Adverbs', vi: 'Từ thường gặp · Trạng từ' },
};
const base = new Set(json('toeic600.json').words.map((w) => w.word.toLowerCase()));
const vocab = [];
for (const [i, raw] of readFileSync(join(SRC, 'vocab.txt'), 'utf8').split('\n').entries()) {
  if (!raw.trim() || raw.startsWith('#')) continue;
  const c = raw.split('|').map((x) => x.trim()), [word, pos, ipa, vi, ex, exVi] = c, w = `vocab.txt:${i + 1}`;
  if (c.length !== 6 || c.some((x) => !x) || !TOPIC[pos]) { errors.push(`${w}: cần đúng 6 ô, từ loại n/v/adj/adv`); continue; }
  if (base.has(word.toLowerCase())) errors.push(`${w}: "${word}" đã có trong toeic600.json`);
  if (VI.test(ex.replace(/café/g, '')) || !VI.test(exVi)) errors.push(`${w}: câu ví dụ hoặc bản dịch sai ngôn ngữ`);
  for (const g of new Set(grams(ex, N))) if (old.has(g) || own.has(g)) errors.push(`${w}: trùng 6 từ với ${old.get(g) ?? own.get(g)}: "${g}"`);
  vocab.push({ id: `${TOPIC[pos].id}:${word}`, word, pos, ipa, vi, ex, exVi, topic: TOPIC[pos].id });
}
if (new Set(vocab.map((w) => w.id)).size !== vocab.length) errors.push('vocab.txt: từ trùng nhau');

// ---- Thống kê ----
const count = (a) => Object.entries(a.reduce((o, k) => ({ ...o, [k]: (o[k] ?? 0) + 1 }), {})).map((e) => e.join(' ')).join(' · ');
const kind = (q) => /closest in meaning/.test(q) ? 'từ vựng' : /which position/.test(q) ? 'chèn câu' : /mean when/.test(q) ? 'ý định' : /\bNOT\b/.test(q) ? 'NOT' : /purpose|mainly|^Why (was|did) .*(writ|sent|post)|^Why was the/i.test(q) ? 'ý chính' : /most likely|suggested|implied/.test(q) ? 'suy luận' : /indicate|stated|mentioned|true about/.test(q) ? 'được nêu' : 'chi tiết';
for (const t of tests) {
  const it = items.filter((x) => x.pre === t), ss = sets.filter((s) => s.pre === t), wc = (s) => s.docs.flat().join(' ').split(/\s+/).length;
  const long = it.filter((x) => x.options?.every((o, i) => i === x.answer || o.length < x.options[x.answer].length)).length;
  console.log(`${t}: ${it.length} câu · A/B/C/D ${[0, 1, 2, 3].map((n) => it.filter((x) => x.answer === n).length).join('/')} · đáp án dài nhất ${long}\n  P5: ${count(it.filter((x) => !x.set).map((x) => x.topicId))}\n  P7: ${count(it.filter((x) => x.set?.part === 7).map((x) => kind(x.Q)))}\n  số từ: ${ss.map(wc).join(' ')}\n  loại: ${ss.map((s) => s.genre).join(' ')}`);
}
console.log(`${vocab.length} từ vựng`);

// ---- Ghi ra ----
const out = {
  'exam-part5.json': JSON.stringify(items.filter((x) => !x.set).map((x) => ({ id: x.id, topicId: x.topicId, q: x.Q, options: x.options, answer: x.answer, explain: x.E, vi: x.V, source: `${x.source} · câu ${x.num}` })), null, 1) + '\n',
  'reading.json': JSON.stringify({ sets: sets.map((s) => ({ id: s.id, part: s.part, source: s.source, from: s.from, to: s.to, docs: s.docs, questions: s.questions.map((x) => ({ num: x.num, ...(x.Q ? { q: x.Q } : {}), options: x.options, answer: x.answer, explain: x.E, vi: x.V })) })) }, null, 1) + '\n',
  'exam-vocab.json': JSON.stringify({ topics: Object.values(TOPIC), words: vocab }, null, 1) + '\n',
};
if (CHECK) for (const [f, t] of Object.entries(out)) if (!existsSync(at(`../src/data/${f}`)) || readFileSync(at(`../src/data/${f}`), 'utf8') !== t) errors.push(`${f} chưa khớp file nguồn, chạy lại node scripts/build-tests.mjs`);
if (errors.length) { console.error(errors.map((e) => '✖ ' + e).join('\n')); process.exit(1); }
if (!CHECK) for (const [f, t] of Object.entries(out)) writeFileSync(at(`../src/data/${f}`), t);
console.log(CHECK ? '✔ dữ liệu hợp lệ' : `✔ đã ghi ${Object.keys(out).join(', ')}`);
