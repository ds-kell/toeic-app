// Tự sinh dạng biến đổi của từ (chia động từ, số nhiều, so sánh, trạng từ ↔ tính từ) theo quy tắc
// + bảng ngoại lệ. In toàn bộ kết quả để soát: node scripts/check-morph.mjs

export type PosKind = 'v' | 'n' | 'adj' | 'adv' | 'phrase';

/** Dữ liệu gốc ghi sai / ghi gộp từ loại → sửa ở đây. */
const POS_FIX: Record<string, PosKind[]> = {
  nervously: ['adv'],
  constantly: ['adv'],
  wisely: ['adv'],
  reject: ['v'],
  recruit: ['v', 'n'],
  lease: ['v', 'n'],
  refund: ['n', 'v'],
  mix: ['v', 'n'],
  'follow up': ['v'],
  'bring in': ['v'],
  'bring up': ['v'],
  'pick up': ['v'],
  'come up with': ['v'],
  'look forward to': ['v'],
  escort: ['n', 'v'],
  fashion: ['n'],
  'due to': ['phrase'],
  'on track': ['phrase'],
  'go ahead': ['phrase'],
  'subject to': ['phrase'],
  'open to': ['phrase'],
  'out of': ['phrase'],
  'on hand': ['phrase'],
};

export function posKinds(word: string, pos?: string): PosKind[] {
  const k = word.trim().toLowerCase();
  if (POS_FIX[k]) return POS_FIX[k];
  const out: PosKind[] = [];
  for (const p of (pos ?? '').toLowerCase().split(/[,\s]+/)) {
    if (p === 'v' || p.startsWith('phr.v') || p === 'phr.v') out.push('v');
    else if (p === 'n' || p === 'n.ph') out.push('n');
    else if (p === 'adj') out.push('adj');
    else if (p === 'adv') out.push('adv');
  }
  return out.length ? [...new Set(out)] : ['phrase'];
}

// ---------------------------------------------------------------- Động từ

/** Bất quy tắc: [quá khứ, phân từ II] */
const IRREGULAR: Record<string, [string, string]> = {
  be: ['was / were', 'been'],
  bear: ['bore', 'borne'],
  bring: ['brought', 'brought'],
  build: ['built', 'built'],
  catch: ['caught', 'caught'],
  choose: ['chose', 'chosen'],
  come: ['came', 'come'],
  deal: ['dealt', 'dealt'],
  draw: ['drew', 'drawn'],
  fall: ['fell', 'fallen'],
  forecast: ['forecast', 'forecast'],
  forget: ['forgot', 'forgotten'],
  get: ['got', 'got / gotten'],
  give: ['gave', 'given'],
  hold: ['held', 'held'],
  keep: ['kept', 'kept'],
  offset: ['offset', 'offset'],
  oversee: ['oversaw', 'overseen'],
  run: ['ran', 'run'],
  seek: ['sought', 'sought'],
  sell: ['sold', 'sold'],
  set: ['set', 'set'],
  shut: ['shut', 'shut'],
  spread: ['spread', 'spread'],
  take: ['took', 'taken'],
  throw: ['threw', 'thrown'],
  withhold: ['withheld', 'withheld'],
};

/** Động từ nhiều âm tiết nhấn âm cuối → gấp đôi phụ âm cuối (occurred, preferring…). */
const DOUBLE = new Set([
  'admit', 'commit', 'control', 'forget', 'incur', 'occur', 'offset', 'permit', 'prefer',
  'recur', 'refer', 'repel', 'submit', 'transfer', 'compel', 'deter', 'equip', 'omit',
]);

const VOWEL = /[aeiou]/;

function syllables(w: string) {
  return (w.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g) ?? []).length || 1;
}

function doubles(v: string) {
  if (DOUBLE.has(v)) return true;
  // 1 âm tiết, tận cùng phụ âm–nguyên âm–phụ âm (trừ w, x, y): ship → shipped, plan → planning
  return (
    syllables(v) === 1 &&
    /[^aeiou][aeiou][^aeiouwxy]$/.test(v) &&
    !/^[aeiou]/.test(v.slice(-3))
  );
}

function third(v: string) {
  if (v === 'be') return 'is';
  if (/(s|x|z|ch|sh|o)$/.test(v)) return v + 'es';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
  return v + 's';
}

function ing(v: string) {
  if (v === 'be') return 'being';
  if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
  if (/[^eoy]e$/.test(v)) return v.slice(0, -1) + 'ing';
  if (doubles(v)) return v + v.slice(-1) + 'ing';
  return v + 'ing';
}

function ed(v: string) {
  if (/e$/.test(v)) return v + 'd';
  if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ied';
  if (doubles(v)) return v + v.slice(-1) + 'ed';
  return v + 'ed';
}

export type VerbForms = { s: string; past: string; pp: string; ing: string; irregular: boolean };

/** Chia động từ; cụm động từ chia ở từ đầu (set up → sets up / set up / setting up). */
export function verbForms(word: string): VerbForms | null {
  const parts = word.trim().toLowerCase().split(/\s+/);
  const [v, ...rest] = parts;
  if (!/^[a-z]+$/.test(v) || !VOWEL.test(v)) return null;
  const tail = rest.length ? ' ' + rest.join(' ') : '';
  const irr = IRREGULAR[v];
  const f = (x: string) => x.split(' / ').map((y) => y + tail).join(' / ');
  return {
    s: f(third(v)),
    past: f(irr ? irr[0] : ed(v)),
    pp: f(irr ? irr[1] : ed(v)),
    ing: f(ing(v)),
    irregular: !!irr,
  };
}

// ---------------------------------------------------------------- Danh từ

const IRREGULAR_PLURAL: Record<string, string> = {
  analysis: 'analyses',
  basis: 'bases',
  criterion: 'criteria',
  medium: 'media / mediums',
  terms: '',
  media: '',
  headquarters: '',
};

export function plural(noun: string): string {
  const n = noun.trim().toLowerCase();
  if (IRREGULAR_PLURAL[n] !== undefined) return IRREGULAR_PLURAL[n];
  const m = n.match(/^(.*?)([a-z]+)$/); // cụm danh từ: thêm số nhiều ở từ cuối (down payments)
  if (!m) return '';
  const [, head, w] = m;
  let p: string;
  if (/(s|x|z|ch|sh)$/.test(w)) p = w + 'es';
  else if (/[^aeiou]y$/.test(w)) p = w.slice(0, -1) + 'ies';
  else p = w + 's';
  return head + p;
}

export const isIrregularPlural = (noun: string) => noun.trim().toLowerCase() in IRREGULAR_PLURAL;

// ---------------------------------------------------------------- Tính từ / trạng từ

/** Tính từ ngắn so sánh bằng -er / -est. */
const SHORT_ADJ: Record<string, [string, string]> = {
  brief: ['briefer', 'briefest'],
  busy: ['busier', 'busiest'],
  lengthy: ['lengthier', 'lengthiest'],
  lively: ['livelier', 'liveliest'],
  sharp: ['sharper', 'sharpest'],
  smooth: ['smoother', 'smoothest'],
  strict: ['stricter', 'strictest'],
  strong: ['stronger', 'strongest'],
};

export function comparison(adj: string): [string, string] | null {
  const a = adj.trim().toLowerCase();
  if (SHORT_ADJ[a]) return SHORT_ADJ[a];
  if (/\s/.test(a)) return null;
  return [`more ${a}`, `the most ${a}`];
}

/** Trạng từ không theo quy tắc / tính từ không có trạng từ thông dụng. */
const ADV_OF: Record<string, string | null> = {
  everyday: null,
  fashion: null,
  joint: 'jointly',
  'long-term': null,
  'time-consuming': null,
  'in-depth': null,
  overcrowded: null,
  outdated: null,
  culinary: null,
  deluxe: null,
  prerequisite: null,
  vested: null,
  minor: null,
  former: 'formerly',
  lively: null,
  lengthy: 'lengthily',
  public: 'publicly',
  magnetic: null,
  aware: null,
  advanced: null,
  conducive: null,
  diagnostic: null,
  preferred: null,
  engaged: null,
  qualified: null,
  relieved: null,
  restricted: null,
  coordinated: null,
  devoted: 'devotedly',
  unforeseen: null,
  adjacent: null,
  internal: 'internally',
  overall: 'overall',
  primary: 'primarily',
  integral: 'integrally',
  upcoming: null,
  complimentary: null,
  unique: 'uniquely',
  assistant: null,
  'full-time': null,
  retail: null,
  promotional: null,
  downtown: null,
  interior: null,
  exterior: null,
  nearby: null,
  numerous: null,
  ongoing: null,
  prior: null,
  various: null,
  valuable: null,
  executive: null,
};

export function adverbOf(adj: string): string | null {
  const a = adj.trim().toLowerCase();
  if (a in ADV_OF) return ADV_OF[a];
  if (/\s/.test(a)) return null;
  if (/ic$/.test(a)) return a + 'ally';
  if (/[^aeiou]le$/.test(a)) return a.slice(0, -1) + 'y';
  if (/[^aeiou]y$/.test(a)) return a.slice(0, -1) + 'ily';
  if (/ue$/.test(a)) return a.slice(0, -1) + 'ly';
  if (/ll$/.test(a)) return a + 'y';
  return a + 'ly';
}

/** Trạng từ → tính từ gốc. null: không đi ra từ tính từ (beforehand, elsewhere…). */
const ADJ_OF: Record<string, string | null> = {
  regardless: null,
  'as needed': null,
  beforehand: null,
  elsewhere: null,
  nervously: 'nervous',
  wisely: 'wise',
  shortly: 'short',
  roughly: 'rough',
  daringly: 'daring',
  expertly: 'expert',
  unseasonably: 'unseasonable',
  inconsiderately: 'inconsiderate',
};

export function adjectiveOf(adv: string): string | null {
  const a = adv.trim().toLowerCase();
  if (a in ADJ_OF) return ADJ_OF[a];
  if (!/ly$/.test(a)) return null;
  if (/ically$/.test(a)) return a.slice(0, -4); // systematically → systematic
  if (/ily$/.test(a)) return a.slice(0, -3) + 'y'; // hastily → hasty, primarily → primary
  if (/[^aeiou]ly$/.test(a) && /bly$/.test(a)) return a.slice(0, -1) + 'e'; // profitably → profitable
  return a.slice(0, -2);
}
