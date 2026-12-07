import { type SQLiteDatabase } from 'expo-sqlite';
import { TOPICS, WORDS } from '@/data/vocab';

// Đổi tên khi cập nhật assets/dict.db để máy chép lại bản mới
export const DICT_DB_NAME = 'dict-v1.db';

export type Entry = { id: number; word: string; ipa: string | null; preview?: string | null };
export type Sense = { pos: string | null; def: string; ex: string | null };

export const TOEIC_BY_WORD = new Map(WORDS.map((w) => [w.word.toLowerCase(), w]));
export const TOPIC_VI: Record<string, string> = Object.fromEntries(TOPICS.map((t) => [t.id, t.vi]));
export const POS_VI: Record<string, string> = {
  n: 'Danh từ',
  v: 'Động từ',
  adj: 'Tính từ',
  adv: 'Trạng từ',
  prep: 'Giới từ',
  conj: 'Liên từ',
  pron: 'Đại từ',
  idiom: 'Thành ngữ',
};

export const cleanDef = (d: string) => d.replace(/^[\s,;.]+/, '').trim();

export async function searchDict(db: SQLiteDatabase, term: string, mode: 'en' | 'vi'): Promise<Entry[]> {
  const q = term.trim();
  if (!q) return [];
  if (mode === 'en') {
    return db.getAllAsync<Entry>(
      `SELECT e.id, e.word, e.ipa, (SELECT def FROM senses WHERE entry_id = e.id LIMIT 1) AS preview
       FROM entries e WHERE e.word LIKE ? ORDER BY e.word = ? DESC, length(e.word), e.word LIMIT 50`,
      `${q}%`,
      q.toLowerCase(),
    );
  }
  return db.getAllAsync<Entry>(
    `SELECT e.id, e.word, e.ipa, s.def AS preview FROM senses s JOIN entries e ON e.id = s.entry_id
     WHERE s.def LIKE ? GROUP BY e.id ORDER BY length(e.word) LIMIT 50`,
    `%${q}%`,
  );
}

export async function getEntry(db: SQLiteDatabase, id: number) {
  const entry = await db.getFirstAsync<Entry>('SELECT id, word, ipa FROM entries WHERE id = ?', id);
  const senses = await db.getAllAsync<Sense>('SELECT pos, def, ex FROM senses WHERE entry_id = ?', id);
  return { entry, senses };
}

/** Các dạng gốc có thể của một từ trong câu: offices → office, delayed → delay, studies → study… */
export function baseForms(raw: string): string[] {
  const w = raw.toLowerCase().replace(/[’']s$/, '').replace(/[^a-z-]/g, '');
  if (!w) return [];
  const out = [w];
  const add = (x: string) => x.length > 1 && !out.includes(x) && out.push(x);
  if (w.endsWith('ies')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ied')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('es')) add(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss')) add(w.slice(0, -1));
  for (const suf of ['ed', 'ing']) {
    if (!w.endsWith(suf)) continue;
    const stem = w.slice(0, -suf.length);
    add(stem);
    add(stem + 'e');
    if (/([b-df-hj-np-tv-z])\1$/.test(stem)) add(stem.slice(0, -1)); // planned → plan
  }
  if (w.endsWith('ily')) add(w.slice(0, -3) + 'y');
  if (w.endsWith('ly')) add(w.slice(0, -2));
  return out;
}

export type Lookup = { entry: Entry; senses: Sense[] };

/** Tra một từ trong câu: thử từ nguyên dạng trước rồi đến các dạng gốc. */
export async function lookupInSentence(db: SQLiteDatabase, raw: string): Promise<Lookup | null> {
  for (const form of baseForms(raw)) {
    const entry = await db.getFirstAsync<Entry>('SELECT id, word, ipa FROM entries WHERE word = ? COLLATE NOCASE ORDER BY word = ? DESC LIMIT 1', form, form);
    if (!entry) continue;
    const senses = await db.getAllAsync<Sense>('SELECT pos, def, ex FROM senses WHERE entry_id = ? LIMIT 4', entry.id);
    if (senses.length) return { entry, senses };
  }
  return null;
}
