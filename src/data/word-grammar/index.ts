// Ngữ pháp của từ cho thẻ "Từ mới": dạng biến đổi (tự sinh ở lib/morph) + mẫu đi kèm, đồng nghĩa,
// trái nghĩa (soạn tay). Mục nào không có thì không hiện.
//   c: danh từ 'u' không đếm được · 'cu' tuỳ nghĩa · 'pl' luôn số nhiều (mặc định: đếm được)
//   g: mẫu đi kèm (+ to V / V-ing / giới từ…) · s: đồng nghĩa · a: trái nghĩa
import {
  adjectiveOf,
  adverbOf,
  comparison,
  isIrregularPlural,
  plural,
  posKinds,
  verbForms,
} from '@/lib/morph';
import { G_ADJ_ADV } from './adj-adv';
import { G_EXTRA } from './extra';
import { G_NOUNS } from './nouns';
import { G_VERBS } from './verbs';

export type WordGrammar = { c?: 'u' | 'cu' | 'pl'; g?: string; s?: string; a?: string };

// Từ có nhiều từ loại (lease, refund…) có thể nằm ở nhiều file → gộp lại
const ALL: Record<string, WordGrammar> = {};
for (const part of [G_VERBS, G_NOUNS, G_ADJ_ADV, G_EXTRA]) {
  for (const [k, v] of Object.entries(part)) {
    const prev = ALL[k];
    if (!prev) {
      ALL[k] = v;
      continue;
    }
    const join = (x?: string, y?: string) => [x, y].filter(Boolean).join('; ') || undefined;
    ALL[k] = { c: prev.c ?? v.c, g: join(prev.g, v.g), s: join(prev.s, v.s), a: join(prev.a, v.a) };
  }
}

/** Một dòng trong bảng dạng từ: nhãn + giá trị. */
export type FormRow = { label: string; value: string; note?: string };

export type GrammarInfo = {
  forms: FormRow[];
  pattern?: string;
  syn?: string;
  ant?: string;
};

export function grammarOf(word: string, pos?: string): GrammarInfo {
  const k = word.trim().toLowerCase();
  const data = ALL[k] ?? {};
  const kinds = posKinds(k, pos);
  const many = kinds.filter((x) => x !== 'phrase').length > 1;
  const tag = (label: string, kind: string) => (many ? `${label} (${kind})` : label);
  const forms: FormRow[] = [];

  for (const kind of kinds) {
    if (kind === 'v' && !k.startsWith('be ')) {
      const f = verbForms(k);
      if (!f) continue;
      const note = f.irregular ? 'bất quy tắc' : undefined;
      forms.push(
        { label: tag('Ngôi 3 số ít', 'động từ'), value: f.s },
        { label: 'Quá khứ (V2)', value: f.past, note },
        { label: 'Phân từ II (V3)', value: f.pp, note },
        { label: 'V-ing', value: f.ing },
      );
    } else if (kind === 'n') {
      const label = tag('Số nhiều', 'danh từ');
      if (data.c === 'u') forms.push({ label, value: '—', note: 'không đếm được: không có số nhiều, không dùng a/an' });
      else if (data.c === 'pl') forms.push({ label, value: k, note: 'luôn ở dạng số nhiều' });
      else {
        const p = plural(k);
        if (!p) continue;
        forms.push({
          label,
          value: p,
          note: data.c === 'cu' ? 'đếm được hoặc không tuỳ nghĩa' : isIrregularPlural(k) ? 'bất quy tắc' : undefined,
        });
      }
    } else if (kind === 'adj') {
      const adv = adverbOf(k);
      if (adv) forms.push({ label: tag('Trạng từ', 'từ tính từ'), value: adv });
      const cmp = comparison(k);
      if (cmp && GRADABLE.has(k)) forms.push({ label: 'So sánh hơn / nhất', value: `${cmp[0]} / ${cmp[1]}` });
    } else if (kind === 'adv') {
      const adj = adjectiveOf(k);
      if (adj) forms.push({ label: 'Tính từ gốc', value: adj });
    }
  }
  return { forms, pattern: data.g, syn: data.s, ant: data.a };
}

/** Tính từ so sánh được (bỏ các tính từ tuyệt đối như annual, joint, mandatory, optional…). */
const GRADABLE = new Set([
  'affordable', 'anxious', 'apprehensive', 'busy', 'compatible', 'comprehensive', 'confident',
  'conservative', 'convenient', 'convincing', 'cooperative', 'creative', 'crucial', 'distinctive',
  'diverse', 'durable', 'effective', 'efficient', 'evident', 'exceptional', 'familiar',
  'fashionable', 'favorable', 'hesitant', 'lengthy', 'lively', 'logical', 'loyal', 'noticeable',
  'perceptive', 'personable', 'pertinent', 'productive', 'profitable', 'realistic', 'reliable',
  'remote', 'rigorous', 'secure', 'serious', 'sharp', 'significant', 'smooth', 'specific',
  'strict', 'strong', 'sustainable', 'tedious', 'thorough', 'complicated', 'constructive',
  'satisfactory', 'considerable', 'advanced', 'aware', 'abundant', 'impartial', 'apparent',
  'acceptable', 'unfavorable', 'magnetic', 'overcrowded', 'outdated', 'time-consuming',
  'popular', 'recent', 'similar', 'appropriate', 'valuable', 'extensive', 'innovative', 'brief',
]);
