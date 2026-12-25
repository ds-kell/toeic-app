// Dựng và kiểm tra đề thi thử tự soạn: scripts/mock/<đề>/part{1..7}.txt → src/data/mock-tests.json
//   node scripts/build-mock.mjs           dựng lại
//   node scripts/build-mock.mjs --check   chỉ kiểm tra
// Danh sách đề: scripts/mock/tests.json ("full": true thì phải đủ 200 câu đúng cấu trúc đề thật).
// Định dạng từng phần ghi ở đầu mỗi file. Đáp án đúng luôn viết trước; script xáo thứ tự (cố định, chia đều A/B/C/D).
// Sau khi sửa phần nghe, chạy scripts/gen-listening-audio.mjs để sinh lại giọng đọc.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../src/data/mock-tests.json');
const CHECK = process.argv.includes('--check');
const errors = [];
const sha = (s) => createHash('sha1').update(s).digest('hex');
const cells = (s) => s.split('|').map((x) => x.trim());
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const EN_OK = (s) => !VI.test(s.replace(/résumés?/gi, '').replace(/cafés?/gi, ''));
/** Số câu và số nhóm của đề thật */
const FULL = { 1: [6, 6], 2: [25, 25], 3: [39, 13], 4: [30, 10], 5: [30, 30], 6: [16, 4], 7: [54, 15] };
const CAST = {
  W: ['bf_emma', 'af_heart', 'bf_isabella', 'af_bella', 'af_sarah'],
  M: ['am_michael', 'bm_george', 'am_fenrir', 'bm_fable', 'am_puck'],
};
const topics = new Set([...readFileSync(at('../src/data/grammar.ts'), 'utf8').matchAll(/^ {4}id: '([\w-]+)'/gm)].map((m) => m[1]));
const listening = JSON.parse(readFileSync(at('../src/data/listening.json'), 'utf8'));
const kinds2 = new Set(listening.groups.map((g) => g.id));
const pictures = readdirSync(at('../assets/part1')).map((f) => f.replace(/\.webp$/, ''));

function answerPositions(keys, n) {
  const out = [];
  for (let i = 0; i < keys.length; i += n) {
    const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => (sha(`${keys[i]}#${a}`) < sha(`${keys[i]}#${b}`) ? -1 : 1));
    for (let k = 0; k < n && i + k < keys.length; k++) out.push(order[k]);
  }
  return out;
}

/** Đọc file thành danh sách nhóm; mỗi câu còn giữ `right` và `wrongs`, chưa xáo. */
function parse(test, part) {
  const file = `${test}/part${part}.txt`;
  const groups = [];
  let g = null;
  let q = null;
  let topic = null;
  const ask = (x) => { q = { wrongs: [], ...x }; g.questions.push(q); return q; };
  if (!existsSync(at(`./mock/${file}`))) return errors.push(`thiếu ${file}`), [];
  readFileSync(at(`./mock/${file}`), 'utf8').split('\n').forEach((raw, i) => {
    const line = raw.trim();
    const where = `${file}:${i + 1}`;
    if (!line || /^#(?!#)/.test(line)) return;
    const [, tag, rest] = line.match(/^(##|@|\+|-(?!-)|=|[A-Z]\d?[:=-]) (.+)$/) ?? [, '', line];
    if (tag === '##') return void (topic = rest);
    if (part === 2 || part === 5) {
      const f = cells(line);
      if (f.length !== 7 || f.some((x) => !x)) return void errors.push(`${where}: cần đủ 7 ô`);
      if (!(part === 2 ? kinds2 : topics).has(topic)) errors.push(`${where}: không có dạng/chủ điểm "${topic}"`);
      g = { where, id: `m-${test}-${part}-${sha(f[0]).slice(0, 8)}`, part, topic, questions: [] };
      groups.push(g);
      if (part === 2) ask({ where, q: f[0], vi: f[1], right: f[2], answerVi: f[3], wrongs: [f[4], f[5]], explain: f[6] });
      else {
        ask({ where, q: f[0], right: f[1], wrongs: f.slice(2, 5), explain: f[5], vi: f[6] });
        if (f[0].split('-------').length !== 2) errors.push(`${where}: phải có đúng một chỗ trống`);
      }
      return;
    }
    if (tag === '@') {
      const [id, x] = cells(rest);
      g = { where, id: `m-${test}-${part}-${id}`, part, questions: [] };
      groups.push(g);
      q = null;
      if (part === 1) {
        g.picture = x;
        ask({ where, wrongVi: [] });
        if (!pictures.includes(x)) errors.push(`${where}: chưa có tranh "${x}"`);
      } else if (part <= 4) Object.assign(g, { title: x, lines: [] });
      else g.docs = [[]];
      return;
    }
    if (!g) return void errors.push(`${where}: nằm ngoài nhóm`);
    if (/^[WM]2?:$/.test(tag) && g.lines) g.lines.push({ who: tag.slice(0, -1), en: rest });
    else if (tag === '=' && g.lines?.length) g.lines.at(-1).vi = rest;
    else if (tag === 'T:') { const [title, kind] = cells(rest); g.graphic = { title, kind, rows: [] }; }
    else if (tag === 'T=') g.graphic.head = cells(rest);
    else if (tag === 'T-') g.graphic.rows.push(cells(rest));
    else if (tag === 'K:') g.kind = rest;
    else if (tag === 'P:') { if (rest === '---') g.docs.push([]); else g.docs.at(-1).push(rest); }
    else if (tag === 'Q:') { const [en, vi] = cells(rest); ask({ where, q: en, vi }); }
    else if (tag === 'V:') ask({ where, vi: rest });
    else if (tag === '+') { if (part === 1) [q.right, q.answerVi] = cells(rest); else q.right = rest; }
    else if (tag === '-') { if (part === 1) { const [en, vi, why] = cells(rest); q.wrongs.push(en); q.wrongVi.push(`${vi} (${why})`); } else q.wrongs = cells(rest); }
    else if (tag === 'E:') q.explain = rest;
    else errors.push(`${where}: không hiểu dòng này`);
  });
  return groups;
}

const flat = (t) => t.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
function check(x) {
  const n = x.part === 2 ? 2 : 3;
  const source = [...(x.lines ?? []).map((l) => l.en), ...(x.graphic?.rows.flat() ?? []), ...(x.docs ?? []).flat()].join(' ');
  if (x.lines) {
    if (x.lines.some((l) => !l.vi)) errors.push(`${x.where}: thiếu bản dịch lời thoại`);
    if (x.questions.length !== 3) errors.push(`${x.where}: cần đúng 3 câu hỏi`);
    const people = new Set(x.lines.map((l) => l.who)).size;
    if (x.part === 3 ? people < 2 : people !== 1) errors.push(`${x.where}: sai số người nói`);
    if (x.part === 4 && !x.kind) errors.push(`${x.where}: thiếu K: loại bài nói`);
    const words = source.split(/\s+/).length;
    if (words < 60 || words > 150) errors.push(`${x.where}: ${words} từ, nên từ 60 đến 150`);
    if (!!x.graphic !== x.questions.some((y) => /^Look at the graphic\./.test(y.q))) errors.push(`${x.where}: bảng và câu "Look at the graphic" phải đi cùng nhau`);
    if (x.graphic && (!x.graphic.kind || new Set([...x.graphic.rows, x.graphic.head ?? x.graphic.rows[0]].map((r) => r.length)).size !== 1)) errors.push(`${x.where}: bảng lệch cột hoặc thiếu loại`);
  }
  x.questions.forEach((y, i) => {
    const opts = [y.right, ...y.wrongs];
    if (!y.right || y.wrongs.length !== n || !y.explain || (x.part !== 1 && !y.vi) || (x.part === 1 && !y.answerVi)) return void errors.push(`${y.where}: thiếu đáp án, giải thích hoặc bản dịch`);
    if (new Set(opts.map((o) => o.toLowerCase())).size !== n + 1) errors.push(`${y.where}: đáp án trùng nhau`);
    if (![y.q ?? '', ...opts].every(EN_OK)) errors.push(`${y.where}: phần tiếng Anh có dấu tiếng Việt`);
    if (x.part === 6 && !source.includes(`{${i + 1}}`)) errors.push(`${y.where}: đoạn văn thiếu chỗ trống {${i + 1}}`);
    // Câu trích trong câu hỏi và phần giải thích phải có thật trong bài
    if ([3, 4, 7].includes(x.part)) {
      const quotes = [...(/following sentence/.test(y.q) ? [] : y.q.matchAll(/"([^"]+)"/g)), ...y.explain.matchAll(/"([^"]+)"/g)];
      for (const m of quotes) if (!VI.test(m[1])) for (const bit of m[1].split('…')) if (!flat(`${source} ${y.q}`).includes(flat(bit))) errors.push(`${y.where}: trích "${bit.trim()}" không có trong bài`);
    }
  });
}

const tests = JSON.parse(readFileSync(at('./mock/tests.json'), 'utf8')).map((t) => {
  let num = 0;
  const groups = [];
  for (let part = 1; part <= 7; part++) {
    const list = parse(t.id, part);
    list.forEach(check);
    const qs = list.flatMap((x) => x.questions);
    const pos = answerPositions(qs.map((y) => `${y.where.split(':')[0]}${y.q ?? y.vi ?? ''}${y.right}`), part === 2 ? 3 : 4);
    let k = 0;
    if (t.full && (qs.length !== FULL[part][0] || list.length !== FULL[part][1])) errors.push(`${t.id} Part ${part}: ${qs.length} câu / ${list.length} nhóm, cần ${FULL[part].join(' / ')}`);
    list.forEach((x, n) => {
      const first = num + 1;
      const questions = x.questions.map((y) => {
        const p = pos[k++];
        const fixed = [y.right, ...y.wrongs].every((o) => /^\[\d\]$/.test(o ?? ''));
        const wrongs = y.wrongs.map((en, i) => ({ en, vi: y.wrongVi?.[i] })).sort((a, b) => (sha(a.en) < sha(b.en) ? -1 : 1));
        const all = [...wrongs.slice(0, p), { en: y.right, vi: y.answerVi }, ...wrongs.slice(p)];
        if (fixed) all.sort((a, b) => (a.en < b.en ? -1 : 1));
        return {
          num: ++num,
          ...(y.q ? { q: y.q } : {}),
          ...(y.vi ? { vi: y.vi } : {}),
          options: all.map((o) => o.en),
          ...(all.some((o) => o.vi) ? { optionsVi: all.map((o) => o.vi ?? '') } : {}),
          answer: all.findIndex((o) => o.en === y.right),
          explain: y.explain ?? '',
        };
      });
      const people = x.lines ? [...new Set(x.lines.map((l) => l.who))] : [];
      const voices =
        part === 1 ? [n % 2 ? CAST.M[(n >> 1) % 5] : CAST.W[(n >> 1) % 5]]
        : part === 2 ? (n % 2 ? [CAST.M[n % 5], CAST.W[(n + 2) % 5]] : [CAST.W[n % 5], CAST.M[(n + 2) % 5]])
        : x.lines ? Object.fromEntries(people.map((p) => [p, CAST[p[0]][(n + (p[0] === 'M' ? 1 : 0) + (p[1] ? 2 : 0)) % 5]]))
        : undefined;
      groups.push({
        id: x.id,
        part,
        ...(x.title ? { title: x.title } : {}),
        ...(x.topic ? { topic: x.topic } : {}),
        ...(x.kind ? { kind: x.kind } : {}),
        ...(x.picture ? { picture: x.picture } : {}),
        ...(voices ? { voices } : {}),
        ...(x.lines ? { lines: x.lines } : {}),
        ...(x.graphic ? { graphic: x.graphic } : {}),
        ...(x.docs ? { docs: x.docs.map((d) => d.map((s) => s.replace(/\{(\d)\}/g, (_, i) => `[${first + Number(i) - 1}]`))) } : {}),
        questions,
      });
    });
  }
  const reading = groups.filter((x) => x.part >= 5).reduce((s, x) => s + x.questions.length, 0);
  // 75 phút cho 100 câu đọc; đề rút gọn tính theo tỉ lệ, làm tròn phút
  return { id: t.id, title: t.title, full: t.full, readingMinutes: t.full ? 75 : Math.round(reading * 0.75), groups };
});
const directions = readFileSync(at('./mock/directions.txt'), 'utf8').split('\n').filter((l) => /^\d \|/.test(l)).map((l) => cells(l)).map(([part, text]) => ({ part: Number(part), text }));

// ---------- Kiểm tra chung ----------
const all = tests.flatMap((t) => t.groups);
all.forEach((x, i) => all.findIndex((y) => y.id === x.id) !== i && errors.push(`trùng id ${x.id}`));
// Không trùng 6 từ liên tiếp với phần luyện tập hay đề có sẵn trong app, cũng như giữa hai nhóm câu của các đề thi thử
const grams = (t) => { const w = t.replace(/’/g, "'").toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean); return w.slice(5).map((_, i) => w.slice(i, i + 6).join(' ')); };
const seen = new Map();
const walk = (x, f) => { if (typeof x === 'string') grams(x).forEach((g) => seen.set(g, f)); else if (x && typeof x === 'object') Object.values(x).forEach((v) => walk(v, f)); };
for (const f of ['reading.json', 'exam-part5.json', 'part5-extra.json', 'listening.json', 'sentence-sets.json']) walk(JSON.parse(readFileSync(at(`../src/data/${f}`), 'utf8')), f);
for (const x of all) {
  const texts = [...(x.lines ?? []).map((l) => l.en), ...(x.docs ?? []).flat(), ...x.questions.flatMap((q) => [...(x.part === 2 || x.part === 5 ? [q.q] : []), ...q.options])];
  const mine = new Set(texts.flatMap(grams));
  for (const g of mine) if (seen.has(g)) errors.push(`${x.id}: trùng 6 từ với ${seen.get(g)}: "${g}"`);
  mine.forEach((g) => seen.set(g, x.id));
}

for (const t of tests) {
  const qs = t.groups.flatMap((x) => x.questions.map((q) => ({ part: x.part, ...q })));
  console.log(`${t.title}: ${qs.length} câu, đọc ${t.readingMinutes} phút`);
  for (let p = 1; p <= 7; p++) {
    const list = qs.filter((q) => q.part === p);
    const longest = list.filter((q) => q.options.every((o, i) => i === q.answer || o.length < q.options[q.answer].length)).length;
    console.log(`  Part ${p}: ${list.length} câu · đáp án ${[0, 1, 2, 3].slice(0, p === 2 ? 3 : 4).map((i) => list.filter((q) => q.answer === i).length).join('/')} · đáp án đúng dài nhất ${longest}`);
  }
}
if (errors.length) {
  console.error(`✘ ${errors.length} lỗi:\n  ` + errors.join('\n  '));
  process.exit(1);
}
const json = JSON.stringify({ directions, tests }, null, 1) + '\n';
if (CHECK) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== json) { console.error('✘ src/data/mock-tests.json cũ hơn file nguồn, hãy chạy lại không có --check'); process.exit(1); }
  console.log('✔ dữ liệu hợp lệ');
} else {
  writeFileSync(OUT, json);
  console.log('✔ src/data/mock-tests.json');
}
