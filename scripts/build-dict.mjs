// Làm gọn dictionary_en_vi.db (github.com/skypediacode/english-vietnamese-dictionary, CC BY-SA 4.0)
// thành assets/dict.db cho app: entries(id, word, ipa) + senses(entry_id, pos, def, ex)
// Chạy: node scripts/build-dict.mjs <đường-dẫn-dictionary_en_vi.db>
import { DatabaseSync } from 'node:sqlite';
import { existsSync, rmSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) throw new Error('Thiếu đường dẫn dictionary_en_vi.db');
const out = fileURLToPath(new URL('../assets/dict.db', import.meta.url));
if (existsSync(out)) rmSync(out);

const POS = { N: 'n', V: 'v', A: 'adj', D: 'adv', E: 'prep', C: 'conj', P: 'pron', idiom: 'idiom', noun: 'n', adv: 'adv' };
const REGION_RANK = { US: 0, NAmE: 0, 'General-American': 0 };

const s = new DatabaseSync(src, { readOnly: true });
const d = new DatabaseSync(out);
d.exec(`
  PRAGMA journal_mode = DELETE;
  CREATE TABLE entries (id INTEGER PRIMARY KEY, word TEXT NOT NULL, ipa TEXT);
  CREATE TABLE senses (entry_id INTEGER NOT NULL, pos TEXT, def TEXT NOT NULL, ex TEXT);
`);

// Chọn 1 IPA mỗi từ: ưu tiên giọng Mỹ (TOEIC dùng nhiều giọng Mỹ), rồi không ghi vùng, rồi bất kỳ.
const ipa = new Map();
for (const r of s.prepare('SELECT word_id, ipa, region FROM pronunciations').iterate()) {
  const rank = REGION_RANK[r.region] ?? (r.region == null ? 1 : 2);
  const cur = ipa.get(r.word_id);
  if (!cur || rank < cur.rank) ipa.set(r.word_id, { rank, ipa: r.ipa });
}

const insE = d.prepare('INSERT INTO entries (id, word, ipa) VALUES (?, ?, ?)');
const insS = d.prepare('INSERT INTO senses (entry_id, pos, def, ex) VALUES (?, ?, ?, ?)');
d.exec('BEGIN');
let ne = 0, ns = 0;
for (const w of s.prepare("SELECT id, word FROM words WHERE word NOT GLOB '*[0-9]*'").iterate()) {
  insE.run(w.id, w.word, ipa.get(w.id)?.ipa ?? null);
  ne++;
}
for (const r of s
  .prepare(
    `SELECT wd.word_id, d.pos, d.definition, wd.example FROM word_definitions wd
     JOIN definitions d ON d.id = wd.definition_id ORDER BY wd.word_id, wd.id`,
  )
  .iterate()) {
  insS.run(r.word_id, POS[r.pos] ?? (r.pos ? r.pos.toLowerCase() : null), r.definition, r.example);
  ns++;
}
d.exec(`
  DELETE FROM entries WHERE id NOT IN (SELECT entry_id FROM senses);
  DELETE FROM senses WHERE entry_id NOT IN (SELECT id FROM entries);
  COMMIT;
  CREATE INDEX idx_entries_word ON entries(word COLLATE NOCASE);
  CREATE INDEX idx_senses_entry ON senses(entry_id);
  VACUUM;
`);
d.close();
console.log(`OK: ${ne} mục, ${ns} nghĩa → assets/dict.db (${(statSync(out).size / 1048576).toFixed(1)} MB)`);
