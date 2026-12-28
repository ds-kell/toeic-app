import * as OLD from '../kit.mjs';

// Bộ vẽ cảnh: khung 256×256, viền đậm như Kiểu C nhưng có bối cảnh, ánh sáng và nhân vật tạo dáng tự do.
export const N = '#22315A', SK = '#FFD0A8', SK2 = '#C98A5E', SK3 = '#F4B98A';
let id = 0;
export const g = (x, y, s, b, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${Array.isArray(s) ? s.join(' ') : s})">${b}</g>`;
export const p = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
export const l = (d, c = N, w = 4, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
export const r = (x, y, w, h, f, rx = 4, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${o}/>`;
export const c = (x, y, R, f, o = '') => `<circle cx="${x}" cy="${y}" r="${R}" fill="${f}" ${o}/>`;
export const e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
export const no = 'stroke="none"';
export const tx = (x, y, s, t, f = N, o = '') => `<text x="${x}" y="${y}" font-family="Arial" font-weight="700" font-size="${s}" text-anchor="middle" fill="${f}" stroke="none" ${o}>${t}</text>`;
export const sh = (x, y, a, b = 6) => e(x, y, a, b, '#22315A', `${no} opacity=".22"`);
export const grad = (a, b, box = [0, 0, 256, 256], rx = 0) => { const i = `g${id++}`; return `<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient><rect x="${box[0]}" y="${box[1]}" width="${box[2]}" height="${box[3]}" rx="${rx}" fill="url(#${i})" stroke="none"/>`; };
export const glow = (x, y, R, col, op = 0.8) => { const i = `g${id++}`; return `<radialGradient id="${i}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${R}" fill="url(#${i})" stroke="none"/>`; };
export const clip = (shape, body) => { const i = `k${id++}`; return `<clipPath id="${i}">${shape}</clipPath><g clip-path="url(#${i})">${body}</g>`; };
export const tube = (d, col, w) => l(d, N, w + 7) + l(d, col, w);
export const cloud = (x, y, s, f = '#fff', o = no) => g(x, y, s, p('M-34 14 Q-46 14 -44 2 Q-42 -8 -30 -7 Q-26 -24 -8 -22 Q6 -32 18 -16 Q36 -18 38 -2 Q46 14 32 14 Z', f, o));
export const tree = (x, y, s, f = '#3DBB6C', lean = 0) => g(x, y, s, l('M0 0 V-34', N, 15) + l('M0 0 V-34', '#A8673A', 8) + p('M-32 -40 Q-42 -62 -22 -72 Q-14 -96 8 -88 Q32 -86 30 -64 Q42 -44 22 -34 Q0 -24 -32 -40 Z', f) + p('M-18 -52 Q-22 -66 -8 -72', 'none', `stroke="#fff" opacity=".45" stroke-width="5"`), lean);
export const win = (x, y, w, h, body) => r(x - 5, y - 5, w + 10, h + 10, '#fff', 6) + clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`, body) + l(`M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}`, '#fff', 5) + r(x, y, w, h, 'none', 3);
export const drop = (x, y, s, f = '#4FB3F6') => g(x, y, s, p('M0 -10 Q8 2 0 7 Q-8 2 0 -10 Z', f, 'stroke-width="2.4"'));

const HAIR = {
  short: (h) => p('M-22 -2 Q-28 -28 -4 -29 Q24 -32 23 -3 Q17 -9 14 -15 Q0 -9 -15 -14 Q-18 -8 -22 -2 Z', h),
  spike: (h) => p('M-22 -2 Q-27 -16 -20 -22 L-15 -31 L-8 -26 L0 -35 L6 -27 L16 -30 L17 -21 Q25 -14 22 -2 Q17 -8 13 -14 Q-2 -8 -15 -13 Q-19 -8 -22 -2 Z', h),
  long: (h) => p('M-22 0 Q-28 -30 0 -30 Q28 -30 22 0 Q18 -8 15 -13 Q0 -8 -13 -15 Q-18 -8 -22 0 Z', h),
  bun: (h) => c(0, -33, 9, h) + p('M-22 0 Q-28 -29 0 -29 Q28 -29 22 0 Q18 -9 10 -15 Q-4 -8 -16 -12 Q-20 -6 -22 0 Z', h),
  curly: (h) => p('M-23 0 Q-32 -8 -25 -15 Q-28 -27 -15 -27 Q-10 -37 1 -31 Q12 -37 17 -27 Q28 -25 25 -14 Q31 -6 23 0 Q19 -8 12 -13 Q0 -7 -12 -13 Q-19 -8 -23 0 Z', h),
  bald: () => '', cap: (h, k) => p('M-22 -6 Q-24 -30 0 -30 Q24 -30 22 -6 Z', k) + p('M4 -10 Q30 -14 36 -5 Q20 -2 4 -5 Z', k),
  hood: () => '', grey: () => p('M-22 -2 Q-30 -12 -22 -20 Q-14 -10 -17 -6 Z M22 -2 Q30 -12 22 -20 Q14 -10 17 -6 Z', '#DDE3EE'),
};
const BACK = { long: (h) => p('M-23 -8 Q-34 18 -29 34 Q-18 38 -13 20 H13 Q18 38 29 34 Q34 18 23 -8 Z', h), pony: (h) => p('M-16 -18 Q-44 -20 -40 14 Q-30 6 -20 2 Z', h) };
const EYE = {
  dot: (d) => [-8, 8].map((x) => e(x + d, 0, 2.9, 3.9, N, no) + c(x + d + 1, -1.4, 1.1, '#fff', no)).join(''),
  happy: (d) => l(`M${-12 + d} 1 q4 -6 8 0 M${4 + d} 1 q4 -6 8 0`, N, 3.2),
  shut: (d) => l(`M${-12 + d} -1 q4 5 8 0 M${4 + d} -1 q4 5 8 0`, N, 3.2),
  wide: (d) => [-8, 8].map((x) => c(x + d, -1, 6, '#fff', 'stroke-width="2.4"') + c(x + d, 0, 2.5, N, no)).join(''),
  down: (d) => [-8, 8].map((x) => c(x + d, -1, 6, '#fff', 'stroke-width="2.4"') + c(x + d + 1.5, 2.4, 2.5, N, no)).join(''),
  side: (d) => [-8, 8].map((x) => c(x + d, -1, 5.4, '#fff', 'stroke-width="2.4"') + c(x + d + 2.6, -1, 2.5, N, no)).join(''),
  squeeze: (d) => l(`M${-13 + d} -5 l7 4 l-7 4 M${13 + d} -5 l-7 4 l7 4`, N, 3),
  half: (d) => [-8, 8].map((x) => c(x + d, 0, 5, '#fff', 'stroke-width="2.2"') + c(x + d, 2, 2.4, N, no) + l(`M${x + d - 6} -1.500 h12`, N, 3)).join(''),
};
const MOUTH = {
  smile: (d) => l(`M${-6 + d} 9 q6 6 12 0`, N, 3), grin: (d) => p(`M${-8 + d} 7 H${8 + d} Q${7 + d} 17 ${d} 17 Q${-7 + d} 17 ${-8 + d} 7 Z`, '#B4233C', 'stroke-width="2.4"') + p(`M${-5 + d} 8.500 H${5 + d} V11 H${-5 + d} Z`, '#fff', no),
  sad: (d) => l(`M${-6 + d} 13 q6 -6 12 0`, N, 3), flat: (d) => l(`M${-5 + d} 11 H${6 + d}`, N, 3), o: (d) => e(d, 12, 4, 5, '#B4233C', 'stroke-width="2.4"'),
  shout: (d) => e(d, 11, 7, 7.5, '#B4233C', 'stroke-width="2.4"') + e(d, 15, 4, 2.5, '#FF8FA3', no), wave: (d) => l(`M${-8 + d} 11 q3 -4 5.300 0 t5.300 0 t5.300 0`, N, 2.8),
  tongue: (d) => l(`M${-6 + d} 9 q6 5 12 0`, N, 3) + p(`M${1 + d} 11 q1 8 5 6 q3 -2 1 -7 Z`, '#FF7A93', 'stroke-width="2"'), teeth: (d) => r(d - 8, 7, 16, 8, '#fff', 3, 'stroke-width="2.4"') + l(`M${d - 3} 7 v8 M${d + 3} 7 v8`, N, 1.6),
};
/** Đầu người. o: {hair, hc, eye, mouth, brow: 'up'|'mad'|'worry', d: lệch mặt, skin, rot, cap, glasses, extra} */
export function head(x, y, o = {}, s = 1) {
  const { hair = 'short', hc = '#4A2C20', eye = 'dot', mouth = 'smile', brow, d = 0, skin = SK, rot = 0, cap = '#EF4444', glasses, extra = '' } = o;
  const b = brow === 'mad' ? l(`M${-14 + d} -11 l9 4 M${14 + d} -11 l-9 4`, N, 3) : brow === 'worry' ? l(`M${-14 + d} -7 l8 -4 M${14 + d} -7 l-8 -4`, N, 3) : brow === 'up' ? l(`M${-13 + d} -11 q5 -4 9 0 M${4 + d} -11 q5 -4 9 0`, N, 2.8) : '';
  return g(x, y, s, (BACK[hair]?.(hc) ?? '') + (hair === 'hood' ? c(0, -2, 28, cap) : c(-22, 2, 5, skin) + c(22, 2, 5, skin)) + c(0, 0, 22, skin) + e(-13 + d, 8, 4.4, 3, '#FF8A80', `${no} opacity=".6"`) + e(13 + d, 8, 4.4, 3, '#FF8A80', `${no} opacity=".6"`) + (HAIR[hair] ?? HAIR.long)(hc, cap) + EYE[eye](d) + b + MOUTH[mouth](d) + (glasses ? `<g fill="none" stroke-width="2.8">${c(-8 + d, 0, 7.5, '#fff', 'fill-opacity=".3"')}${c(8 + d, 0, 7.5, '#fff', 'fill-opacity=".3"')}</g>` : '') + extra, rot);
}
const limb = (a, b, q, col, w) => { const m = [2 * b[0] - (a[0] + q[0]) / 2, 2 * b[1] - (a[1] + q[1]) / 2]; return tube(`M${a} Q${m} ${q}`, col, w); };
/** Nhân vật tạo dáng. hip, neck, [khuỷu, tay], [gối, chân]; sau (A,L) vẽ trước, trước (B,M) vẽ sau. */
export function man(o) {
  const { hip, neck, A, B, L, M, top = '#3B82F6', bot = '#33436E', shoe = '#EF4444', skin = SK, w = 1, face = {}, hd, sleeve = true, body = '', skirt, hold = '', back = '' } = o;
  const S = [neck[0], neck[1] + 7 * w];
  const arm = (a) => (a ? limb(S, a[0], a[1], sleeve ? top : skin, 9 * w) + c(a[1][0], a[1][1], 6.6 * w, skin) : '');
  const leg = (a, k) => (a ? limb([hip[0] + k * 5 * w, hip[1]], a[0], a[1], bot, 11 * w) + g(a[1][0], a[1][1], w * (a[3] ?? 1), p('M-7 -5 H6 Q18 -4 18 5 H-7 Z', shoe), a[2] ?? 0) : '');
  const H = hd ?? [neck[0] + (neck[0] - hip[0]) * 0.35, neck[1] - 22 * w];
  return arm(A) + back + leg(L, -1) + leg(M, 1) + l(`M${neck} L${hip}`, N, 31 * w) + l(`M${neck} L${hip}`, top, 24 * w) + (skirt ? p(skirt, bot) : '') + body + head(H[0], H[1], { skin, ...face }, w) + hold + arm(B);
}
/** Bán thân đứng sau bàn/cửa sổ: (x,y) là tâm đầu. */
export const bust = (x, y, top, face = {}, s = 1) => g(x, y, s, p('M-30 62 Q-32 26 0 25 Q32 26 30 62 Z', top) + p('M-9 25 Q0 34 9 25', face.skin ?? SK, 'stroke-width="3"')) + head(x, y, face, s);
export const room = (wall, wall2, floor, y = 186) => grad(wall, wall2) + r(-9, y, 280, 90, floor, 0) + l(`M-9 ${y + 5} H270`, '#fff', 5, 'opacity=".55"');
export const plant = (x, y, s, f = '#2FAE66') => g(x, y, s, p('M0 0 Q-26 -12 -24 -40 Q-4 -30 0 0 Z M0 0 Q26 -12 24 -40 Q4 -30 0 0 Z', f) + p('M0 0 Q-12 -30 0 -54 Q12 -30 0 0 Z', '#5CD08A') + p('M-17 0 H17 L12 26 H-12 Z', '#F97316'));
export const car = (x, y, s, f, ext = '') => g(x, y, s, p('M-58 0 V-18 Q-58 -26 -46 -28 L-34 -50 Q-31 -54 -24 -54 H16 Q22 -54 26 -50 L42 -28 Q58 -26 60 -14 V0 Z', f) + p('M-32 -29 L-22 -46 H-4 V-29 Z M4 -29 V-46 H16 L30 -29 Z', '#D8F1FF') + l('M-52 -18 H-44', '#FFE08A', 6) + ext + [-32, 34].map((k) => c(k, 1, 13, N) + c(k, 1, 5.5, '#CBD5E1', no)).join(''));

// ── Lớp rút gọn: nhân vật theo tên tư thế, bối cảnh dựng sẵn, đồ vật mượn từ kit cũ ──
/** Đồ vật của kit cũ (khung ~60×60 ở cỡ 1), giữ độ dày viền gốc: K.doc(x, y, 1.6, 'sig') */
export const K = new Proxy(OLD, { get: (t, k) => (typeof t[k] === 'function' ? (...a) => `<g stroke-width="2.6">${[t[k](...a)].flat(9).join('')}</g>` : t[k]) });
export const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const HC = { blond: '#F2B53C', ginger: '#C2541B', black: '#1F2433', gray: '#C5CCDA', brown: '#7A4524' };
const HATS = {
  chef: () => p('M-19 -16 V-30 Q-34 -34 -27 -47 Q-20 -56 -9 -50 Q0 -60 10 -50 Q22 -55 27 -46 Q33 -34 19 -30 V-16 Z', '#fff'), hard: () => p('M-24 -9 Q-24 -34 0 -34 Q24 -34 24 -9 Z', '#FACC15') + r(-29, -12, 58, 7, '#FACC15', 3) + l('M0 -34 V-14', N, 3),
  police: () => p('M-22 -12 L-30 -26 Q0 -44 30 -26 L22 -12 Z', '#1E3A8A') + p('M-20 -13 Q0 -4 22 -11 L20 -17 H-20 Z', '#111827') + c(0, -24, 4.500, '#FACC15', 'stroke-width="2"'), crown: () => p('M-18 -20 L-22 -42 L-9 -32 L0 -46 L9 -32 L22 -42 L18 -20 Z', '#FACC15'),
  grad: () => p('M-20 -14 V-24 H20 V-14 Q0 -22 -20 -14 Z', '#1F2937') + p('M0 -42 L34 -28 L0 -16 L-34 -28 Z', '#1F2937') + l('M28 -28 V-12', '#FACC15', 4), straw: () => e(0, -15, 38, 7, '#FBD38D') + p('M-19 -17 Q-18 -38 0 -38 Q18 -38 19 -17 Z', '#FBD38D') + l('M-18 -20 H18', '#EF4444', 5),
  headset: () => l('M-25 0 Q-28 -33 0 -33 Q28 -33 25 0', N, 5) + r(-31, -7, 11, 18, '#64748B', 5) + r(20, -7, 11, 18, '#64748B', 5) + l('M-25 10 Q-20 20 -8 19', N, 3), beard: () => '',
};
/** 'spike happy grin mad dark glasses chef d5' → tuỳ chọn cho head() */
export function face(s = '') {
  const o = { extra: '' };
  for (const t of s.split(' ').filter(Boolean)) {
    if (/^[dr]-?\d+$/.test(t)) o[t[0] === 'd' ? 'd' : 'rot'] = +t.slice(1);
    else if (HC[t]) o.hc = HC[t]; else if (t === 'dark') o.skin = SK2; else if (t === 'tan') o.skin = SK3; else if (t === 'glasses') o.glasses = 1;
    else if (t === 'beard') o.beard = 1; else if (HATS[t]) o.extra += HATS[t](); else if (HAIR[t] || BACK[t]) o.hair = t; else if (EYE[t]) o.eye = t; else if (MOUTH[t]) o.mouth = t;
    else if (/^(up|mad|worry)$/.test(t)) o.brow = t; else if (t[0] === '#') o.cap = t; else if (!/^(tie|apron|coat|suit|medal)$/.test(t)) throw new Error('Không hiểu nét mặt: ' + t);
  }
  if (o.beard) o.extra = p('M-20 6 Q-20 28 0 28 Q20 28 20 6 Q10 12 7 6 Q0 3 -7 6 Q-10 12 -20 6 Z', o.hc ?? '#4A2C20') + (MOUTH[o.mouth ?? 'smile'](0)) + o.extra;
  return o;
}
const wear = (s, x, y, h) => (/\bcoat\b/.test(s) ? p(`M${x - 5} ${y + 2} L${x} ${y + 16} L${x + 5} ${y + 2}`, '#93C5FD', 'stroke-width="3"') + l(`M${x} ${y + 16} V${y + h}`, N, 2.6) : '') + (/\btie\b/.test(s) ? p(`M${x - 8} ${y - 2} L${x} ${y + 8} L${x + 8} ${y - 2} Z`, '#fff', 'stroke-width="2.6"') + p(`M${x - 3} ${y + 7} H${x + 3} L${x + 5} ${y + 24} L${x} ${y + 30} L${x - 5} ${y + 24} Z`, '#EF4444', 'stroke-width="2.6"') : '') + (/\bapron\b/.test(s) ? r(x - 11, y + 13, 22, h - 6, '#fff', 4, 'stroke-width="3"') : '') + (/\bmedal\b/.test(s) ? l(`M${x - 8} ${y} L${x} ${y + 18} L${x + 8} ${y}`, '#2563EB', 4) + c(x, y + 22, 7, '#FACC15', 'stroke-width="3"') : '');
const LEG = { L: [[-8, -30], [-9, -5]], M: [[8, -30], [9, -5]] }, WALK = { L: [[-12, -28], [-24, -8], 25], M: [[14, -32], [20, -5]] };
const POSE = {
  stand: { A: [[-20, -78], [-18, -58]], B: [[20, -78], [18, -58]] }, walk: { ...WALK, A: [[-20, -80], [-10, -62]], B: [[18, -80], [28, -68]] },
  run: { hip: [-2, -56], neck: [8, -94], hd: [14, -118], L: [[-10, -30], [-38, -30], 80], M: [[24, -44], [22, -14], -10], A: [[-18, -84], [-24, -64]], B: [[28, -76], [42, -92]] },
  point: { A: [[-20, -78], [-14, -60]], B: [[26, -92], [50, -98]] }, wave: { A: [[-20, -78], [-18, -58]], B: [[28, -98], [32, -128]] }, up: { A: [[-28, -104], [-30, -138]], B: [[28, -104], [30, -138]] },
  hips: { A: [[-30, -78], [-14, -62]], B: [[30, -78], [14, -62]] }, think: { A: [[-18, -72], [14, -72]], B: [[24, -74], [10, -98]] }, carry: { A: [[8, -68], [32, -72]], B: [[14, -66], [38, -72]] }, hold: { A: [[-20, -78], [-18, -58]], B: [[22, -78], [38, -92]] },
  give: { ...WALK, A: [[14, -76], [38, -82]], B: [[18, -74], [44, -82]] }, push: { hip: [-10, -54], neck: [10, -88], hd: [18, -112], L: [[-18, -28], [-38, -8], 30], M: [[6, -28], [2, -5]], A: [[28, -84], [44, -92]], B: [[26, -72], [44, -78]] },
  sit: { hip: [0, -46], neck: [0, -86], hd: [0, -110], L: [[22, -46], [22, -5]], M: [[28, -44], [30, -5]], A: [[12, -62], [30, -64]], B: [[14, -60], [36, -64]] }, kneel: { hip: [-4, -34], neck: [4, -72], hd: [8, -96], L: [[2, -10], [-24, -6], 60], M: [[22, -34], [22, -5]], A: [[20, -56], [36, -44]], B: [[24, -58], [42, -50]] },
  climb: { hip: [0, -56], neck: [6, -94], hd: [10, -118], L: [[-8, -30], [-12, -5]], M: [[24, -58], [22, -34]], A: [[24, -106], [28, -134]], B: [[28, -88], [42, -108]] }, jump: { hip: [0, -72], neck: [0, -110], hd: [0, -134], L: [[-22, -58], [-34, -34], 40], M: [[22, -58], [32, -34], -40], A: [[-28, -118], [-34, -148]], B: [[28, -118], [34, -148]] },
  bow: { hip: [-6, -58], neck: [18, -86], hd: [36, -98], A: [[14, -66], [16, -48]], B: [[22, -68], [24, -48]] }, phone: { A: [[-22, -78], [-10, -62]], B: [[30, -88], [20, -112]] }, shrug: { A: [[-26, -74], [-42, -88]], B: [[26, -74], [42, -88]] }, cover: { A: [[-26, -92], [-20, -116]], B: [[26, -92], [20, -116]] },
  read: { A: [[-18, -72], [6, -80]], B: [[22, -72], [18, -80]] }, cross: { A: [[22, -74], [-10, -76]], B: [[-22, -72], [12, -72]] }, slump: { hip: [0, -56], neck: [6, -90], hd: [16, -108], A: [[-6, -68], [-4, -44]], B: [[12, -66], [14, -42]] }, fall: { hip: [0, -52], neck: [-26, -80], hd: [-42, -96], L: [[22, -56], [42, -72], -60], M: [[20, -40], [44, -44], -40], A: [[-34, -56], [-46, -40]], B: [[-10, -96], [4, -118]] },
  lean: { hip: [-4, -58], neck: [14, -94], hd: [24, -114], A: [[18, -72], [30, -62]], B: [[26, -76], [42, -70]] },
};
/** Người: (x,y) là chỗ bàn chân. H(x, y, cỡ (âm = quay trái), 'tư thế', 'nét mặt', áo, quần, {hold: vẽ trước thân, back: vẽ sau, ...đè tư thế}) */
export function H(x, y, s, pose = 'stand', f = '', top = '#3B82F6', bot = '#33436E', o = {}) {
  if (!POSE[pose]) throw new Error('Không có tư thế ' + pose);
  const q = { hip: [0, -58], neck: [0, -98], ...LEG, ...POSE[pose], ...o }; if (/\bcoat\b/.test(f)) top = '#fff'; if (/\bsuit\b/.test(f)) { top = '#33436E'; f = f.replace('suit', 'tie'); }
  const fc = face(f); const bald = /\b(chef|hard|police|grad|straw)\b/.test(f);
  return g(x, y, [s, Math.abs(s)], (o.nosh ? '' : sh(0, 1, 26)) + man({ ...q, top, bot, skin: fc.skin ?? SK, shoe: o.shoe ?? '#EF4444', face: { ...fc, hair: fc.hair ?? (bald ? 'short' : 'short') }, body: wear(f, q.neck[0], q.neck[1], 38) + (o.body ?? '') }));
}
/** Bán thân: (x,y) tâm đầu. */
export const B = (x, y, s, f = '', top = '#3B82F6') => { if (/\bcoat\b/.test(f)) top = '#fff'; if (/\bsuit\b/.test(f)) { top = '#33436E'; f = f.replace('suit', 'tie'); } const fc = face(f), k = Math.abs(s); return g(x, y, k, p('M-34 66 Q-36 26 0 25 Q36 26 34 66 Z', top) + p('M-9 25 Q0 34 9 25', fc.skin ?? SK, 'stroke-width="3"') + wear(f, 0, 28, 40)) + head(x, y, fc, k); };
export const heads = (list, s = 0.8) => list.map(([x, y, f, t]) => B(x, y, s, f, t)).join('');
/** Cánh tay rời: từ (x1,y1) qua khuỷu tới tay. */
export const arm = (x1, y1, ex, ey, x2, y2, col = '#3B82F6', w = 9, skin = SK) => limb([x1, y1], [ex, ey], [x2, y2], col, w) + c(x2, y2, w * 0.75, skin);
export const bub = (x, y, w, h, body = '', tx0 = x, ty0 = y + h, f = '#fff') => { const s = ty0 > y ? 1 : -1, b = x + Math.max(-w / 2 + 22, Math.min(w / 2 - 22, tx0 - x)); return p(`M${b - 9} ${y + s * (h / 2 - 4)} L${tx0} ${ty0} L${b + 9} ${y + s * (h / 2 - 4)} Z`, f) + r(x - w / 2, y - h / 2, w, h, f, 14) + l(`M${b - 7} ${y + s * (h / 2 - 2)} H${b + 7}`, f, 7) + body; };
export const think = (x, y, w, h, body = '', tx0 = x, ty0 = y + h) => { const a = w / 2, b = h / 2; return cir(x + (tx0 - x) * 0.72, y + (ty0 - y) * 0.72, 6) + cir(x + (tx0 - x) * 0.9, y + (ty0 - y) * 0.9, 3.5) + p(`M${x - a * 0.7} ${y + b * 0.8} Q${x - a * 1.2} ${y + b * 0.6} ${x - a} ${y} Q${x - a * 1.1} ${y - b * 0.9} ${x - a * 0.5} ${y - b * 0.8} Q${x} ${y - b * 1.35} ${x + a * 0.5} ${y - b * 0.8} Q${x + a * 1.1} ${y - b * 0.9} ${x + a} ${y} Q${x + a * 1.2} ${y + b * 0.7} ${x + a * 0.6} ${y + b * 0.8} Q${x} ${y + b * 1.25} ${x - a * 0.7} ${y + b * 0.8} Z`, '#fff') + body; };
const cir = (x, y, q) => c(x, y, q, '#fff', 'stroke-width="3.4"');
export const arrow = (x1, y1, x2, y2, f = '#22C55E', w = 10) => { const a = Math.atan2(y2 - y1, x2 - x1), u = (k, q) => `${x2 + k * Math.cos(a) - q * Math.sin(a)} ${y2 + k * Math.sin(a) + q * Math.cos(a)}`, L = Math.hypot(x2 - x1, y2 - y1), h = w * 0.5; return p(`M${u(-L, -h)} L${u(-w * 1.6, -h)} L${u(-w * 1.6, -w * 1.2)} L${u(0, 0)} L${u(-w * 1.6, w * 1.2)} L${u(-w * 1.6, h)} L${u(-L, h)} Z`, f); };
export const rays = (x, y, R, n = 8, f = '#FACC15', len = 10, from = 0, to = 360) => l(rep(n, (i) => { const a = (from + ((to - from) * i) / (to - from === 360 ? n : n - 1)) * Math.PI / 180; return `M${x + R * Math.cos(a)} ${y + R * Math.sin(a)} L${x + (R + len) * Math.cos(a)} ${y + (R + len) * Math.sin(a)} `; }), f, 5);
export const zip = (d, f = '#fff', w = 5) => l(d, f, w, 'opacity=".85"');
export const desk = (x, y, w, h = 60, f = '#B8733F') => r(x, y, w, 14, f, 4) + r(x + 8, y + 14, w - 16, h, f, 0) + r(x + 8, y + 14, w - 16, 8, '#22315A', 0, `${no} opacity=".18"`);
export const table = (x, y, w, h = 50, f = '#B8733F') => r(x + 10, y + 8, 10, h, f, 2) + r(x + w - 20, y + 8, 10, h, f, 2) + r(x, y, w, 13, f, 4);
export const board = (x, y, w, h, body = '', f = '#fff') => r(x, y, w, h, f, 6) + clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/>`, body) + r(x, y, w, h, 'none', 6);
export const paper = (x, y, w, h, rot = 0, body = '') => g(x, y, 1, r(-w / 2, -h / 2, w, h, '#fff', 4) + (body || l(rep(Math.floor((h - 14) / 11), (i) => `M${-w / 2 + 8} ${-h / 2 + 12 + i * 11} H${w / 2 - (i % 3 === 2 ? 18 : 8)} `), '#B8C2D6', 4)), rot);
export const cross = (x, y, s = 1, w = 9) => g(x, y, s, l('M-16 -16 L16 16 M16 -16 L-16 16', N, w + 7) + l('M-16 -16 L16 16 M16 -16 L-16 16', '#EF4444', w));
export const tick = (x, y, s = 1, w = 9) => g(x, y, s, l('M-16 0 L-4 13 L18 -14', N, w + 7) + l('M-16 0 L-4 13 L18 -14', '#22C55E', w));
export const box = (x, y, s = 1, f = '#D9A066', body = '') => g(x, y, s, r(-24, -40, 48, 40, f, 3) + p('M-6 -40 H6 V-26 H-6 Z', '#F6D9A8', 'stroke-width="3"') + body);
export const bill = (x, y, s = 1, rot = 0) => g(x, y, s, r(-26, -14, 52, 28, '#34C77B', 4) + c(0, 0, 8, '#D9F7E6', 'stroke-width="2.6"') + tx(0, 5, 14, '$', '#15803D'), rot);
export const coin = (x, y, s = 1) => g(x, y, s, c(0, 0, 14, '#FACC15') + tx(0, 6, 17, '$', '#B45309'));
export const coins = (x, y, n = 3, s = 1) => g(x, y, s, rep(n, (i) => r(-16, -9 - i * 8, 32, 10, '#FACC15', 5, 'stroke-width="3"')));
export const heart = (x, y, s = 1, f = '#EF4444') => g(x, y, s, p('M0 16 Q-24 0 -18 -12 Q-10 -22 0 -9 Q10 -22 18 -12 Q24 0 0 16 Z', f));
export const star = (x, y, s = 1, f = '#FACC15') => g(x, y, s, p('M0 -18 L5.500 -6 L18 -4.500 L8.500 4 L11 17 L0 10.500 L-11 17 L-8.500 4 L-18 -4.500 L-5.500 -6 Z', f));
export const house = (x, y, s = 1, f = '#FFE2B8', roof = '#EF4444') => g(x, y, s, r(-30, -44, 60, 44, f, 0) + p('M-40 -40 L0 -76 L40 -40 Z', roof) + r(-9, -28, 18, 28, '#8B4A24', 2) + r(14, -34, 11, 11, '#BFE7FF', 1, 'stroke-width="3"') + r(-25, -34, 11, 11, '#BFE7FF', 1, 'stroke-width="3"'));
export const bld = (x, y, w, h, f = '#7DB7FF', lit = '#FFF3B0') => r(x, y - h, w, h, f, 3) + rep(Math.floor((h - 26) / 20) * Math.floor((w - 8) / 17), (i) => { const n = Math.floor((w - 8) / 17); return r(x + (w - n * 17 + 6) / 2 + (i % n) * 17, y - h + 10 + Math.floor(i / n) * 20, 11, 12, lit, 1, 'stroke-width="2.4"'); }) + r(x + w / 2 - 8, y - 17, 16, 17, '#fff', 1, 'stroke-width="3"');
export const chart = (x, y, w, h, pts, f = '#22C55E') => l(`M${x} ${y} V${y + h} H${x + w}`, N, 4) + l(pts.map((v, i) => `${i ? 'L' : 'M'}${x + 6 + (i * (w - 12)) / (pts.length - 1)} ${y + h - 6 - v * (h - 12)}`).join(' '), f, 6);
export const sofa = (x, y, w, f = '#8B5CF6') => r(x + 8, y - 72, w - 16, 60, f, 16) + r(x, y - 36, w, 34, f, 12) + r(x - 6, y - 52, 22, 52, f, 10) + r(x + w - 16, y - 52, 22, 52, f, 10);
export const chair = (x, y, s = 1, f = '#F97316') => g(x, y, s, l('M-18 0 V-34 M18 0 V-34', N, 7) + r(-22, -42, 44, 11, f, 4) + r(-24, -90, 11, 56, f, 4));
export const screen = (x, y, w, h, body = '', f = '#E6F4FF') => r(x + w / 2 - 6, y + h, 12, 14, '#64748B', 0) + r(x + w / 2 - 22, y + h + 11, 44, 7, '#64748B', 3) + r(x, y, w, h, '#22315A', 7) + clip(`<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="3"/>`, r(x + 6, y + 6, w - 12, h - 12, f, 3, no) + body);
export const phone = (x, y, s = 1, body = '', rot = 0, f = '#E6F4FF') => g(x, y, s, r(-26, -46, 52, 92, '#22315A', 10) + r(-20, -36, 40, 70, f, 3, no) + body, rot);
export const mount = (x, y, s = 1, f = '#7C8DB5') => g(x, y, s, p('M-60 0 L0 -100 L60 0 Z', f) + p('M-18 -70 L0 -100 L18 -70 L8 -62 L0 -72 L-9 -62 Z', '#fff'));
export const flag = (x, y, s = 1, f = '#EF4444') => g(x, y, s, l('M0 0 V-52', N, 6) + p('M0 -52 Q14 -60 24 -52 Q32 -46 40 -52 V-28 Q30 -22 22 -28 Q12 -34 0 -28 Z', f));
export const lens = (x, y, R = 26, body = '', f = '#E6F8FF', rot = 45) => { const a = rot * Math.PI / 180, q = (k) => `${x + k * Math.cos(a)} ${y + k * Math.sin(a)}`; return tube(`M${q(R + 4)} L${q(R * 2.1)}`, '#A8673A', 8) + c(x, y, R, f) + clip(`<circle cx="${x}" cy="${y}" r="${R}"/>`, body) + c(x, y, R, 'none', `stroke="${N}" stroke-width="10"`) + c(x, y, R, 'none', 'stroke="#94A3B8" stroke-width="4"'); };
/** Bối cảnh dựng sẵn */
const lampHang = (x, f) => l(`M${x} -5 V24`, N, 3) + p(`M${x - 18} 40 Q${x - 14} 22 ${x} 22 Q${x + 14} 22 ${x + 18} 40 Z`, f) + glow(x, 48, 44, '#FFF3B0', 0.7);
export const BG = {
  office: (v = 0) => { const q = [['#E4EDFF', '#CBDCFF', '#8FA6D6'], ['#FFF1DC', '#FFE0B8', '#C98F5E'], ['#E2F7EE', '#C3ECDA', '#7FB59C'], ['#F2E8FF', '#DECBFF', '#A78BCF']][v]; return room(...q, 200) + win(16, 22, 58, 58, grad('#9BE0FF', '#E6F9FF', [16, 22, 58, 58]) + r(22, 48, 16, 40, '#B7C7E6', 0, no) + r(42, 38, 14, 50, '#A5B8DC', 0, no) + r(59, 54, 14, 40, '#B7C7E6', 0, no)); },
  home: (v = 0) => { const q = [['#FFE9D6', '#FFD2AE', '#B9774A'], ['#E8F0FF', '#CFDDFF', '#9C7BC9'], ['#FFF6CF', '#FFE79C', '#C98F5E'], ['#E0F6EA', '#BFE9D2', '#B98256']][v]; return room(...q, 196) + lampHang(206, '#F97316') + r(22, 26, 48, 38, '#fff', 3) + p('M26 60 L40 40 L50 52 L56 46 L66 60 Z', '#7BD88F', 'stroke-width="2.6"') + c(58, 36, 4, '#FFD43B', no); },
  street: (v = 0) => grad(...[['#8FDBFF', '#E9FAFF'], ['#FFC9A0', '#FFF0D9'], ['#8C9CC4', '#D8E0F2'], ['#C9B6FF', '#FFE3F1']][v]) + [[0, 90, '#C3D3F2'], [44, 120, '#AFC3EA'], [92, 76, '#C3D3F2'], [140, 108, '#B7C9EE'], [196, 134, '#AFC3EA'], [236, 90, '#C3D3F2']].map(([x, h, f]) => r(x - 6, 190 - h, 50, h, f, 0, no) + rep(6, (i) => r(x + 2 + (i % 2) * 18, 200 - h + Math.floor(i / 2) * 22, 9, 11, '#fff', 1, `${no} opacity=".6"`))).join('') + r(-9, 188, 280, 80, '#A9B4C9', 0) + zip('M-9 197 H270', '#fff', 5),
  park: (v = 0) => grad(...[['#8FDFFF', '#EEFBFF'], ['#FFCFA3', '#FFF3DB'], ['#A8B4CC', '#E1E7F2']][v]) + (v === 2 ? cloud(60, 34, 1, '#7D8BAA') + cloud(180, 28, 1.2, '#7D8BAA') : c(218, 36, 17, '#FFD43B') + cloud(70, 36, 0.8)) + p('M-9 176 Q50 148 120 172 T270 160 V262 H-9 Z', '#A8E6B0', no) + p('M-9 194 Q90 178 270 196 V262 H-9 Z', '#6FD08A'),
  shop: (v = 0) => room(...[['#FFEFD9', '#FFDDB0', '#C98F5E'], ['#FFE4EF', '#FFCBDF', '#B98AC9'], ['#E1F5FF', '#BFE6FB', '#8FA6C6']][v], 204) + [54, 104].map((y) => r(20, y, 216, 8, '#A8673A', 2, 'stroke-width="3"') + rep(9, (i) => r(28 + i * 23, y - 26, 15, 26, ['#F87171', '#60A5FA', '#FBBF24', '#4ADE80', '#C084FC'][(i * 3 + y) % 5], 3, 'stroke-width="2.6" opacity=".75"'))).join(''),
  night: () => grad('#1B2452', '#4A5C9E') + rep(16, (i) => c((i * 67) % 256, (i * 41) % 120, 1.8, '#fff', no)) + p('M206 24 A22 22 0 1 0 230 56 A18 18 0 0 1 206 24 Z', '#FFF3B0') + r(-9, 200, 280, 70, '#2F3C70', 0),
  lab: () => room('#E3FBF6', '#BFEFE4', '#8FA6C6', 200) + r(20, 60, 90, 8, '#94A3B8', 2, 'stroke-width="3"') + ['#F87171', '#60A5FA', '#FBBF24'].map((f, i) => g(38 + i * 28, 60, 0.8, p('M-5 -34 H5 V-20 L14 -2 H-14 L-5 -20 Z', f))).join(''),
  class: (body = '') => room('#FFF4DA', '#FFE3AE', '#C98F5E', 204) + r(34, 24, 188, 92, '#2F7D5B', 4) + r(34, 24, 188, 92, 'none', 4, 'stroke="#A8673A" stroke-width="7"') + body,
  kitchen: () => room('#FFF0E0', '#FFDCC0', '#D9A066', 204) + r(-9, 20, 280, 46, '#F97316', 0, 'opacity=".85"') + l('M60 20 V66 M128 20 V66 M196 20 V66', N, 3) + l('M84 80 V96 M108 80 V92 M132 80 V98', N, 4) + c(84, 104, 9, '#94A3B8', 'stroke-width="3"') + r(102, 92, 12, 22, '#94A3B8', 3, 'stroke-width="3"') + c(132, 106, 9, '#94A3B8', 'stroke-width="3"'),
  hospital: () => room('#E6FAFF', '#C6EDF7', '#9CC5D6', 200) + r(182, 22, 44, 44, '#fff', 6) + p('M198 30 H210 V38 H218 V50 H210 V58 H198 V50 H190 V38 H198 Z', '#EF4444', 'stroke-width="3"') + win(20, 24, 56, 50, grad('#9BE0FF', '#E6F9FF', [20, 24, 56, 50])),
  stage: () => grad('#3A2A6B', '#6D4BB0') + p('M88 -5 L30 230 H226 L168 -5 Z', '#FFF3B0', `${no} opacity=".3"`) + r(-9, 204, 280, 60, '#B8733F', 0) + p('M-9 -9 H44 Q40 110 -9 210 Z M265 -9 H212 Q216 110 265 210 Z', '#E11D48') + rep(7, (i) => p(`M${i * 40 - 8} -9 h40 v20 q-20 18 -40 0 Z`, '#F43F5E')),
  sea: () => grad('#8FDFFF', '#EEFBFF') + c(214, 38, 18, '#FFD43B') + cloud(64, 40, 0.8) + r(-9, 150, 280, 120, '#3AAEEF', 0) + zip('M16 176 q9 -7 18 0 t18 0 M150 168 q9 -7 18 0 t18 0 M90 236 q9 -7 18 0 t18 0', '#BDEBFF', 5),
  factory: () => room('#E9EEF7', '#CBD6E8', '#8593AD', 200) + rep(4, (i) => r(14 + i * 62, 20, 44, 34, '#A6E1FF', 3, 'stroke-width="3"')) + l('M-9 74 H270', '#94A3B8', 8),
  ware: () => room('#FFF1DC', '#F5DBB5', '#A08B73', 206) + [80, 146].map((y) => r(8, y, 240, 8, '#F97316', 1, 'stroke-width="3"') + rep(6, (i) => ((i + y) % 5 === 1 ? '' : box(34 + i * 38, y, 0.7)))).join('') + l('M10 20 V206 M246 20 V206', '#3B82F6', 8),
  airport: () => room('#DFF3FF', '#BFE3FA', '#A9B4C9', 200) + board(14, 18, 228, 92, grad('#8FDBFF', '#EAF9FF', [14, 18, 228, 92]) + r(14, 92, 228, 20, '#9FB0C8', 0, no)) + l('M90 18 V110 M166 18 V110', N, 4),
  court: () => room('#FFEBD0', '#F5CF9E', '#8B4A24', 206) + [30, 200].map((x) => r(x, 20, 26, 180, '#FFF8EC', 3) + r(x - 6, 14, 38, 12, '#FFF8EC', 2)).join(''),
  sky: (a = '#8FDFFF', b = '#EEFBFF') => grad(a, b), plain: (a, b, f, y) => room(a, b, f, y),
};
// Đồ dùng chung giữa các tệp cảnh
export const seesaw = (x, y, w, tilt, a, b) => p(`M${x - 18} ${y} L${x} ${y - 30} L${x + 18} ${y} Z`, '#64748B') + g(x, y - 32, 1, r(-w / 2, -5, w, 10, '#F59E0B', 4) + a + b, tilt);
export const dog = (x, y, s, f = '#E8B77E') => g(x, y, s, p('M-14 0 Q-18 -38 8 -38 Q34 -36 32 0 Z', f) + p('M-24 -52 Q-24 -72 -4 -72 Q16 -72 16 -52 Q16 -32 -4 -32 Q-24 -32 -24 -52 Z', f) + p('M-22 -64 Q-36 -58 -32 -40 Q-24 -40 -20 -52 Z M13 -64 Q28 -58 24 -40 Q16 -40 11 -52 Z', '#9A6236') + c(-11, -53, 3, N) + c(4, -53, 3, N) + e(-4, -44, 4.5, 3.4, N) + l('M-4 0 V-16 M12 0 V-16', N, 3));
export const tag = (x, y, t, f = '#fff', k = 20, w = String(t).length * k * 0.62 + 20) => r(x - w / 2, y - k * 0.95, w, k * 1.7, f, 7) + tx(x, y + k * 0.3, k, t, f === '#fff' ? N : '#fff');
export const target = (x, y, R) => ['#fff', '#EF4444', '#fff', '#EF4444'].map((f, i) => c(x, y, R * (1 - i * 0.25), f)).join('');
export const bag = (x, y, s = 1, f = '#D9A066', t = '$') => g(x, y, s, p('M-26 0 Q-32 -36 -12 -48 L-17 -62 H17 L12 -48 Q32 -36 26 0 Z', f) + l('M-12 -48 H12', N, 4) + tx(0, -13, 27, t, '#7A4524'));
export const cal = (x, y, s = 1, body = '', f = '#EF4444') => g(x, y, s, r(-32, -30, 64, 62, '#fff', 6) + p('M-32 -14 V-24 Q-32 -30 -26 -30 H26 Q32 -30 32 -24 V-14 Z', f) + l('M-16 -36 V-24 M16 -36 V-24', N, 5) + body);
export const bed = (x, y, w, f = '#60A5FA') => r(x, y - 60, 10, 70, '#A8673A', 3) + r(x + 6, y - 26, w - 6, 26, f, 8) + r(x + 8, y - 40, 42, 20, '#fff', 8) + r(x + w - 6, y - 34, 9, 44, '#A8673A', 3);
export const pen = (x, y, s = 1, f = '#3B82F6', rot = 45) => g(x, y, s, r(-5, -40, 10, 32, f, 2) + p('M-5 -8 H5 L0 4 Z', '#FDE68A', 'stroke-width="3"') + r(-5, -46, 10, 8, '#F9A8D4', 2, 'stroke-width="3"'), rot);
export const door = (x, y, w, h, f = '#A8673A') => r(x, y - h, w, h, f, 3) + c(x + w - 10, y - h * 0.45, 4, '#FACC15', 'stroke-width="3"');

export const clock = (x, y, R, h = 9, m = 0, f = '#fff') => { const q = (a, k) => `${x + k * Math.sin(a)} ${y - k * Math.cos(a)}`; return c(x, y, R, f) + l(`M${x} ${y} L${q(((h + m / 60) * Math.PI) / 6, R * 0.5)} M${x} ${y} L${q((m * Math.PI) / 30, R * 0.72)}`, N, 4.500) + c(x, y, 2.6, '#EF4444', no); };
export const laptop = (x, y, s = 1, body = '', f = '#D8F1FF') => g(x, y, s, r(-26, -38, 52, 34, '#475569', 4) + r(-21, -33, 42, 25, f, 2, no) + body + p('M-34 -4 H34 L30 4 H-30 Z', '#CBD5E1'));
export const mail = (x, y, s = 1, f = '#fff', rot = 0) => g(x, y, s, r(-28, -19, 56, 38, f, 4) + l('M-26 -16 L0 5 L26 -16', N, 4), rot);
export const bus = (x, y, s = 1, f = '#FACC15', body = '') => g(x, y, s, r(-54, -56, 108, 48, f, 9) + rep(4, (i) => r(-46 + i * 21, -47, 16, 17, '#D8F1FF', 3, 'stroke-width="3"')) + r(39, -47, 12, 34, '#D8F1FF', 3, 'stroke-width="3"') + l('M-54 -22 H34', '#fff', 4, 'opacity=".8"') + body + [-30, 24].map((k) => c(k, -7, 11, '#1F2937') + c(k, -7, 4, '#CBD5E1', no)).join(''));
export const plane = (x, y, s = 1, f = '#fff', rot = 0) => g(x, y, s, p('M-60 -4 Q-64 -18 -52 -16 L-40 -6 H30 Q56 -4 58 8 Q50 16 30 16 H-40 Q-58 10 -60 -4 Z', f) + p('M-8 8 L-30 40 H-14 L20 8 Z', '#60A5FA') + p('M-52 -14 L-64 -36 H-50 L-34 -8 Z', '#EF4444') + rep(5, (i) => c(-24 + i * 12, 0, 3, '#7DD3FC', 'stroke-width="2"')) + p('M38 -3 Q50 -1 52 4 H38 Z', '#7DD3FC', 'stroke-width="2.6"'), rot);
export const truck = (x, y, s = 1, f = '#3B82F6', t = '') => g(x, y, s, r(-56, -58, 74, 46, '#fff', 4) + tx(-19, -28, 18, t) + p('M18 -44 H40 L54 -26 V-12 H18 Z', f) + r(26, -38, 13, 13, '#BFE7FF', 2, 'stroke-width="3"') + [-36, 34].map((k) => c(k, -8, 11, '#1F2937') + c(k, -8, 4, '#CBD5E1', no)).join(''));
export const suitcase = (x, y, s = 1, f = '#8B5CF6') => g(x, y, s, l('M-8 -46 V-60 H8 V-46', N, 5) + r(-20, -46, 40, 42, f, 6) + l('M-8 -38 V-12 M8 -38 V-12', '#fff', 3.500, 'opacity=".6"') + c(-12, -1, 4, N) + c(12, -1, 4, N));
export const shirt = (x, y, s = 1, f = '#3B82F6', body = '') => g(x, y, s, p('M-14 -30 Q0 -20 14 -30 L36 -16 L26 2 L18 -4 V32 H-18 V-4 L-26 2 L-36 -16 Z', f) + body);
export const gem = (x, y, s = 1, f = '#7DD3FC') => g(x, y, s, p('M-24 -8 L-13 -22 H13 L24 -8 L0 20 Z', f) + l('M-24 -8 H24 M-8 -8 L0 20 L8 -8 L0 -22 Z', N, 2.6));
export const awning = (x, y, w, f = '#EF4444') => { const n = Math.round(w / 22), k = w / n; return rep(n, (i) => p(`M${x + i * k} ${y} h${k} v20 q${-k / 2} 14 ${-k} 0 Z`, i % 2 ? '#fff' : f)); };
export const flower = (x, y, s = 1, f = '#EC4899') => g(x, y, s, l('M0 0 V-26', '#16A34A', 5) + rep(5, (i) => c(9 * Math.sin(i * 1.2566), -34 - 9 * Math.cos(i * 1.2566), 7, f, 'stroke-width="3"')) + c(0, -34, 5, '#FACC15', 'stroke-width="3"'));
// Đồ vật dùng cho các cảnh p, q, s, t
export const cup = (x, y, s = 1, f = '#fff', steam = true) => g(x, y, s, (steam ? l('M-6 -34 q-5 -7 0 -14 M6 -34 q-5 -7 0 -14', '#94A3B8', 3.5) : '') + p('M15 -22 q14 0 10 10 q-3 7 -12 5', 'none') + p('M-16 -28 H16 L12 0 H-12 Z', f));
export const glass = (x, y, s = 1, f = '#F97316') => g(x, y, s, p('M-13 -38 H13 L9 0 H-9 Z', '#E0F2FE') + p('M-11.500 -27 H11.500 L8 -2 H-8 Z', f, no) + l('M3 -30 L9 -52', '#EF4444', 4));
export const bread = (x, y, s = 1) => g(x, y, s, p('M-26 0 Q-32 -24 -14 -26 H16 Q32 -24 26 0 Z', '#E0A458') + l('M-10 -20 l6 9 M4 -20 l6 9', '#A8673A', 4));
export const cake = (x, y, s = 1, f = '#F9A8D4') => g(x, y, s, r(-26, -24, 52, 24, '#FFF3D9', 3) + p('M-26 -14 V-26 H26 V-14 q-6 9 -13 0 q-6 9 -13 0 q-6 9 -13 0 q-7 9 -13 0 Z', f) + c(0, -31, 6, '#EF4444'));
export const plate = (x, y, s = 1, body = '') => g(x, y, s, e(0, 0, 32, 8, '#fff') + body);
export const fish = (x, y, s = 1, f = '#60A5FA') => g(x, y, s, p('M14 0 L32 -12 V12 Z', f) + e(0, 0, 21, 12, f) + c(-11, -3, 2.5, N, no));
export const train = (x, y, s = 1, f = '#EF4444') => g(x, y, s, p('M-110 -8 V-54 H46 Q92 -50 100 -8 Z', '#fff') + p('M-110 -8 V-24 H92 L100 -8 Z', f) + rep(5, (i) => r(-100 + i * 28, -46, 20, 16, '#7DD3FC', 3, 'stroke-width="3"')) + p('M44 -46 H54 Q70 -42 78 -30 H44 Z', '#7DD3FC', 'stroke-width="3"') + l('M-118 -1 H112', '#64748B', 6));
export const boat = (x, y, s = 1, f = '#EF4444', sail = '#fff') => g(x, y, s, l('M0 -12 V-66', N, 6) + p('M4 -64 L34 -18 H4 Z', sail) + p('M-4 -56 L-24 -18 H-4 Z', '#FDE68A') + p('M-38 -12 H40 L28 8 H-26 Z', f));
export const duck = (x, y, s = 1, f = '#FDE047') => g(x, y, s, p('M-20 -6 Q-28 -20 -14 -16 Q-4 -20 4 -16 Q24 -14 20 -4 Q14 8 -4 7 Q-16 6 -20 -6 Z', f) + c(14, -20, 10, f) + p('M22 -22 L33 -18 L22 -15 Z', '#F97316', 'stroke-width="2.6"') + c(16, -23, 2, N, no));
export const bird = (x, y, s = 1, f = '#EF4444') => g(x, y, s, p('M-14 4 Q-12 -12 4 -12 Q17 -12 17 0 Q12 14 -4 12 L-24 16 Z', f) + c(9, -3, 2.2, N, no) + p('M17 -3 L27 1 L17 5 Z', '#FACC15', 'stroke-width="2.4"') + l('M-4 0 q6 8 10 0', N, 2.6));
export const trophy = (x, y, s = 1, f = '#FACC15') => g(x, y, s, l('M-16 -48 Q-34 -46 -24 -30 Q-18 -24 -10 -24 M16 -48 Q34 -46 24 -30 Q18 -24 10 -24', N, 9) + l('M-16 -48 Q-34 -46 -24 -30 Q-18 -24 -10 -24 M16 -48 Q34 -46 24 -30 Q18 -24 10 -24', f, 4) + p('M-18 -54 H18 Q18 -24 4 -18 V-9 H-4 V-18 Q-18 -24 -18 -54 Z', f) + r(-14, -9, 28, 9, '#8B4A24', 2));
export const medal = (x, y, s = 1, t = '1', f = '#FACC15') => g(x, y, s, p('M-14 -34 H-2 L6 -10 H-4 Z M14 -34 H2 L-6 -10 H4 Z', '#3B82F6', 'stroke-width="3"') + c(0, 0, 15, f) + tx(0, 6, 17, t, '#7A4524'));
export const sign = (x, y, t, f = '#A8673A', k = 14, h = 60) => l(`M${x} ${y} V${y - h}`, N, 10) + l(`M${x} ${y} V${y - h}`, '#A8673A', 5) + tag(x, y - h, t, f, k);
export const mic = (x, y, s = 1) => g(x, y, s, l('M0 0 V-46', N, 5) + r(-14, -2, 28, 6, '#64748B', 3) + r(-7, -64, 14, 24, '#475569', 7));
export const speaker = (x, y, s = 1) => g(x, y, s, p('M-16 -8 H-4 L12 -20 V20 L-4 8 H-16 Z', '#F97316') + l('M20 -8 Q26 0 20 8 M28 -14 Q38 0 28 14', '#F97316', 4));
export const book = (x, y, s = 1, f = '#3B82F6', t = '') => g(x, y, s, r(-22, -56, 44, 56, f, 3) + l('M-15 -56 V0', N, 3) + tx(4, -30, 12, t, '#fff'));
export const open = (x, y, s = 1) => g(x, y, s, p('M0 -4 Q-18 -14 -38 -8 V-40 Q-18 -46 0 -36 Q18 -46 38 -40 V-8 Q18 -14 0 -4 Z', '#fff') + l('M0 -36 V-4 M-30 -30 H-10 M-30 -20 H-10 M10 -30 H30 M10 -20 H30', '#94A3B8', 3));
export const note = (x, y, s = 1, f = '#EC4899') => g(x, y, s, l('M-4 8 V-20 L14 -25 V3', f, 5) + e(-9, 9, 6, 5, f, no) + e(9, 4, 6, 5, f, no));
export const bulb = (x, y, s = 1) => g(x, y, s, glow(0, -8, 40, '#FDE047', 0.8) + p('M-9 10 Q-10 4 -15 -2 Q-22 -26 0 -28 Q22 -26 15 -2 Q10 4 9 10 Z', '#FDE047') + r(-8, 10, 16, 10, '#94A3B8', 3) + rays(0, -8, 28, 7, '#F97316', 8, 170, 370));
export const scale = (x, y, s = 1, a = '', b = '', tilt = 0) => g(x, y, s, l('M0 0 V-88', N, 8) + r(-24, -6, 48, 9, '#A8673A', 3) + g(0, -86, 1, l('M-56 0 H56', '#F59E0B', 7) + c(0, 0, 6, '#FACC15'), tilt) + [-1, 1].map((k) => { const q = -86 + k * 56 * Math.sin(tilt * Math.PI / 180), X = k * 56 * Math.cos(tilt * Math.PI / 180); return l(`M${X} ${q} L${X - 20} ${q + 34} M${X} ${q} L${X + 20} ${q + 34}`, N, 3) + (k < 0 ? a && g(X, q + 34, 1, a) : b && g(X, q + 34, 1, b)) + p(`M${X - 25} ${q + 34} H${X + 25} Q${X} ${q + 52} ${X - 25} ${q + 34} Z`, '#FACC15'); }).join(''));
export const lockp = (x, y, s = 1, f = '#FACC15', open2 = 0) => g(x, y, s, l(open2 ? 'M-9 -6 V-20 Q0 -34 9 -20' : 'M-9 -6 V-18 Q0 -32 9 -18 V-6', N, 6) + r(-16, -8, 32, 25, f, 4) + c(0, 3, 3.5, N));
export const key = (x, y, s = 1, rot = 0) => g(x, y, s, c(0, 0, 11, 'none', 'stroke-width="10"') + l('M11 0 H40 M30 0 V11 M38 0 V11', N, 10) + c(0, 0, 11, 'none', 'stroke="#FACC15" stroke-width="5"') + l('M11 0 H40 M30 0 V11 M38 0 V11', '#FACC15', 5), rot);
export const cam = (x, y, s = 1) => g(x, y, s, r(-18, -13, 36, 26, '#1F2937', 4) + r(-8, -19, 16, 8, '#1F2937', 2) + c(0, 1, 8, '#7DD3FC'));
export const wrench = (x, y, s = 1, rot = 0) => g(x, y, s, l('M0 0 V34', N, 12) + l('M0 0 V34', '#94A3B8', 6) + p('M-12 -16 V-4 Q-8 6 0 6 Q8 6 12 -4 V-16 L5 -10 V-2 H-5 V-10 Z', '#94A3B8'), rot);
export const bike = (x, y, s = 1, f = '#EF4444') => g(x, y, s, c(-28, -18, 17, 'none', 'stroke-width="5"') + c(28, -18, 17, 'none', 'stroke-width="5"') + l('M-28 -18 L-10 -44 H18 L28 -18 M-10 -44 L0 -18 L18 -44 M-28 -18 H0 M18 -44 L14 -56 H24 M-10 -44 L-13 -52 M-20 -53 H-6', f, 5));
export const clipb = (x, y, s = 1, n = 3, ok = n, body = '') => g(x, y, s, r(-34, -46, 68, 92, '#A8673A', 5) + r(-27, -36, 54, 75, '#fff', 1) + r(-13, -52, 26, 13, '#94A3B8', 3) + (body || rep(n, (i) => (i < ok ? tick(-13, -20 + i * 23, 0.4) : r(-20, -28 + i * 23, 14, 14, '#fff', 2, 'stroke-width="3"')) + l(`M3 ${-20 + i * 23} H21`, '#94A3B8', 4))));
export const frame = (x, y, w, h, body = '', f = '#D9A066') => r(x - 7, y - 7, w + 14, h + 14, f, 3) + clip(`<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`, r(x, y, w, h, '#fff', 0, no) + body) + r(x, y, w, h, 'none', 0);
export const ball = (x, y, R = 12) => c(x, y, R, '#fff') + p(`M${x} ${y - R * 0.45} l${R * 0.45} ${R * 0.35} l${-R * 0.18} ${R * 0.5} h${-R * 0.54} l${-R * 0.18} ${-R * 0.5} Z`, N, no);
export const warn = (x, y, s = 1) => g(x, y, s, p('M0 -34 L36 28 H-36 Z', '#FACC15') + l('M0 -12 V8', N, 7) + c(0, 18, 3, N));
export const ban = (x, y, s = 1, body = '') => g(x, y, s, c(0, 0, 28, '#fff', 'stroke="#EF4444" stroke-width="8"') + body + l('M-19 -19 L19 19', '#EF4444', 7));
