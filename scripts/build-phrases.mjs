// scripts/phrases.txt → src/data/phrases.json (cùng dạng với toeic600.json: { topics, words }).
//   node scripts/build-phrases.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const lines = readFileSync(`${ROOT}scripts/phrases.txt`, 'utf8').split('\n');
const topics = [];
const words = [];
const seen = new Set();
let topic = null;

lines.forEach((raw, i) => {
  const line = raw.trim();
  if (!line || (line.startsWith('#') && !line.startsWith('##'))) return;
  const cols = line.replace(/^##/, '').split('|').map((s) => s.trim());
  if (line.startsWith('##')) {
    const [id, en, vi, emoji] = cols;
    if (!id || !en || !vi || !emoji) throw new Error(`Dòng ${i + 1}: chủ đề thiếu cột`);
    topic = { id, en, vi, emoji };
    topics.push(topic);
    return;
  }
  if (!topic) throw new Error(`Dòng ${i + 1}: cụm từ nằm trước chủ đề`);
  const [emoji, word, vi, ex, exVi] = cols;
  if (cols.length !== 5 || !emoji || !word || !vi || !ex || !exVi) throw new Error(`Dòng ${i + 1}: cần đủ 5 cột`);
  const id = `${topic.id}:${word.toLowerCase()}`;
  if (seen.has(id)) throw new Error(`Dòng ${i + 1}: trùng "${word}"`);
  seen.add(id);
  words.push({ id, word, pos: 'phr', ipa: '', vi, ex, exVi, topic: topic.id, emoji });
});

writeFileSync(`${ROOT}src/data/phrases.json`, JSON.stringify({ topics, words }, null, 1) + '\n');
console.log(`✔ src/data/phrases.json: ${topics.length} chủ đề, ${words.length} cụm từ`);
