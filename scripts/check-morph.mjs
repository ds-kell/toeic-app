// Đối chiếu dạng từ tự sinh (src/lib/morph.ts) với từ điển offline: in ra những dạng không có trong từ điển.
import { DatabaseSync } from 'node:sqlite';
import { createRequire } from 'node:module';
import * as M from '../src/lib/morph.ts';
const require = createRequire(import.meta.url);
const db = new DatabaseSync(new URL('../assets/dict.db', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const has = db.prepare('select 1 from entries where word = ? collate nocase limit 1');
const exists = (w) => !!has.get(w);
const all = [...require('../src/data/toeic600.json').words, ...require('../src/data/exam-vocab.json').words, ...require('../src/data/extra-vocab.json').words];
const seen = new Set();
const out = { v: [], n: [], adj: [], adv: [] };
for (const w of all) {
  const k = w.word.trim().toLowerCase();
  if (seen.has(k)) continue;
  seen.add(k);
  for (const p of M.posKinds(k, w.pos)) {
    if (p === 'v') {
      const f = M.verbForms(k);
      if (!f) { out.v.push(`${k}: —`); continue; }
      const head = (s) => s.split(' / ')[0].split(' ')[0];
      const bad = [f.s, f.past, f.pp, f.ing].map(head).filter((x) => !exists(x));
      out.v.push(`${k}: ${f.s} | ${f.past} | ${f.pp} | ${f.ing}${f.irregular ? ' (BQT)' : ''}${bad.length ? '  ❌ ' + bad.join(',') : ''}`);
    } else if (p === 'n') {
      const pl = M.plural(k);
      const last = pl.split(' / ')[0].split(' ').pop();
      out.n.push(`${k} → ${pl}${pl && !exists(last) ? '  ❌' : ''}`);
    } else if (p === 'adj') {
      const adv = M.adverbOf(k);
      out.adj.push(`${k} → ${adv}${adv && !exists(adv) ? '  ❌' : ''}`);
    } else if (p === 'adv') {
      const adj = M.adjectiveOf(k);
      out.adv.push(`${k} ← ${adj}${adj && !exists(adj) ? '  ❌' : ''}`);
    }
  }
}
const only = process.argv.includes('--bad');
for (const [p, l] of Object.entries(out)) {
  const rows = only ? l.filter((x) => x.includes('❌')) : l;
  console.log(`## ${p} (${rows.length})\n` + rows.join('\n'));
}
