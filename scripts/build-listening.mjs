// Dựng và kiểm tra bài nghe tự soạn: scripts/listening/part{2,3,4}.txt → src/data/listening.json
//   node scripts/build-listening.mjs           dựng lại
//   node scripts/build-listening.mjs --check   chỉ kiểm tra
// Sau khi sửa lời thoại, chạy scripts/gen-listening-audio.mjs để sinh lại giọng đọc.
// Đáp án đúng luôn viết đầu tiên trong file nguồn; script xáo thứ tự (cố định, chia đều A/B/C/D).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const at = (p) => fileURLToPath(new URL(p, import.meta.url));
const OUT = at('../src/data/listening.json');
const CHECK = process.argv.includes('--check');
const errors = [];
const sha = (s) => createHash('sha1').update(s).digest('hex');
const cells = (s) => s.split('|').map((x) => x.trim());
const VI = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const EN_OK = (s) => !VI.test(s.replace(/résumés?/gi, '').replace(/café/gi, ''));

/** Vị trí đáp án: mỗi nhóm n câu liên tiếp có đủ n vị trí, thứ tự trong nhóm suy từ mã băm. */
function answerPositions(keys, n) {
  const out = [];
  for (let i = 0; i < keys.length; i += n) {
    const order = Array.from({ length: n }, (_, k) => k).sort((a, b) => (sha(`${keys[i]}#${a}`) < sha(`${keys[i]}#${b}`) ? -1 : 1));
    for (let k = 0; k < n && i + k < keys.length; k++) out.push(order[k]);
  }
  return out;
}
function place(correct, wrongs, pos) {
  const rest = [...wrongs].sort((a, b) => (sha(a) < sha(b) ? -1 : 1));
  return [...rest.slice(0, pos), correct, ...rest.slice(pos)];
}

// Giọng: xoay vòng để nghe quen cả Mỹ lẫn Anh, nam lẫn nữ
const CAST = {
  W: ['af_heart', 'bf_emma', 'af_bella', 'bf_isabella', 'af_sarah'],
  M: ['am_michael', 'bm_george', 'am_fenrir', 'bm_fable', 'am_puck'],
};

// ---------- Part 2 ----------
const groups = [];
const raw2 = [];
readFileSync(at('./listening/part2.txt'), 'utf8').split('\n').forEach((line, i) => {
  const where = `part2.txt:${i + 1}`;
  if (!line.trim() || /^#(?!#)/.test(line)) return;
  if (line.startsWith('## ')) {
    const [id, name] = cells(line.slice(3));
    groups.push({ id, name });
    return;
  }
  const f = cells(line);
  if (f.length !== 7 || f.some((x) => !x)) return void errors.push(`${where}: cần đủ 7 ô`);
  const [q, qVi, right, rightVi, w1, w2, explain] = f;
  if (![q, right, w1, w2].every(EN_OK)) errors.push(`${where}: ô tiếng Anh có dấu tiếng Việt`);
  if (new Set([right, w1, w2]).size < 3) errors.push(`${where}: đáp án trùng nhau`);
  raw2.push({ where, group: groups.at(-1).id, q, qVi, right, rightVi, wrongs: [w1, w2], explain });
});
const pos2 = answerPositions(raw2.map((x) => x.q), 3);
const part2 = raw2.map((x, i) => ({
  id: `p2-${sha(x.q).slice(0, 8)}`,
  group: x.group,
  q: x.q,
  vi: x.qVi,
  options: place(x.right, x.wrongs, pos2[i]),
  answer: pos2[i],
  answerVi: x.rightVi,
  explain: x.explain,
  // người hỏi và người trả lời khác giới, đổi vai xen kẽ
  voices: i % 2 ? [CAST.M[i % 5], CAST.W[(i + 2) % 5]] : [CAST.W[i % 5], CAST.M[(i + 2) % 5]],
}));

// ---------- Part 3, 4 ----------
function parseTalks(part) {
  const file = `part${part}.txt`;
  const sets = [];
  let s = null;
  let q = null;
  let lastLine = null;
  readFileSync(at(`./listening/${file}`), 'utf8').split('\n').forEach((line, i) => {
    const where = `${file}:${i + 1}`;
    if (!line.trim() || line.startsWith('#')) return;
    let m;
    if (line.startsWith('@ ')) {
      const [id, title] = cells(line.slice(2));
      if (!title) errors.push(`${where}: thiếu tên bài`);
      s = { where, id: `p${part}-${id}`, title, lines: [], questions: [] };
      sets.push(s);
      q = lastLine = null;
    } else if ((m = line.match(/^(W2?|M2?): (.+)$/))) {
      lastLine = { who: m[1], en: m[2].trim() };
      if (!EN_OK(lastLine.en)) errors.push(`${where}: lời thoại có dấu tiếng Việt`);
      s.lines.push(lastLine);
    } else if ((m = line.match(/^= (.+)$/))) {
      if (!lastLine || lastLine.vi) errors.push(`${where}: bản dịch không đi sau lời thoại`);
      else lastLine.vi = m[1].trim();
    } else if ((m = line.match(/^T: (.+)$/))) s.graphic = { title: m[1].trim(), rows: [] };
    else if ((m = line.match(/^T= (.+)$/))) s.graphic.head = cells(m[1]);
    else if ((m = line.match(/^T- (.+)$/))) s.graphic.rows.push(cells(m[1]));
    else if ((m = line.match(/^Q: (.+)$/))) {
      const [en, vi] = cells(m[1]);
      q = { where, q: en, vi };
      s.questions.push(q);
    } else if ((m = line.match(/^\+ (.+)$/))) q.right = m[1].trim();
    else if ((m = line.match(/^- (.+)$/))) q.wrongs = cells(m[1]);
    else if ((m = line.match(/^E: (.+)$/))) q.explain = m[1].trim();
    else errors.push(`${where}: không hiểu dòng này`);
  });

  const all = sets.flatMap((x) => x.questions);
  const pos = answerPositions(all.map((x) => x.where.split(':')[0] + x.q + x.right), 4);
  let k = 0;
  return sets.map((x, n) => {
    if (x.questions.length !== 3) errors.push(`${x.where}: cần đúng 3 câu hỏi`);
    if (x.lines.some((l) => !l.vi)) errors.push(`${x.where}: thiếu bản dịch`);
    const people = [...new Set(x.lines.map((l) => l.who))];
    if (part === 3 ? people.length < 2 : people.length !== 1) errors.push(`${x.where}: sai số người nói (${people})`);
    const words = x.lines.reduce((t, l) => t + l.en.split(/\s+/).length, 0);
    if (words < 55 || words > 135) errors.push(`${x.where}: ${words} từ, nên từ 55 đến 135`);
    if (x.graphic && new Set([...x.graphic.rows, x.graphic.head ?? x.graphic.rows[0]].map((r) => r.length)).size !== 1) errors.push(`${x.where}: bảng lệch số cột`);
    if (!!x.graphic !== x.questions.some((y) => /^Look at the graphic\./.test(y.q))) errors.push(`${x.where}: bảng và câu hỏi "Look at the graphic" phải đi cùng nhau`);
    // Câu trích trong câu hỏi và phần giải thích phải có thật trong lời thoại
    const script = [...x.lines.map((l) => l.en), ...(x.graphic?.rows.flat() ?? [])].join(' ').toLowerCase();
    const flat = (t) => t.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const y of x.questions) {
      if (!y.vi || !y.right || y.wrongs?.length !== 3 || !y.explain) { errors.push(`${y.where}: thiếu bản dịch, đáp án hoặc giải thích`); continue; }
      if (new Set([y.right, ...y.wrongs]).size < 4) errors.push(`${y.where}: đáp án trùng nhau`);
      for (const t of [y.q, y.explain]) for (const c of t.matchAll(/"([^"]+)"/g)) if (!VI.test(c[1])) for (const bit of c[1].split('…')) if (!flat(script).includes(flat(bit))) errors.push(`${y.where}: trích "${bit.trim()}" không có trong lời thoại`);
    }
    const voices = Object.fromEntries(people.map((p) => [p, CAST[p[0]][(n + (p[0] === 'M' ? 1 : 0) + (p[1] ? 2 : 0)) % 5]]));
    return {
      id: x.id,
      title: x.title,
      voices,
      lines: x.lines,
      ...(x.graphic ? { graphic: x.graphic } : {}),
      questions: x.questions.map((y) => {
        const p = pos[k++];
        return { q: y.q, vi: y.vi, options: place(y.right, y.wrongs ?? [], p), answer: p, explain: y.explain };
      }),
    };
  });
}
const part3 = parseTalks(3);
const part4 = parseTalks(4);

// ---------- Kiểm tra chung ----------
const ids = [...part2, ...part3, ...part4].map((x) => x.id);
ids.forEach((id, i) => ids.indexOf(id) !== i && errors.push(`trùng id ${id}`));

// Không trùng 6 từ liên tiếp với đề đang có trong app
const grams = (t) => { const w = t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean); return w.slice(5).map((_, i) => w.slice(i, i + 6).join(' ')); };
const exam = new Set();
const walk = (x) => { if (typeof x === 'string') grams(x).forEach((g) => exam.add(g)); else if (x && typeof x === 'object') Object.values(x).forEach(walk); };
for (const f of ['reading.json', 'exam-part5.json']) walk(JSON.parse(readFileSync(at(`../src/data/${f}`), 'utf8')));
const mine = [...part2.map((x) => [x.id, [x.q, ...x.options]]), ...[...part3, ...part4].map((x) => [x.id, [...x.lines.map((l) => l.en), ...x.questions.flatMap((y) => y.options)]])];
for (const [id, texts] of mine) for (const t of texts) for (const g of grams(t)) if (exam.has(g)) errors.push(`${id}: trùng 6 từ với đề có sẵn: "${g}"`);

const longest = (qs) => qs.filter((x) => x.options.every((o, i) => i === x.answer || o.length < x.options[x.answer].length)).length;
const spread = (qs, n) => Array.from({ length: n }, (_, i) => qs.filter((x) => x.answer === i).length).join('/');
const q3 = part3.flatMap((x) => x.questions);
const q4 = part4.flatMap((x) => x.questions);
console.log(`Part 2: ${part2.length} câu · đáp án ${spread(part2, 3)} · đáp án đúng dài nhất ${longest(part2)}`);
console.log(`Part 3: ${part3.length} bài, ${q3.length} câu · đáp án ${spread(q3, 4)} · đáp án đúng dài nhất ${longest(q3)}`);
console.log(`Part 4: ${part4.length} bài, ${q4.length} câu · đáp án ${spread(q4, 4)} · đáp án đúng dài nhất ${longest(q4)}`);

if (errors.length) {
  console.error(`✘ ${errors.length} lỗi:\n  ` + errors.join('\n  '));
  process.exit(1);
}
const json = JSON.stringify({ groups, part2, part3, part4 }, null, 1) + '\n';
if (CHECK) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== json) { console.error('✘ src/data/listening.json cũ hơn file nguồn, hãy chạy lại không có --check'); process.exit(1); }
  console.log('✔ dữ liệu hợp lệ');
} else {
  writeFileSync(OUT, json);
  console.log('✔ src/data/listening.json');
}
