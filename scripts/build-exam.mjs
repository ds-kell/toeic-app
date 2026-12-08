// Gộp câu Part 5 từ đề thật (scripts/exam/*.txt) thành src/data/exam-part5.json,
// và danh sách từ trong scripts/exam/vocab.txt thành src/data/exam-vocab.json (IPA lấy từ assets/dict.db).
// Chạy: node scripts/build-exam.mjs
//
// Định dạng mỗi file:
//   #SOURCE ETS 2026 · Test 1        ← nhãn nguồn hiện trong app
//   #KEY BAAB…                       ← (tuỳ chọn) đáp án câu 101–130 theo thứ tự
//   @101 word-form                   ← số câu + id chủ điểm (xem src/data/grammar.ts)
//   A: B                             ← (tuỳ chọn) đáp án, ghi đè #KEY
//   Q: câu hỏi, chỗ trống là -------
//   O: a | b | c | d
//   E: giải thích
//   V: bản dịch cả câu
//
// File mới phải đứng CUỐI theo thứ tự tên (vd x300.txt): khoá câu sai `${chủ điểm}#${chỉ số}` phụ thuộc thứ tự gộp.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('./exam/', import.meta.url));
const out = fileURLToPath(new URL('../src/data/exam-part5.json', import.meta.url));
const vocabOut = fileURLToPath(new URL('../src/data/exam-vocab.json', import.meta.url));
const TOPICS = new Set(['word-form', 'tenses', 'passive', 'prepositions', 'conjunctions', 'relative', 'pronouns', 'comparison', 'verb-forms', 'agreement', 'quantifiers', 'vocab-in-context', 'modals', 'nouns-articles', 'conditionals', 'noun-clauses', 'participles', 'subjunctive']);
const LETTER = { A: 0, B: 1, C: 2, D: 3 };

const all = [];
const errors = [];
for (const file of readdirSync(dir).filter((f) => f.endsWith('.txt') && f !== 'vocab.txt').sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) {
  let source = file;
  let key = '';
  let cur = null;
  const flush = () => {
    if (!cur) return;
    const where = `${file} @${cur.num}`;
    const idx = cur.num >= 101 ? cur.num - 101 : cur.num - 1;
    const letter = cur.a ?? key[idx];
    if (!TOPICS.has(cur.topicId)) errors.push(`${where}: chủ điểm lạ "${cur.topicId}"`);
    if (!cur.q?.includes('-------')) errors.push(`${where}: câu hỏi thiếu chỗ trống -------`);
    if (cur.options?.length !== 4) errors.push(`${where}: cần đúng 4 đáp án`);
    if (!(letter in LETTER)) errors.push(`${where}: thiếu đáp án`);
    if (!cur.explain || !cur.vi) errors.push(`${where}: thiếu giải thích (E:) hoặc bản dịch (V:)`);
    all.push({
      q: cur.q,
      options: cur.options,
      answer: LETTER[letter],
      explain: cur.explain,
      vi: cur.vi,
      source: `${source} · câu ${cur.num}`,
      topicId: cur.topicId,
    });
    cur = null;
  };
  for (const raw of readFileSync(dir + file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('#SOURCE ')) source = line.slice(8).trim();
    else if (line.startsWith('#KEY ')) key = line.slice(5).trim();
    else if (line.startsWith('@')) {
      flush();
      const [num, topicId] = line.slice(1).split(/\s+/);
      cur = { num: Number(num), topicId };
    } else if (!cur) errors.push(`${file}: dòng ngoài câu hỏi: ${line}`);
    else if (line.startsWith('A: ')) cur.a = line.slice(3).trim();
    else if (line.startsWith('Q: ')) cur.q = line.slice(3).trim();
    else if (line.startsWith('O: ')) cur.options = line.slice(3).split('|').map((s) => s.trim());
    else if (line.startsWith('E: ')) cur.explain = line.slice(3).trim();
    else if (line.startsWith('V: ')) cur.vi = line.slice(3).trim();
    else errors.push(`${file} @${cur.num}: dòng không hiểu: ${line}`);
  }
  flush();
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
writeFileSync(out, JSON.stringify(all, null, 1) + '\n');
const by = {};
for (const q of all) by[q.topicId] = (by[q.topicId] ?? 0) + 1;
console.log(`OK: ${all.length} câu → src/data/exam-part5.json`, by);

// ---------- Từ vựng ----------
const POS_TOPIC = {
  n: { id: 'exam-n', en: 'Real tests 2026 · Nouns', vi: 'Đề thật 2026 · Danh từ' },
  v: { id: 'exam-v', en: 'Real tests 2026 · Verbs', vi: 'Đề thật 2026 · Động từ' },
  adj: { id: 'exam-adj', en: 'Real tests 2026 · Adjectives', vi: 'Đề thật 2026 · Tính từ' },
  adv: { id: 'exam-adv', en: 'Real tests 2026 · Adverbs', vi: 'Đề thật 2026 · Trạng từ' },
};
const base = JSON.parse(readFileSync(fileURLToPath(new URL('../src/data/toeic600.json', import.meta.url)), 'utf8'));
const known = new Set(base.words.map((w) => w.word.toLowerCase()));
const db = new DatabaseSync(fileURLToPath(new URL('../assets/dict.db', import.meta.url)), { readOnly: true });
const ipaOf = db.prepare('SELECT ipa FROM entries WHERE word = ? COLLATE NOCASE AND ipa IS NOT NULL ORDER BY word = ? DESC LIMIT 1');
const words = [];
const skipped = [];
for (const raw of readFileSync(dir + 'vocab.txt', 'utf8').split('\n')) {
  const line = raw.trim();
  if (!line || line.startsWith('#')) continue;
  const [form, word, pos, vi, ipaOverride] = line.split('|').map((x) => x.trim());
  const topic = POS_TOPIC[pos];
  if (!topic || !vi) throw new Error(`vocab.txt: dòng sai: ${line}`);
  if (known.has(word.toLowerCase())) {
    skipped.push(word);
    continue;
  }
  known.add(word.toLowerCase());
  const q = all.find((x) => x.options[x.answer].toLowerCase() === form.toLowerCase());
  if (!q) throw new Error(`vocab.txt: không có câu đề nào có đáp án "${form}"`);
  const ipa = ipaOverride || (ipaOf.get(word, word)?.ipa ?? '');
  words.push({
    id: `${topic.id}:${word}`,
    word,
    pos,
    ipa,
    vi,
    ex: q.q.replace('-------', q.options[q.answer]),
    exVi: q.vi,
    topic: topic.id,
  });
}
writeFileSync(vocabOut, JSON.stringify({ topics: Object.values(POS_TOPIC), words }, null, 1) + '\n');
console.log(`OK: ${words.length} từ → src/data/exam-vocab.json` + (skipped.length ? ` (bỏ qua vì đã có: ${skipped.join(', ')})` : ''));
const noIpa = words.filter((w) => !w.ipa).map((w) => w.word);
if (noIpa.length) console.log('Thiếu IPA:', noIpa.join(', '));
