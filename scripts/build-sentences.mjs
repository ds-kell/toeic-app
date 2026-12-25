// scripts/sentences.txt   → src/data/sentence-sets.json  (bộ câu ôn tập)
// scripts/extra-vocab.txt → src/data/extra-vocab.json    (từ TOEIC bổ sung, cùng dạng với toeic600.json)
//   node scripts/build-sentences.mjs            sinh lại hai file + kiểm tra
//   node scripts/build-sentences.mjs --check    chỉ kiểm tra; báo lỗi nếu file JSON lệch với file nguồn
//   thêm --list để in những từ chưa có câu
// Dừng với lỗi khi: từ đánh dấu không có trong bộ học, từ/câu trùng, thiếu trường, câu có dưới 2 từ của bộ học,
// từ bổ sung không có trong từ điển, câu trùng 6 từ liên tiếp trở lên với đề thi hoặc ví dụ có sẵn.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { plural, posKinds, verbForms } from '../src/lib/morph.ts';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const text = (f) => readFileSync(`${ROOT}${f}`, 'utf8');
const data = (f) => JSON.parse(text(`src/data/${f}`));
const key = (s) => s.trim().toLowerCase();
const checkOnly = process.argv.includes('--check');
const errors = [];

// Các dòng có nội dung của một file nguồn, kèm số dòng để báo lỗi
const linesOf = (f) =>
  text(f)
    .split('\n')
    .map((raw, i) => ({ at: `${f}:${i + 1}`, line: raw.trim() }))
    .filter(({ line }) => line && (line.startsWith('##') || !line.startsWith('#')));

// ---------- Từ bổ sung ----------
// Dòng "## id | tên Anh | tên Việt" mở một chủ đề mới; các từ trước dòng ## đầu tiên thuộc chủ đề 'extra'.
// Id của từ luôn là extra:<từ>, chuyển chủ đề không làm mất tiến độ.
const extraTopics = [{ id: 'extra', en: 'Frequent test words', vi: 'Từ hay gặp trong đề' }];
const base = [...data('toeic600.json').words, ...data('exam-vocab.json').words];
const taken = new Set(base.map((w) => key(w.word)));
const db = new DatabaseSync(`${ROOT}assets/dict.db`, { readOnly: true });
const inDict = db.prepare('SELECT 1 FROM entries WHERE word = ? COLLATE NOCASE LIMIT 1');
const extra = linesOf('scripts/extra-vocab.txt').flatMap(({ at, line }) => {
  if (line.startsWith('##')) {
    const [id, en, vi] = line.slice(2).split('|').map((s) => s.trim());
    if (!id?.startsWith('extra-') || !en || !vi) errors.push(`${at}: chủ đề cần "extra-… | tên Anh | tên Việt"`);
    if (extraTopics.some((t) => t.id === id)) errors.push(`${at}: trùng chủ đề "${id}"`);
    extraTopics.push({ id, en, vi });
    return [];
  }
  const cols = line.split('|').map((s) => s.trim());
  const [word, pos, ipa, vi, def, ex, exVi] = cols;
  if (cols.length !== 7 || cols.some((x) => !x)) errors.push(`${at}: cần đủ 7 cột`);
  if (taken.has(key(word))) errors.push(`${at}: "${word}" đã có trong bộ học`);
  taken.add(key(word));
  if (!inDict.get(word)) errors.push(`${at}: "${word}" không có trong dict.db`);
  if (!/^\/.+\/$/.test(ipa ?? '')) errors.push(`${at}: phiên âm phải nằm giữa hai dấu /`);
  return { id: `extra:${key(word)}`, word, pos, ipa, vi, def, ex, exVi, topic: extraTopics.at(-1).id };
});
db.close();
const words = [...base, ...extra];

// ---------- Dạng trong câu → từ gốc ----------
function formsOf(w) {
  const k = key(w.word);
  const out = new Set([k]);
  const add = (s) => s && s.split(' / ').forEach((x) => out.add(x));
  const kinds = posKinds(k, w.pos);
  if (kinds.includes('v')) {
    const f = verbForms(k);
    if (f) [f.s, f.past, f.pp, f.ing].forEach(add);
  }
  if (kinds.includes('n')) add(plural(k));
  return out;
}
const byForm = new Map();
const byId = new Map(words.map((w) => [w.id, w]));
for (const w of words) for (const f of formsOf(w)) byForm.set(f, [...(byForm.get(f) ?? []), w]);

// Chuỗi 6 từ liên tiếp trong đề thi + ví dụ có sẵn, để phát hiện câu chép lại
const tokens = (s) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const grams = (s) => {
  const t = tokens(s);
  return t.slice(5).map((_, i) => t.slice(i, i + 6).join(' '));
};
const known = new Set();
const walk = (x) => {
  if (typeof x === 'string') grams(x).forEach((g) => known.add(g));
  else if (x && typeof x === 'object') Object.values(x).forEach(walk);
};
['reading.json', 'exam-part5.json', 'phrases.json'].forEach((f) => walk(data(f)));
base.forEach((w) => walk(w.ex ?? ''));
const checkCopied = (at, s) => {
  const g = grams(s).find((x) => known.has(x));
  if (g) errors.push(`${at}: trùng nội dung có sẵn "${g}"`);
};
extra.forEach((w) => checkCopied(w.id, w.ex));

// ---------- Bộ câu ----------
const sets = [];
const seenText = new Set();
const seenId = new Set();
const covered = new Set();
for (const { at, line } of linesOf('scripts/sentences.txt')) {
  if (line.startsWith('##')) {
    const [id, en, vi, emoji] = line.slice(2).split('|').map((s) => s.trim());
    if (!id || !en || !vi || !emoji) errors.push(`${at}: tên bộ thiếu cột`);
    if (sets.some((s) => s.id === id)) errors.push(`${at}: trùng bộ "${id}"`);
    sets.push({ id, en, vi, emoji, sentences: [] });
    continue;
  }
  const [raw, vi, notes = '', ...rest] = line.split('|').map((s) => s.trim());
  if (!sets.length || !raw || !vi || rest.length) {
    errors.push(`${at}: cần "câu | bản dịch | nghĩa (tuỳ chọn)" nằm trong một bộ`);
    continue;
  }
  const senses = new Map(notes ? notes.split(/;\s*(?=[a-z][a-z -]*=)/).map((n) => [key(n.slice(0, n.indexOf('='))), n.slice(n.indexOf('=') + 1).trim()]) : []);
  let en = '';
  let last = 0;
  const marks = [];
  for (const m of raw.matchAll(/\[([^\]>]+)(?:>([^\]]+))?\]/g)) {
    en += raw.slice(last, m.index);
    last = m.index + m[0].length;
    const [, shown, id] = m;
    const found = id ? [byId.get(id)].filter(Boolean) : (byForm.get(key(shown)) ?? []);
    if (found.length !== 1) errors.push(`${at}: "${shown}" khớp ${found.length} từ${found.length ? ` (${found.map((w) => w.id).join(', ')}), ghi rõ [${shown}>id]` : ''}`);
    else {
      const w = found[0];
      if (!formsOf(w).has(key(shown))) errors.push(`${at}: "${shown}" không phải dạng của "${w.word}"`);
      if (marks.some((x) => x.id === w.id)) errors.push(`${at}: đánh dấu "${w.word}" hai lần`);
      const sense = senses.get(key(w.word));
      senses.delete(key(w.word));
      marks.push({ id: w.id, at: en.length, len: shown.length, ...(sense ? { vi: sense } : {}) });
      covered.add(w.id);
    }
    en += shown;
  }
  en += raw.slice(last);
  if (/[[\]]/.test(en)) errors.push(`${at}: dấu ngoặc vuông chưa đóng`);
  if (senses.size) errors.push(`${at}: cột nghĩa có từ không được đánh dấu: ${[...senses.keys()].join(', ')}`);
  if (marks.length < 2) errors.push(`${at}: cần ít nhất 2 từ của bộ học`);
  if (seenText.has(key(en))) errors.push(`${at}: trùng câu`);
  seenText.add(key(en));
  checkCopied(at, en);
  // Id theo nội dung câu: đổi thứ tự hay thêm câu không làm lệch tiến độ đã lưu
  const id = `${sets.at(-1).id}:${createHash('sha1').update(key(en)).digest('hex').slice(0, 8)}`;
  if (seenId.has(id)) errors.push(`${at}: trùng id`);
  seenId.add(id);
  sets.at(-1).sentences.push({ id, en, vi, words: marks });
}
for (const s of sets) if (s.sentences.length < 4) errors.push(`${s.id}: cần ít nhất 4 câu`);

// ---------- Ghi / so file ----------
const outputs = {
  'extra-vocab.json': JSON.stringify({ topics: extraTopics, words: extra }, null, 1) + '\n',
  'sentence-sets.json': JSON.stringify({ sets }, null, 1) + '\n',
};
for (const [f, content] of Object.entries(outputs)) {
  if (!checkOnly) {
    if (!errors.length) writeFileSync(`${ROOT}src/data/${f}`, content);
  } else if (text(`src/data/${f}`) !== content) errors.push(`src/data/${f} lệch với file nguồn, chạy lại script không có --check`);
}

const missing = words.filter((w) => !covered.has(w.id));
const count = sets.reduce((n, s) => n + s.sentences.length, 0);
console.log(`${sets.length} bộ · ${count} câu · phủ ${base.filter((w) => covered.has(w.id)).length}/${base.length} từ có sẵn và ${extra.filter((w) => covered.has(w.id)).length}/${extra.length} từ bổ sung`);
if (process.argv.includes('--list')) console.log(`Chưa có câu (${missing.length}): ${missing.map((w) => w.id).join(', ')}`);
if (errors.length) {
  console.error(`✘ ${errors.length} lỗi\n` + errors.join('\n'));
  process.exit(1);
}
console.log(checkOnly ? '✔ dữ liệu hợp lệ' : '✔ đã ghi src/data/sentence-sets.json, src/data/extra-vocab.json');
