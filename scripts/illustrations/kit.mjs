// Bộ chi tiết vẽ dùng chung cho hình minh hoạ từ vựng. Khung hình 128×128, viền xanh đậm, màu phẳng.
// Mỗi chi tiết: ten(x, y, s, ...tuỳ chọn), vẽ quanh tâm (x, y), cỡ gốc khoảng 60×60; s = tỉ lệ hoặc [tỉ lệ, góc xoay], âm = lật ngang.

// Màu
export const N = '#1E3A5F', B = '#3B82F6', S = '#93C5FD', I = '#DBEAFE', O = '#F97316', Y = '#FBBF24', R = '#EF4444', G = '#22C55E', D = '#15803D',
  W = '#FFFFFF', A = '#CBD5E1', Z = '#64748B', V = '#8B5CF6', M = '#92400E', C = '#FFF7E6', K = '#F472B6', T = '#D9A066', X = 'none';
const SKIN = '#F6C9A0', SKIN2 = '#B9794E', HAIR = '#3B2A20';
const COLORS = { N, B, S, I, O, Y, R, G, D, W, A, Z, V, M, C, K, T };

// Hình cơ bản
const n2 = (v) => +(+v).toFixed(2);
export const r = (x, y, w, h, f, rx = 0, a = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${a}/>`;
export const c = (x, y, R0, f, a = '') => `<circle cx="${x}" cy="${y}" r="${R0}" fill="${f}" ${a}/>`;
export const e = (x, y, a0, b0, f, a = '') => `<ellipse cx="${x}" cy="${y}" rx="${a0}" ry="${b0}" fill="${f}" ${a}/>`;
export const p = (d, f, a = '') => `<path d="${d}" fill="${f}" ${a}/>`;
export const l = (d, s = N, w = 3, a = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" ${a}/>`; // nét, không viền
export const tube = (d, s, w = 6) => l(d, N, w + 4.6) + l(d, s, w); // nét to có viền
export const dot = (x, y, R0, f = N) => `<circle cx="${x}" cy="${y}" r="${R0}" fill="${f}" stroke="none"/>`;
export const bar = (x, y, w, h, f = A, rx = 1.5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" stroke="none"/>`;
export const txt = (x, y, size, s, f = N) => `<text x="${x}" y="${y}" font-size="${size}" font-family="Arial" font-weight="700" text-anchor="middle" fill="${f}" stroke="none">${s}</text>`;
export const at = (x, y, s, body, rot = 0) => {
  if (Array.isArray(s)) [s, rot] = s;
  return `<g transform="translate(${n2(x)} ${n2(y)})${rot ? ` rotate(${rot})` : ''} scale(${s} ${Math.abs(s)})" stroke-width="${n2(2.6 / Math.abs(s))}">${body}</g>`;
};
const part = (f) => (x = 64, y = 64, s = 1.5, ...o) => at(x, y, s, f(...o));
const lines = (x, y, ws, gap = 8, f = A, h = 3.5) => ws.map((w, i) => bar(x, y + i * gap, w, h, f)).join('');
export const shadow = (x = 64, y = 112, a = 38) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="4" fill="${N}" stroke="none" opacity=".14"/>`;
export const fade = (o, body) => `<g opacity="${o}">${body}</g>`;
export const row = (n, x, y, dx, dy, f) => Array.from({ length: n }, (_, i) => f(x + i * dx, y + i * dy, i)).join('');

// ---------- Mũi tên, ký hiệu ----------
export const arr = (x1, y1, x2, y2, f = O, w = 8) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = Math.min(w * 1.5, L * 0.7), u = w * 1.15, v = w / 2;
  const pt = (x, y) => `${n2(x1 + x * Math.cos(a) - y * Math.sin(a))} ${n2(y1 + x * Math.sin(a) + y * Math.cos(a))}`;
  return p(`M${pt(0, -v)} L${pt(L - h, -v)} L${pt(L - h, -u)} L${pt(L, 0)} L${pt(L - h, u)} L${pt(L - h, v)} L${pt(0, v)} Z`, f);
};
/** Mũi tên cong quanh (x,y), góc tính bằng độ, chiều kim đồng hồ nếu a1 > a0 */
export const arc = (x, y, R0, a0, a1, f = O, w = 6) => {
  const g = Math.PI / 180, P = (a, q = R0) => [x + q * Math.cos(a * g), y + q * Math.sin(a * g)], dir = a1 > a0 ? 1 : -1;
  const [sx, sy] = P(a0), [ex, ey] = P(a1), hd = ((w * 1.7) / R0 / g) * dir;
  const [t1x, t1y] = P(a1 + hd), [i1x, i1y] = P(a1, R0 - w * 1.2), [o1x, o1y] = P(a1, R0 + w * 1.2);
  const d = `M${n2(sx)} ${n2(sy)} A${R0} ${R0} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${dir > 0 ? 1 : 0} ${n2(ex)} ${n2(ey)}`;
  return l(d, N, w + 5) + p(`M${n2(i1x)} ${n2(i1y)} L${n2(t1x)} ${n2(t1y)} L${n2(o1x)} ${n2(o1y)} Z`, f) + l(d, f, w);
};
export const cyc = (x, y, R0 = 40, f = G, w = 7) => arc(x, y, R0, -160, -25, f, w) + arc(x, y, R0, 20, 155, f, w);
export const ok = part((f = G) => c(0, 0, 16, f) + l('M-7 0 L-2 6 L8 -6', W, 4.5));
export const no = part((f = R) => c(0, 0, 16, f) + l('M-6 -6 L6 6 M6 -6 L-6 6', W, 4.5));
export const plus = part((f = G) => c(0, 0, 16, f) + l('M-8 0 H8 M0 -8 V8', W, 4.5));
export const minus = part((f = R) => c(0, 0, 16, f) + l('M-8 0 H8', W, 5));
export const qm = part((f = V) => c(0, 0, 16, f) + txt(0, 8, 23, '?', W));
export const ex = part((f = R) => c(0, 0, 16, f) + l('M0 -8 V2', W, 4.5) + dot(0, 8, 2.6, W));
export const num = part((s, f = B) => c(0, 0, 16, f) + txt(0, 7, 20, s, W));
export const warn = part(() => p('M0 -26 L28 22 H-28 Z', Y) + l('M0 -9 V7', N, 5) + dot(0, 15, 3));
export const ban = part((b = '') => c(0, 0, 28, W) + b + `<circle cx="0" cy="0" r="25" fill="none" stroke="${R}" stroke-width="7"/>` + l('M-17 -17 L17 17', R, 7) + `<circle cx="0" cy="0" r="28.500" fill="none"/>`);
export const check = (x, y, s = 1, f = G) => at(x, y, s, l('M-14 0 L-4 11 L16 -12', N, 13) + l('M-14 0 L-4 11 L16 -12', f, 8));
export const cross = (x, y, s = 1, f = R) => at(x, y, s, l('M-11 -11 L11 11 M11 -11 L-11 11', N, 13) + l('M-11 -11 L11 11 M11 -11 L-11 11', f, 8));
export const star = part((f = Y) => p('M0 -28 L8 -9 L28 -8 L12 5 L18 25 L0 13 L-18 25 L-12 5 L-28 -8 L-8 -9 Z', f));
export const heart = part((f = R) => p('M0 24 C-34 2 -28 -22 -13 -22 Q-4 -22 0 -12 Q4 -22 13 -22 C28 -22 34 2 0 24 Z', f));
export const bolt = part((f = Y) => p('M6 -30 L-16 4 H-2 L-6 30 L18 -8 H3 Z', f));
export const spark = (x, y, R0 = 40, k = 8, f = Y, len = 9, w = 5) => row(k, 0, 0, 0, 0, (_, __, i) => { const a = (i / k) * 2 * Math.PI - Math.PI / 2; return l(`M${n2(x + R0 * Math.cos(a))} ${n2(y + R0 * Math.sin(a))} L${n2(x + (R0 + len) * Math.cos(a))} ${n2(y + (R0 + len) * Math.sin(a))}`, f, w); });
export const burst = part((f = Y) => p('M0 -30 L7 -17 L20 -23 L18 -9 L31 -3 L19 5 L24 19 L10 16 L3 30 L-6 18 L-19 24 L-18 10 L-31 5 L-20 -4 L-25 -18 L-10 -16 Z', f));
export const speed = (x, y, w = 16, f = Z) => l(`M${x} ${y} h${w} M${x - 6} ${y + 10} h${w} M${x} ${y + 20} h${w}`, f, 4);

// ---------- Người ----------
const FACE = {
  happy: () => dot(-5, 2, 1.8) + dot(5, 2, 1.8) + l('M-4 6.5 Q0 10 4 6.5', N, 2),
  sad: () => dot(-5, 2, 1.8) + dot(5, 2, 1.8) + l('M-4 9.500 Q0 6 4 9.5', N, 2),
  flat: () => dot(-5, 2, 1.8) + dot(5, 2, 1.8) + l('M-3.5 8 H3.5', N, 2),
  wow: () => dot(-5, 1.5, 2) + dot(5, 1.500, 2) + dot(0, 8, 2.6),
  talk: () => dot(-5, 1.5, 1.8) + dot(5, 1.5, 1.8) + p('M-4 6 H4 Q3 11.500 0 11.5 Q-3 11.5 -4 6 Z', R, 'stroke="none"'),
  angry: () => dot(-5, 3, 1.8) + dot(5, 3, 1.8) + l('M-8.500 -1.5 L-3 1 M8.5 -1.5 L3 1', N, 2) + l('M-4 9.5 Q0 6.5 4 9.5', N, 2),
  worry: () => dot(-5, 2.5, 1.8) + dot(5, 2.5, 1.8) + l('M-8.5 0 L-3.500 -2 M8.5 0 L3.5 -2', N, 1.8) + l('M-4 9 Q-2 7 0 9 Q2 11 4 9', N, 1.8),
  sleep: () => l('M-8 2 Q-5 5 -2.500 2 M8 2 Q5 5 2.5 2', N, 2) + l('M-3 8 Q0 9.5 3 8', N, 1.8),
  joy: () => l('M-8 3 Q-5 -1 -2.5 3 M8 3 Q5 -1 2.500 3', N, 2) + p('M-5 6 H5 Q4 12 0 12 Q-4 12 -5 6 Z', W, 'stroke-width="1.5"'),
};
const HAIRS = {
  short: (h) => p('M-14 0 Q-15 -16 0 -16 Q15 -16 14 0 Q9 -3 7 -8 Q-2 -2 -14 0 Z', h),
  bun: (h) => c(0, -18, 6, h) + p('M-14 1 Q-15 -16 0 -16 Q15 -16 14 1 Q10 -7 0 -8 Q-10 -7 -14 1 Z', h),
  long: (h) => p('M-14 1 Q-15 -16 0 -16 Q15 -16 14 1 Q8 -2 5 -8 Q-3 -2 -14 1 Z', h),
  bald: () => '',
};
const HATS = {
  chef: () => p('M-11 -8 V-16 Q-20 -18 -16 -26 Q-10 -31 -5 -27 Q0 -33 6 -27 Q13 -31 17 -24 Q19 -17 11 -16 V-8 Z', W),
  cap: (f) => p('M-14 -4 Q-14 -18 0 -18 Q14 -18 14 -4 Z', f) + p('M0 -7 H21 Q22 -3 18 -3 H0 Z', N),
  hard: () => p('M-15 -4 Q-15 -19 0 -19 Q15 -19 15 -4 Z', Y) + r(-18, -6, 36, 4, Y, 2) + l('M0 -18 V-8', N, 2),
  grad: () => p('M-11 -10 H11 V-4 Q0 -8 -11 -4 Z', N) + p('M0 -23 L23 -14 L0 -5 L-23 -14 Z', N) + l('M16 -14 V-3', Y, 2.5) + dot(16, -2, 2.5, Y),
  crown: () => p('M-12 -8 L-14 -23 L-6 -16 L0 -26 L6 -16 L14 -23 L12 -8 Z', Y),
  police: () => p('M-16 -12 Q-18 -20 0 -22 Q18 -20 16 -12 L13 -6 H-13 Z', N) + dot(0, -14, 3, Y),
};
/** Người bán thân, tâm = đầu. spec: màu áo + các từ khoá, vd 'B dark long happy glasses tie chef' */
export const P = (x, y, s, spec = 'B') => {
  const k = new Set(spec.split(' ')), shirt = COLORS[spec.split(' ')[0]] ?? B, has = (a) => a.find((v) => k.has(v));
  const skin = k.has('dark') ? SKIN2 : SKIN;
  const hc = k.has('gray') ? A : k.has('blond') ? Y : k.has('ginger') ? O : k.has('brown') ? M : HAIR;
  const hs = has(['long', 'bun', 'bald']) ?? 'short', hat = has(Object.keys(HATS));
  return at(x, y, s,
    (hs === 'long' ? p('M-15 -2 Q-16 -17 0 -17 Q16 -17 15 -2 L17 20 H-17 Z', hc) : '') +
    p('M-22 44 V34 Q-22 17 -5 16 H5 Q22 17 22 34 V44 Z', shirt) + r(-5, 9, 10, 11, skin, 4) +
    (k.has('coat') ? p('M-22 44 V34 Q-22 17 -6 16 L0 30 L6 16 Q22 17 22 34 V44 H5 L0 30 L-5 44 Z', W) : '') +
    (k.has('tie') ? p('M-3 20 H3 L5 36 L0 41 L-5 36 Z', R) : '') +
    (k.has('steth') ? l('M-8 18 Q-8 32 0 32 Q8 32 8 18 M0 32 V37', N, 2.5) + c(0, 39, 3.5, A) : '') +
    (k.has('medal') ? l('M-6 18 L0 30 L6 18', R, 3) + c(0, 33, 5.5, Y) : '') +
    (k.has('bow') ? p('M0 21 L-9 16 V27 Z M0 21 L9 16 V27 Z', R) : '') +
    (k.has('apron') ? p('M-10 24 H10 V44 H-10 Z', W) + l('M-10 24 L-7 17 M10 24 L7 17', N, 2) : '') +
    c(0, 0, 13, skin) + HAIRS[hs](hc) + (hat ? HATS[hat](k.has('capR') ? R : O) : '') +
    (FACE[has(Object.keys(FACE)) ?? 'happy']()) +
    (k.has('glasses') ? `<g fill="${W}" fill-opacity=".35" stroke-width="1.8"><circle cx="-5" cy="2" r="4.6"/><circle cx="5" cy="2" r="4.6"/></g>` : '') +
    (k.has('beard') ? p('M-10 7 Q0 4 10 7 Q8 16 0 17 Q-8 16 -10 7 Z', hc) + l('M-3 9.500 H3', N, 1.8) : '') +
    (k.has('headset') ? l('M-14 1 Q-14 -17 0 -17 Q14 -17 14 1', Z, 3.5) + r(-17, -2, 6, 10, Z, 3) + r(11, -2, 6, 10, Z, 3) + l('M-14 8 Q-12 13 -4 12', Z, 2) : '') +
    (k.has('mask') ? p('M-10 4 H10 V9 Q6 14 0 14 Q-6 14 -10 9 Z', S) : ''));
};
const POSE = {
  stand: ['M0 -20 L-11 -4', 'M0 -20 L11 -4', 'M0 0 L-6 28', 'M0 0 L6 28'],
  walk: ['M0 -20 L-12 -6', 'M0 -20 L13 -8', 'M0 0 L-12 27', 'M0 0 L7 12 L10 28'],
  run: ['M0 -20 L-12 -10 L-19 -18', 'M0 -20 L12 -10 L19 -20', 'M0 0 L-11 12 L-24 10', 'M0 0 L14 7 L10 25'],
  up: ['M0 -20 L-17 -42', 'M0 -20 L17 -42', 'M0 0 L-8 28', 'M0 0 L8 28'],
  out: ['M0 -20 L-22 -20', 'M0 -20 L22 -20', 'M0 0 L-8 28', 'M0 0 L8 28'],
  point: ['M0 -20 L-10 -4', 'M0 -20 L25 -26', 'M0 0 L-6 28', 'M0 0 L6 28'],
  wave: ['M0 -20 L-10 -4', 'M0 -20 L14 -24 L19 -42', 'M0 0 L-6 28', 'M0 0 L6 28'],
  push: ['M0 -20 L20 -22', 'M0 -18 L20 -12', 'M0 0 L-17 26', 'M0 0 L8 12 L4 28'],
  carry: ['M0 -19 L8 -6 L20 -9', 'M0 -19 L6 -3 L20 -5', 'M0 0 L-8 28', 'M0 0 L8 28'],
  sit: ['M0 -20 L12 -8', 'M0 -20 L14 -10', 'M0 0 L16 0 L16 24', 'M0 0 L18 2 L20 24'],
  climb: ['M0 -20 L14 -38', 'M0 -20 L16 -22', 'M0 0 L-6 28', 'M0 0 L14 4 L13 18'],
  think: ['M0 -20 L-11 -6 L2 -4', 'M0 -20 L11 -10 L5 -26', 'M0 0 L-6 28', 'M0 0 L6 28'],
  hips: ['M0 -20 L-14 -10 L-4 -2', 'M0 -20 L14 -10 L4 -2', 'M0 0 L-8 28', 'M0 0 L8 28'],
  bow: ['M0 -20 L6 -2', 'M0 -20 L12 -4', 'M0 0 L-4 28', 'M0 0 L6 28'],
};
/** Người toàn thân, tâm = hông (đầu ở y-34, chân ở y+28). spec: màu áo + dáng + mặt/tóc như P */
export const F = (x, y, s, spec = 'O stand') => {
  const k = spec.split(' '), pose = POSE[k.find((v) => POSE[v])] ?? POSE.stand, f = COLORS[k[0]] ?? O;
  const set = new Set(k), skin = set.has('dark') ? SKIN2 : SKIN, hat = k.find((v) => HATS[v]);
  const hc = set.has('gray') ? A : set.has('blond') ? Y : set.has('ginger') ? O : set.has('brown') ? M : HAIR;
  const hs = k.find((v) => v === 'long' || v === 'bun' || v === 'bald') ?? 'short';
  const ends = pose.slice(0, 2).map((d) => d.split('L').pop().trim().split(' '));
  return at(x, y, s, tube(pose[0], f, 5) + tube(pose[2], N, 5) + tube(pose[3], N, 5) + r(-7, -24, 14, 27, f, 6) + tube(pose[1], f, 5) +
    ends.map(([a, b]) => c(a, b, 3.4, skin, 'stroke-width="2"')).join('') +
    at(0, -35, 0.86, (hs === 'long' ? p('M-15 -2 Q-16 -17 0 -17 Q16 -17 15 -2 L16 15 H-16 Z', hc) : '') + c(0, 0, 13, skin) + HAIRS[hs](hc) + (hat ? HATS[hat](O) : '') + FACE[k.find((v) => FACE[v]) ?? 'happy']()));
};
export const crowd = (list, s = 0.8) => list.map(([x, y, sp]) => P(x, y, s, sp)).join('');
export const palm = part((sk = 0, cuff = B) => p('M-30 4 H-12 L-2 -2 Q6 -5 10 1 L26 -4 Q33 -4 31 2 L12 16 Q8 19 0 19 H-30 Z', sk ? SKIN2 : SKIN) + r(-36, 0, 12, 23, cuff, 3)); // bàn tay ngửa
export const thumb = part((f = B, sk = 0) => p('M-12 0 L-2 -12 L0 -26 Q9 -28 9 -16 L8 -7 H22 Q28 -5 24 1 Q27 5 22 9 Q24 14 19 16 Q19 22 12 22 H-4 L-12 18 Z', sk ? SKIN2 : SKIN) + r(-27, -4, 14, 27, f, 3)); // ngón cái giơ lên
export const shake = part((a = B, b = O) => p('M-26 -8 L-6 -10 L14 6 Q17 12 11 13 L-4 14 L-26 8 Z', SKIN) + p('M26 -8 L4 -10 L-9 0 Q-8 7 0 4 L7 1 L18 10 L26 8 Z', SKIN2) + r(-36, -12, 12, 24, a, 3) + r(24, -12, 12, 24, b, 3));
export const finger = part((f = B) => p('M-6 28 V8 L-14 0 Q-16 -7 -9 -6 L-5 -3 V-24 Q-5 -29 0 -29 Q5 -29 5 -24 V-6 Q17 -6 18 2 L16 28 Z', SKIN) + r(-10, 24, 30, 12, f, 3)); // ngón trỏ
export const eye = part((f = B) => p('M-30 0 Q0 -30 30 0 Q0 30 -30 0 Z', W) + c(0, 0, 11, f) + dot(0, 0, 5) + dot(3, -4, 2.2, W));
export const brain = part(() => p('M-2 -22 Q-14 -28 -20 -18 Q-30 -14 -26 -2 Q-32 10 -20 16 Q-14 26 -2 20 Z', K) + p('M2 -22 Q14 -28 20 -18 Q30 -14 26 -2 Q32 10 20 16 Q14 26 2 20 Z', K) + l('M-18 -6 Q-10 -8 -10 0 M-18 8 Q-10 4 -8 12 M18 -6 Q10 -8 10 0 M18 8 Q10 4 8 12', N, 2.4));
export const tooth = part((f = W) => p('M0 -20 Q14 -30 22 -18 Q28 -4 18 10 Q16 28 10 28 Q5 28 4 14 Q0 8 -4 14 Q-5 28 -10 28 Q-16 28 -18 10 Q-28 -4 -22 -18 Q-14 -30 0 -20 Z', f));
export const ear = part(() => p('M-12 6 Q-22 -26 4 -28 Q24 -26 20 -4 Q16 8 8 14 Q6 28 -6 26 Q-14 24 -10 12', SKIN) + l('M-4 -4 Q-6 -18 6 -17 Q14 -14 9 -4 Q2 2 4 10', N, 2.6));

// ---------- Lời nói, ý nghĩ ----------
/** Bong bóng thoại: (x,y) = tâm, đuôi về phía 'l' | 'r' | 'n' (không) */
export const bub = (x, y, w, h, body = '', tail = 'l', f = W) => {
  const a = x - w / 2, b = y - h / 2, t = tail === 'l' ? a + w * 0.28 : a + w * 0.72, q = Math.min(9, h / 3);
  const tl = tail === 'n' ? '' : tail === 'l' ? `L${t + 8} ${b + h} L${t - 5} ${b + h + 11} L${t - 5} ${b + h}` : `L${t + 5} ${b + h} L${t + 5} ${b + h + 11} L${t - 8} ${b + h}`;
  return p(`M${a + q} ${b} H${a + w - q} Q${a + w} ${b} ${a + w} ${b + q} V${b + h - q} Q${a + w} ${b + h} ${a + w - q} ${b + h} ${tl} H${a + q} Q${a} ${b + h} ${a} ${b + h - q} V${b + q} Q${a} ${b} ${a + q} ${b} Z`, f) + `<g transform="translate(${x} ${y})">${body}</g>`;
};
export const dots3 = (f = Z) => dot(-9, 0, 3.2, f) + dot(0, 0, 3.2, f) + dot(9, 0, 3.2, f);
export const think = (x, y, s, body = '', side = -1) => at(x, y, s, c(side * 22, 27, 3.4, W) + c(side * 17, 20, 5, W) + p('M-22 14 Q-34 10 -29 -2 Q-32 -15 -18 -16 Q-10 -26 2 -21 Q14 -27 20 -16 Q33 -14 29 -1 Q34 11 21 14 Q12 21 2 16 Q-10 22 -22 14 Z', W) + `<g transform="translate(0 -2)">${body}</g>`);
export const mega = part((f = R) => p('M-24 -8 H-8 L20 -24 V24 L-8 8 H-24 Z', f) + r(-28, -9, 10, 18, W, 3) + p('M-16 9 H-6 L-3 25 H-12 Z', Z) + l('M26 -10 Q32 0 26 10', N, 3));
export const bell = part((f = Y) => c(0, 22, 6, O) + p('M-22 18 Q-15 10 -15 -4 Q-15 -22 0 -22 Q15 -22 15 -4 Q15 10 22 18 Z', f) + c(0, -24, 4, f));

// ---------- Giấy tờ ----------
export const doc = part((mark = '', f = W) => r(-21, -28, 42, 56, f, 4) + ({
  '': () => lines(-14, -19, [28, 28, 20, 28, 14]), sig: () => lines(-14, -19, [28, 28, 18]) + l('M-14 16 Q-9 4 -6 13 Q-2 20 2 10 Q5 16 14 12', B, 2.8) + bar(-14, 20, 28, 2, Z),
  ok: () => lines(-14, -19, [28, 28, 20]) + at(6, 14, 0.75, c(0, 0, 14, G) + l('M-6 0 L-2 5 L7 -5', W, 4)), no: () => lines(-14, -19, [28, 28, 20]) + at(6, 14, 0.75, c(0, 0, 14, R) + l('M-5 -5 L5 5 M5 -5 L-5 5', W, 4)),
  seal: () => lines(-14, -19, [28, 28, 20]) + p('M2 14 L0 28 L7 24 L14 28 L12 14 Z', R) + c(7, 11, 8, Y), $: () => txt(0, -5, 20, '$', D) + lines(-14, 4, [28, 20, 28]), '%': () => txt(0, -5, 18, '%', R) + lines(-14, 4, [28, 20, 28]),
  chart: () => bar(-13, 2, 7, 14, B) + bar(-3, -6, 7, 22, O) + bar(7, -14, 7, 30, G) + lines(-14, -22, [16]), photo: () => bar(-14, -20, 13, 15, S) + dot(-7.5, -14.500, 3, SKIN) + p('M-12.5 -5 Q-7.5 -14 -2.5 -5 Z', B, 'stroke="none"') + lines(3, -18, [11, 8]) + lines(-14, 2, [28, 28, 18]),
  head: () => bar(-21, -26, 42, 10, B, 2) + lines(-14, -10, [28, 28, 20, 28]), list: () => row(4, -11, -18, 0, 12, (x, y) => dot(x, y, 2.8, O) + bar(x + 6, y - 1.8, 18, 3.5)),
  tick: () => row(4, -12, -18, 0, 12, (x, y, i) => l(`M${x - 3} ${y} l2.500 3 l5 -6`, i < 3 ? G : A, 2.8) + bar(x + 8, y - 1.8, 17, 3.5)), big: (() => ''),
}[mark]?.() ?? mark));
export const papers = part((f = W) => at(5, -3, 1, r(-21, -26, 42, 54, A, 4), 8) + at(0, 0, 1, r(-21, -26, 42, 54, f, 4) + lines(-14, -17, [28, 28, 20, 28])));
export const clip = part((mark = 'tick') => r(-25, -28, 50, 60, M, 5) + r(-20, -21, 40, 48, W, 2) + r(-10, -34, 20, 11, A, 3) + (mark === 'tick' ? row(3, -12, -11, 0, 13, (x, y) => l(`M${x - 3} ${y} l3 3.500 l5.5 -7`, G, 3) + bar(x + 9, y - 2, 16, 3.5)) : mark === 'form' ? row(3, -14, -12, 0, 13, (x, y) => r(x - 1, y - 4, 7, 7, W, 1, 'stroke-width="1.8"') + bar(x + 10, y - 2, 18, 3.5)) : mark));
export const book = part((f = B, mark = '') => r(-22, -28, 44, 56, f, 4) + bar(-22, -26, 7, 52, N, 0) + (mark || r(-8, -17, 23, 12, W, 2)));
export const open = part((l1 = '', l2 = '') => p('M0 -16 Q-14 -24 -31 -18 V18 Q-14 12 0 20 Q14 12 31 18 V-18 Q14 -24 0 -16 Z', W) + l('M0 -16 V19', N, 2.4) + (l1 || l('M-24 -10 Q-14 -13 -6 -8 M-24 -1 Q-14 -4 -6 1 M-24 8 Q-14 5 -6 10', A, 3)) + (l2 || l('M24 -10 Q14 -13 6 -8 M24 -1 Q14 -4 6 1 M24 8 Q14 5 6 10', A, 3)));
export const mail = part((f = W, mark = '') => r(-29, -20, 58, 40, f, 4) + l('M-27 -17 L0 6 L27 -17', N, 2.6) + mark);
export const folder = part((f = Y, tab = '') => p('M-29 22 V-18 Q-29 -22 -25 -22 H-9 L-4 -15 H25 Q29 -15 29 -11 V22 Z', f) + r(-29, -8, 58, 30, C, 3, `style="fill:${f}"`) + tab);
export const cal = part((mark = '', f = R) => r(-26, -22, 52, 48, W, 5) + p('M-26 -8 V-18 Q-26 -22 -21 -22 H21 Q26 -22 26 -18 V-8 Z', f) + l('M-13 -27 V-17 M13 -27 V-17', N, 4.5) + (mark || row(3, 0, 0, 0, 0, (_, __, j) => row(4, -19, -2 + j * 9, 11, 0, (x, y) => bar(x, y, 6, 6))).toString()));
export const news = part(() => r(-28, -24, 56, 48, W, 3) + bar(-22, -19, 44, 7, N) + bar(-22, -7, 20, 16, S) + lines(3, -7, [19, 19, 19], 6.5, A, 3) + lines(-22, 13, [44, 30], 6, A, 3));
export const ticket = part((f = Y, mark = '') => p('M-30 -16 H30 V-6 Q22 0 30 6 V16 H-30 V6 Q-22 0 -30 -6 Z', f) + l('M12 -13 V13', N, 2, 'stroke-dasharray="4 4"') + (mark || at(-8, 0, 0.32, p('M0 -28 L8 -9 L28 -8 L12 5 L18 25 L0 13 L-18 25 L-12 5 L-28 -8 L-8 -9 Z', W))));
export const card = part((f = B) => r(-29, -19, 58, 38, f, 5) + bar(-29, -11, 58, 8, N, 0) + r(-22, 4, 11, 8, Y, 2, 'stroke-width="1.6"') + bar(4, 6, 18, 4, W));
export const idcard = part((f = I, body = '') => r(-30, -20, 60, 40, f, 5) + r(-24, -12, 19, 24, W, 2, 'stroke-width="1.800"') + dot(-14.5, -4, 4.500, SKIN) + p('M-22 11 Q-14.5 -3 -7 11 Z', B, 'stroke="none"') + (body || lines(1, -9, [22, 22, 14], 8, Z)));
export const pass = part((f = N) => r(-20, -28, 40, 56, f, 4) + `<g fill="none" stroke="${Y}" stroke-width="2.4"><circle cx="0" cy="-4" r="11"/><path d="M-11 -4 H11 M0 -15 Q-7 -4 0 7 Q7 -4 0 -15"/></g>` + bar(-10, 14, 20, 3.5, Y));
export const map = part(() => p('M-30 -18 L-10 -24 L10 -18 L30 -24 V18 L10 24 L-10 18 L-30 24 Z', C) + l('M-10 -23 V17 M10 -17 V23', T, 2.4) + l('M-22 10 Q-16 -8 -4 2 T18 -8', R, 3, 'stroke-dasharray="5 5"'));
export const stamp = part((f = R) => p('M-7 -26 Q-9 -34 0 -34 Q9 -34 7 -26 L6 -8 H-6 Z', M) + r(-20, -8, 40, 12, M, 3) + r(-22, 4, 44, 7, f, 2));
export const pen = part((f = B) => p('M-5 14 L0 28 L5 14 Z', SKIN) + r(-5, -24, 10, 38, f) + r(-5, -30, 10, 8, K, 2));
export const seal = part((f = Y) => p('M-10 8 L-15 30 L-5 25 L0 32 L5 25 L15 30 L10 8 Z', R) + c(0, -4, 20, f) + c(0, -4, 13, W) + l('M-6 -4 L-1 1 L7 -9', G, 4));

// ---------- Thời gian ----------
export const clock = part((hm = [270, 0], f = W) => { const h = (a, q) => `${n2(q * Math.cos((a - 90) * Math.PI / 180))} ${n2(q * Math.sin((a - 90) * Math.PI / 180))}`; return c(0, 0, 28, N) + c(0, 0, 22, f, 'stroke="none"') + l('M0 -20 V-17 M0 20 V17 M-20 0 H-17 M20 0 H17', Z, 2.4) + l(`M0 0 L${h(hm[0], 11)} M0 0 L${h(hm[1], 16)}`, N, 4) + dot(0, 0, 3, R); });
export const alarm = part((hm) => l('M-16 22 L-22 29 M16 22 L22 29', N, 5) + c(-18, -20, 8, R) + c(18, -20, 8, R) + c(0, 0, 25, R) + c(0, 0, 18, W, 'stroke-width="2"') + l(hm ?? 'M0 -11 V0 L8 5', N, 3.6));
export const watch = part((d = 'M0 0 L9 -9') => r(-5, -34, 10, 10, Z, 2) + l('M20 -20 L25 -25', N, 5) + c(0, 2, 26, Y) + c(0, 2, 19, W, 'stroke-width="2"') + at(0, 2, 1, l(d, R, 4) + dot(0, 0, 3)));
export const glass = part(() => p('M-15 -24 H15 Q15 -8 3 0 Q15 8 15 24 H-15 Q-15 8 -3 0 Q-15 -8 -15 -24 Z', I) + p('M-10 -12 H10 Q8 -5 0 0 Q-8 -5 -10 -12 Z M-12 23 Q-10 12 0 10 Q10 12 12 23 Z', Y, 'stroke="none"') + r(-20, -30, 40, 7, M, 3) + r(-20, 23, 40, 7, M, 3));

// ---------- Tiền, biểu đồ ----------
export const coin = part((s = '$', f = Y) => c(0, 0, 20, f) + `<circle cx="0" cy="0" r="14.5" fill="none" stroke="${O}" stroke-width="2"/>` + txt(0, 8, 22, s, M));
export const coins = part((n = 4, f = Y) => row(n, 0, 22, 0, -8, (x, y) => r(-16, y - 4, 32, 8, f, 4)));
export const bill = part((f = G) => r(-30, -17, 60, 34, f, 4) + `<rect x="-25" y="-12" width="50" height="24" rx="2" fill="none" stroke="${W}" stroke-width="1.800"/>` + c(0, 0, 9, W, 'stroke="none"') + txt(0, 5.5, 15, '$', D));
export const cash = part(() => at(5, -9, 1, r(-28, -14, 56, 30, D, 3), -8) + r(-28, -12, 56, 32, G, 3) + c(0, 4, 9, W, 'stroke="none"') + txt(0, 9.5, 15, '$', D) + dot(-20, 4, 2.500, W) + dot(20, 4, 2.5, W));
export const bag$ = part((f = T, s = '$') => p('M-8 -16 L-13 -28 Q0 -22 13 -28 L8 -16 Q28 2 24 18 Q22 28 0 28 Q-22 28 -24 18 Q-28 2 -8 -16 Z', f) + l('M-9 -15 H9', M, 4.5) + txt(0, 15, 24, s, M));
export const wallet = part((f = M) => r(-22, -24, 40, 16, G, 2) + r(-28, -16, 56, 40, f, 6) + r(10, -3, 20, 14, T, 4) + dot(18, 4, 2.6));
export const piggy = part((f = K) => l('M-14 16 V26 M12 16 V26', N, 9) + l('M-14 16 V25 M12 16 V25', f, 5) + e(0, 2, 26, 18, f) + p('M10 -15 L20 -23 L21 -9 Z', f) + r(22, -3, 10, 13, f, 4) + dot(16, -3, 2.4) + bar(-8, -14, 14, 3.5, N) + l('M-26 0 Q-33 -4 -30 -9', N, 3));
export const bars = part((h = [14, 24, 34, 46], f = [B, B, B, G]) => h.map((v, i) => r(-28 + i * 14.5, 26 - v, 11, v, Array.isArray(f) ? f[i % f.length] : f, 2)).join('') + l('M-32 27.500 H32', N, 4));
export const graph = part((d = 'M-22 14 L-8 0 L2 6 L20 -16', f = G, tip = 'M10 -17 L21 -17 L21 -6') => r(-31, -27, 62, 54, W, 5) + l('M-24 -20 V20 H25', Z, 3) + l(d, f, 5) + (tip ? l(tip, f, 5) : ''));
export const pie = part((a = 0.25, f = O, g = S) => { const t = a * 2 * Math.PI, x = 26 * Math.sin(t), y = -26 * Math.cos(t); return c(0, 0, 26, g) + p(`M0 0 V-26 A26 26 0 ${a > 0.5 ? 1 : 0} 1 ${n2(x)} ${n2(y)} Z`, f); });
export const calc = part(() => r(-21, -29, 42, 58, N, 5) + r(-15, -23, 30, 13, I, 2, 'stroke="none"') + row(3, 0, 0, 0, 0, (_, __, j) => row(3, -15, -5 + j * 11, 11, 0, (x, y, i) => bar(x, y, 8, 8, i === 2 ? O : W))));
export const tag = part((s = '%', f = R) => p('M-28 -4 L-4 -26 H22 Q26 -26 26 -22 V4 L2 28 Q0 30 -2 28 L-28 2 Q-30 -1 -28 -4 Z', f) + c(17, -17, 4.5, W) + txt(-2, 10, 22, s, W));
export const chartUp = part(() => l('M-28 -26 V26 H28', N, 4) + p('M-22 20 L-8 4 L2 12 L22 -14 V22 H-22 Z', S, 'stroke="none"') + l('M-22 18 L-8 3 L2 11 L20 -14', B, 5) + p('M12 -17 L24 -20 L23 -7 Z', B));

// ---------- Nhà cửa, địa điểm ----------
export const house = part((f = O, w = C) => r(-21, -4, 42, 32, w, 2) + p('M0 -30 L30 -3 H-30 Z', f) + r(-6, 9, 12, 19, M, 1) + r(9, 5, 9, 9, S, 1, 'stroke-width="1.8"') + r(-18, 5, 9, 9, S, 1, 'stroke-width="1.8"'));
export const office = part((f = B, n = 4) => r(-19, -30, 38, 58, f, 3) + row(n, 0, -23, 0, 11, (_, y) => row(3, -13, y, 10, 0, (x) => bar(x, y, 6, 6, Y, 1))) + r(-5, 18, 10, 10, W, 1));
export const tower = part((f = V) => r(-12, -30, 24, 58, f, 2) + row(5, 0, -24, 0, 10, (_, y) => bar(-7, y, 5, 5, Y, 1) + bar(2, y, 5, 5, Y, 1)));
export const shop = part((f = R, sign = '') => r(-26, -6, 52, 34, C, 2) + r(-20, 4, 20, 14, S, 1) + r(6, 4, 13, 24, M, 1) + row(5, -30, -20, 12, 0, (x, y, i) => p(`M${x} ${y} h12 v12 q-6 7 -12 0 Z`, i % 2 ? W : f)) + (sign ? r(-17, -34, 34, 13, Y, 2) + txt(0, -24, 10, sign) : ''));
export const factory = part((f = Z) => r(12, -28, 10, 30, R, 1) + p('M-28 28 V-2 L-14 -12 V-2 L0 -12 V-2 L14 -12 V-2 H28 V28 Z', f) + row(3, -21, 7, 16, 0, (x, y) => bar(x, y, 9, 8, Y)) + l('M17 -33 Q22 -40 30 -36', A, 5));
export const hosp = part(() => r(-25, -14, 50, 42, W, 3) + r(-12, -30, 24, 58, I, 3) + l('M0 -24 V-10 M-7 -17 H7', R, 5) + r(-5, 14, 10, 14, B, 1) + bar(-21, -4, 6, 7, S) + bar(15, -4, 6, 7, S) + bar(-21, 10, 6, 7, S) + bar(15, 10, 6, 7, S));
export const door = part((f = M, open0 = false) => r(-18, -30, 36, 58, open0 ? Y : f, 2) + (open0 ? p('M-18 -30 L4 -22 V36 L-18 28 Z', f) + dot(-1, 6, 2.4, Y) : dot(11, 0, 3, Y) + bar(-11, -22, 22, 16, T) + bar(-11, 4, 16, 16, T)));
export const sign = part((s = '', f = B) => r(-3, -4, 6, 34, Z) + r(-24, -28, 48, 27, f, 4) + (s.startsWith('<') ? at(0, -14, 1, s) : txt(0, -8, 17, s, W)));
export const post = part((a = B, b = O) => r(-3, -30, 6, 60, M, 2) + p('M-4 -24 H20 L28 -17 L20 -10 H-4 Z', a) + p('M4 -5 H-20 L-28 2 L-20 9 H4 Z', b));
export const pin = part((f = R) => p('M0 30 Q-22 4 -20 -10 A20 20 0 0 1 20 -10 Q22 4 0 30 Z', f) + c(0, -10, 8, W));
export const flag = part((f = R) => l('M-16 -28 V30', N, 5) + p('M-15 -26 Q-4 -33 6 -26 T26 -26 V-4 Q14 2 6 -4 T-15 -4 Z', f));
export const globe = part((f = S) => c(0, 0, 27, f) + p('M-14 -20 Q-2 -26 -2 -14 Q-6 -4 -16 -4 Q-24 -8 -14 -20 Z M4 4 Q18 -4 22 6 Q18 20 8 22 Q-2 14 4 4 Z M12 -20 Q20 -16 22 -10 Q14 -8 10 -14 Z', G, 'stroke-width="1.6"'));
export const mount = part((f = Z) => p('M-32 26 L-6 -26 L20 26 Z', f) + p('M-14 -10 L-6 -26 L2 -10 L-3 -6 L-7 -11 L-10 -6 Z', W) + p('M4 26 L18 0 L32 26 Z', A));
export const bridge = part((f = R) => l('M-30 10 H30', N, 9) + l('M-30 10 H30', f, 4.5) + l('M-16 24 V-16 M16 24 V-16', N, 6) + l('M-30 8 Q-20 0 -16 -14 Q0 16 16 -14 Q20 0 30 8', N, 2.6));
export const stairs = part((n = 4, f = B) => row(n, -30, 28, 60 / n, -52 / n, (x, y, i) => r(x, 28 - (52 / n) * (i + 1), 60 / n, (52 / n) * (i + 1), f)));
export const fence = part(() => row(5, -28, -14, 13, 0, (x, y) => p(`M${x - 4} 22 V${y} l4 -7 l4 7 V22 Z`, T)) + r(-33, -4, 66, 6, T, 1) + r(-33, 10, 66, 6, T, 1));
export const wall = part((f = O) => row(4, 0, -22, 0, 12, (_, y, j) => row(j % 2 ? 3 : 2, j % 2 ? -30 : -20, y, 20, 0, (x) => r(x, y, 20, 12, f, 1))));
export const stage = part((b = '') => r(-38, -30, 76, 52, S, 2) + b + p('M-40 -32 H-14 Q-16 -4 -40 22 Z', R) + p('M40 -32 H14 Q16 -4 40 22 Z', R) + r(-42, -36, 84, 9, R, 3) + r(-42, 20, 84, 11, T, 2));

// ---------- Đi lại ----------
export const plane = part((f = W) => p('M-27 5 Q-28 -5 -18 -5 H16 Q28 -4 30 3 Q28 9 16 9 H-20 Z', f) + p('M-26 -3 L-30 -20 H-21 L-12 -5 Z', R) + p('M2 2 L-10 24 H-1 L16 3 Z', B) + p('M4 -5 L-3 -17 H5 L14 -5 Z', B) + row(4, -8, 0, 7, 0, (x, y) => dot(x, y - 0.5, 1.7, B)) + p('M20 -2 L27 1 H20 Z', S, 'stroke-width="1.4"'));
export const car = part((f = R) => p('M-30 14 V2 Q-30 -4 -22 -5 L-14 -18 Q-12 -21 -8 -21 H8 Q12 -21 15 -18 L22 -5 Q31 -4 31 3 V14 Z', f) + p('M-15 -6 L-9 -16 H-2 V-6 Z M3 -6 V-16 H9 L16 -6 Z', I, 'stroke-width="1.8"') + c(-16, 15, 8, N) + c(17, 15, 8, N) + dot(-16, 15, 3.4, A) + dot(17, 15, 3.4, A) + bar(26, 1, 5, 5, Y));
export const truck = part((f = O) => r(-32, -20, 40, 34, f, 3) + p('M8 -8 H20 L30 3 V14 H8 Z', B) + p('M13 -3 H18 L25 4 H13 Z', I, 'stroke-width="1.6"') + c(-18, 16, 7.5, N) + c(18, 16, 7.5, N) + dot(-18, 16, 3, A) + dot(18, 16, 3, A));
export const bus = part((f = Y) => r(-31, -20, 62, 36, f, 5) + row(4, -26, -13, 13.5, 0, (x, y) => r(x, y, 11, 12, I, 2, 'stroke-width="1.6"')) + c(-16, 17, 7.500, N) + c(16, 17, 7.5, N) + dot(-16, 17, 3, A) + dot(16, 17, 3, A));
export const train = part((f = B) => l('M-13 24 L-20 32 M13 24 L20 32', Z, 4.5) + r(-22, -30, 44, 56, f, 11) + r(-16, -21, 32, 21, I, 5) + l('M0 -21 V0', N, 2) + p('M-22 7 H22 V14 Q22 26 11 26 H-11 Q-22 26 -22 14 Z', N) + dot(-13, 15, 3.6, Y) + dot(13, 15, 3.6, Y));
export const ship = part((f = R) => r(-14, -8, 32, 13, W, 2) + r(-2, -24, 11, 17, Y, 1) + dot(-7, -1, 2.4, B) + dot(2, -1, 2.4, B) + dot(11, -1, 2.4, B) + p('M-31 5 H31 L22 24 H-22 Z', f) + l('M-32 28 q5 -5 10 0 t11 0 t11 0 t11 0 t11 0 t9 0', B, 3.5));
export const boat = ship;
export const suit = part((f = B) => `<path d="M-9 -16 V-25 H9 V-16" fill="none" stroke-width="5"/>` + r(-24, -16, 48, 40, f, 6) + l('M-12 -14 V22 M12 -14 V22', N, 2.6) + dot(-15, 27, 3.4) + dot(15, 27, 3.4));
export const brief = part((f = M) => `<path d="M-9 -14 V-22 H9 V-14" fill="none" stroke-width="4.5"/>` + r(-29, -14, 58, 38, f, 5) + l('M-28 3 H28', N, 2.6) + r(-5, -1, 10, 9, Y, 2));
export const road = part(() => p('M-12 -30 H12 L32 30 H-32 Z', Z) + l('M0 -24 V-16 M0 -8 V2 M0 12 V26', W, 4));
export const light = part((on = 'R') => r(-3, 18, 6, 16, Z) + r(-12, -30, 24, 50, N, 6) + dot(0, -20, 6, on === 'R' ? R : Z) + dot(0, -5, 6, on === 'Y' ? Y : Z) + dot(0, 10, 6, on === 'G' ? G : Z));

// ---------- Đồ vật ----------
export const gear = part((f = A) => row(8, 0, 0, 0, 0, (_, __, i) => at(0, 0, 1, r(-5.500, -29, 11, 12, f, 2), i * 45)) + c(0, 0, 21, f) + c(0, 0, 8.5, W));
export const lens = part((b = '', f = I) => at(0, 0, 1, r(17, -4.5, 20, 9, M, 4), 45) + c(-3, -3, 22, N) + c(-3, -3, 17.500, f, 'stroke="none"') + at(-3, -3, 1, b));
export const bulb = part((f = Y) => p('M-9 14 Q-9 7 -15 0 A18 18 0 1 1 15 0 Q9 7 9 14 Z', f) + r(-8, 14, 16, 11, Z, 3) + l('M-7 19.5 H7', W, 1.8) + l('M-4 12 V0 L0 4 L4 0 V12', O, 2.4));
export const target = part(() => c(0, 0, 28, R) + c(0, 0, 20, W) + c(0, 0, 12, R) + dot(0, 0, 4.5, W));
export const dart = (x, y, s = 1) => at(x, y, s, l('M0 0 L20 -20', N, 7) + l('M0 0 L20 -20', Y, 3) + p('M17 -17 L19 -28 L28 -34 L28 -26 L36 -26 L30 -18 Z', B));
export const cup = part((f = Y, s = '') => `<path d="M-15 -20 H-26 Q-26 0 -11 2 M15 -20 H26 Q26 0 11 2" fill="none" stroke-width="4"/>` + r(-4, 6, 8, 12, f) + p('M-17 -26 H17 Q18 10 0 12 Q-18 10 -17 -26 Z', f) + r(-14, 17, 28, 10, M, 2) + (s ? txt(0, -4, 18, s, M) : at(0, -9, 0.32, p('M0 -28 L8 -9 L28 -8 L12 5 L18 25 L0 13 L-18 25 L-12 5 L-28 -8 L-8 -9 Z', W, 'stroke="none"'))));
export const medal = part((s = '1', f = Y) => p('M-14 -30 H-3 L4 -4 H-5 Z', B) + p('M14 -30 H3 L-4 -4 H5 Z', R) + c(0, 10, 17, f) + txt(0, 17, 19, s, M));
export const key = part((f = Y) => c(-15, 0, 13, f) + c(-15, 0, 5, W) + p('M-3 -4 H29 V10 H22 V4 H16 V8 H10 V4 H-3 Z', f));
export const lock = part((f = Y, open0 = false) => `<path d="M-12 ${open0 ? -8 : -2} V-12 A12 12 0 0 1 12 -12 V${open0 ? -10 : -2}" fill="none" stroke-width="10.500"/>` + l(`M-12 ${open0 ? -8 : -2} V-12 A12 12 0 0 1 12 -12 V${open0 ? -10 : -2}`, A, 5.5) + r(-21, -4, 42, 32, f, 5) + dot(0, 9, 4) + l('M0 9 V18', N, 4));
export const shield = part((f = B, mark = '') => p('M0 -30 Q12 -22 25 -22 V2 Q25 20 0 30 Q-25 20 -25 2 V-22 Q-12 -22 0 -30 Z', f) + (mark || l('M-10 0 L-2 9 L12 -8', W, 6)));
export const box = part((f = T, mark = '') => p('M-27 -10 L0 -20 L27 -10 V18 L0 29 L-27 18 Z', f) + p('M-27 -10 L0 1 L27 -10 L0 -20 Z', C) + l('M0 1 V28', N, 2.4) + mark);
export const crate = part((f = T, mark = '') => r(-24, -20, 48, 42, f, 3) + bar(-5, -19, 10, 40, C, 0) + mark);
export const openbox = part((f = T) => p('M-24 -4 L-32 -16 L-6 -16 L0 -4 Z M24 -4 L32 -16 L6 -16 L0 -4 Z', C) + r(-24, -4, 48, 30, f, 2));
export const gift = part((f = R, g = Y) => p('M0 -15 Q-18 -30 -17 -17 Q-14 -12 0 -15 Q18 -30 17 -17 Q14 -12 0 -15 Z', g) + r(-22, -4, 44, 30, f, 2) + r(-26, -14, 52, 12, f, 2) + bar(-4, -13, 8, 38, g, 0));
export const cart = part((b = '') => b + l('M-31 -20 H-22 L-13 12 H20', N, 4.500) + p('M-20 -12 H28 L21 7 H-14 Z', S) + l('M-9 -11 L-5 6 M4 -11 V6 M17 -11 L13 6', N, 2) + c(-8, 21, 5, N) + c(16, 21, 5, N));
export const bagS = part((f = O, mark = '') => p('M-21 -10 H21 L25 28 H-25 Z', f) + `<path d="M-10 -4 V-14 A10 10 0 0 1 10 -14 V-4" fill="none" stroke-width="3.5"/>` + mark);
export const laptop = part((b = '', f = I) => r(-25, -24, 50, 36, N, 4) + r(-21, -20, 42, 28, f, 1, 'stroke="none"') + at(0, -6, 1, b) + p('M-31 12 H31 L27 20 H-27 Z', A));
export const pc = part((b = '', f = I) => r(-5, 14, 10, 10, Z) + r(-16, 23, 32, 5, Z, 2) + r(-30, -27, 60, 42, N, 4) + r(-26, -23, 52, 34, f, 1, 'stroke="none"') + at(0, -6, 1, b));
export const phone = part((b = '', f = I) => r(-16, -30, 32, 60, N, 6) + r(-12.500, -23, 25, 45, f, 1, 'stroke="none"') + dot(0, 26, 1.8, W) + b);
export const tel = part((f = R) => p('M-24 -10 Q-26 -24 0 -24 Q26 -24 24 -10 L12 -9 V-14 H-12 V-9 Z', f) + p('M-13 -8 H13 L24 22 H-24 Z', f) + c(0, 7, 8.5, W));
export const printer = part((f = Z) => r(-16, -27, 32, 18, W, 1) + r(-28, -12, 56, 26, f, 4) + dot(20, -5, 2.4, G) + r(-17, 4, 34, 24, W, 1) + lines(-11, 11, [22, 16], 7, A, 3));
export const server = part((f = N) => row(3, 0, -27, 0, 19, (_, y) => r(-22, y, 44, 16, f, 3) + dot(-14, y + 8, 2.4, G) + dot(-7, y + 8, 2.4, Y) + bar(3, y + 6.5, 13, 3, S)));
export const disk = part((f = A) => c(0, 0, 28, f) + p('M0 0 L-9 -26 A27 27 0 0 1 9 -26 Z', S, 'stroke="none"') + p('M0 0 L9 26 A27 27 0 0 1 -9 26 Z', K, 'stroke="none"') + c(0, 0, 9, W) + c(0, 0, 3, Z));
export const usb = part((f = B) => r(-9, -29, 18, 14, A, 1) + r(-13, -16, 26, 44, f, 5) + bar(-5, -26, 3, 5, N) + bar(2, -26, 3, 5, N));
export const cam = part((f = N) => p('M-12 -18 L-8 -25 H8 L12 -18 Z', f) + r(-29, -18, 58, 40, f, 6) + c(0, 2, 14, I) + c(0, 2, 7, B) + bar(17, -12, 7, 5, Y));
export const plug = part((f = O) => l('M-7 -27 V-14 M7 -27 V-14', N, 5) + p('M-15 -14 H15 V-2 Q15 11 0 11 Q-15 11 -15 -2 Z', f) + l('M0 11 Q0 28 16 28', N, 4.5));
export const batt = part((lv = 0.8, f = G) => r(27, -7, 6, 14, N, 2) + r(-29, -15, 56, 30, W, 5) + r(-25, -11, 48 * lv, 22, f, 3, 'stroke="none"'));
export const magnet = part(() => p('M-24 -24 H-9 V4 A9 9 0 0 0 9 4 V-24 H24 V4 A24 24 0 0 1 -24 4 Z', R) + r(-24, -24, 15, 11, W) + r(9, -24, 15, 11, W));
export const link = part((f = B) => at(-11, 7, 1, r(-17, -9, 34, 18, 'none', 9, `stroke-width="11"`) + r(-17, -9, 34, 18, 'none', 9, `style="stroke:${f}" stroke-width="6"`), -35) + at(11, -7, 1, r(-17, -9, 34, 18, 'none', 9, `stroke-width="11"`) + r(-17, -9, 34, 18, 'none', 9, `style="stroke:${O}" stroke-width="6"`), -35));
export const puz = part((f = B) => p('M-20 -18 H-6 Q-10 -29 0 -29 Q10 -29 6 -18 H20 V-4 Q31 -8 31 2 Q31 12 20 8 V22 H-20 Z', f));
export const bin = part((f = Z) => p('M-19 -14 H19 L15 28 H-15 Z', f) + l('M-7 -6 L-5 20 M7 -6 L5 20 M0 -6 V20', W, 2.6) + r(-24, -21, 48, 8, f, 3) + r(-7, -27, 14, 7, f, 2));
export const wrench = part((f = A) => p('M-6 -8 Q-18 -16 -10 -29 L-3 -20 L4 -21 L6 -29 Q16 -18 6 -8 V24 Q0 32 -6 24 Z', f));
export const hammer = part(() => r(-4, -14, 8, 44, M, 3) + p('M-22 -26 H14 Q24 -24 24 -12 H14 L10 -14 H-22 Z', Z));
export const ruler = part((f = Y) => r(-31, -8, 62, 17, f, 2) + row(9, -25, -8, 6.2, 0, (x, y, i) => l(`M${n2(x)} ${y + 1} v${i % 2 ? 5 : 8}`, N, 2)));
export const scis = part(() => l('M-14 -28 L8 10 M14 -28 L-8 10', N, 8) + l('M-14 -28 L8 10 M14 -28 L-8 10', A, 4) + `<g fill="none"><circle cx="-11" cy="18" r="8" stroke-width="9"/><circle cx="11" cy="18" r="8" stroke-width="9"/></g><g fill="none" stroke="${R}" stroke-width="4.500"><circle cx="-11" cy="18" r="8"/><circle cx="11" cy="18" r="8"/></g>`);
export const umb = part((f = R) => l('M0 -26 V20 Q0 28 -7 28 Q-13 28 -13 21', N, 4) + p('M-30 0 Q-28 -26 0 -27 Q28 -26 30 0 Q24 -6 20 0 Q15 -6 10 0 Q5 -6 0 0 Q-5 -6 -10 0 Q-15 -6 -20 0 Q-24 -6 -30 0 Z', f));
export const chair = part((f = B) => l('M-14 6 V28 M14 6 V28', N, 5) + r(-17, -28, 9, 34, f, 3) + r(-17, 0, 35, 9, f, 3));
export const desk = part((f = T) => r(-28, -4, 6, 30, f) + r(22, -4, 6, 30, f) + r(-34, -11, 68, 9, f, 2));
export const table = part((f = W) => l('M0 2 V26 M-12 27 H12', N, 6) + e(0, 0, 33, 7, f));
export const sofa = part((f = R) => r(-27, -18, 54, 28, f, 7) + r(-33, -5, 13, 25, f, 5) + r(20, -5, 13, 25, f, 5) + r(-21, 5, 42, 14, f, 3) + l('M-24 21 V27 M24 21 V27', N, 4));
export const bed = part((f = B) => l('M-31 -22 V24 M31 0 V24', N, 5) + r(-31, 4, 62, 13, W, 2) + r(-27, -5, 17, 11, W, 4) + p('M-8 -6 H26 Q31 -5 31 1 V10 H-8 Z', f));
export const can = part((f = R) => r(-14, -24, 28, 50, f, 5) + bar(-13, -12, 26, 18, W, 0) + e(0, -23, 14, 4, A));
export const broom = part(() => r(-2.500, -32, 5, 36, M, 2) + p('M-9 4 H9 L15 28 H-15 Z', Y) + l('M-6 12 L-8 27 M0 12 V27 M6 12 L8 27', M, 2));
export const dice = part((f = W) => r(-20, -20, 40, 40, f, 8) + dot(-10, -10, 4) + dot(10, 10, 4) + dot(0, 0, 4) + dot(10, -10, 4) + dot(-10, 10, 4));
export const vase = part((f = B) => p('M-7 -26 H7 L5 -14 Q18 -4 16 12 Q14 27 0 27 Q-14 27 -16 12 Q-18 -4 -5 -14 Z', f) + l('M-14 4 Q0 10 14 4', Y, 4));
export const lamp = part((on = true) => r(-3, -6, 6, 30, Z) + r(-15, 22, 30, 6, Z, 3) + p('M-11 -28 H11 L20 -6 H-20 Z', on ? Y : A));
export const torch = part(() => p('M14 -8 L34 -24 V24 L14 8 Z', Y, 'opacity=".7" stroke="none"') + r(-28, -7, 28, 14, N, 3) + p('M0 -7 L14 -13 V13 L0 7 Z', Z));
export const mirror = part((b = '') => r(-4, 20, 8, 10, M) + r(-14, 27, 28, 5, M, 2) + e(0, -4, 22, 27, M) + e(0, -4, 17, 22, I, 'stroke="none"') + b);
export const robot = part((f = S) => l('M0 -20 V-29', N, 3) + dot(0, -30, 3.5, R) + r(-18, -20, 36, 27, f, 6) + dot(-8, -8, 4) + dot(8, -8, 4) + l('M-7 1 H7', N, 3) + r(-13, 9, 26, 20, f, 4) + l('M-20 12 V22 M20 12 V22', N, 5));
export const flask = part((f = G) => p('M-7 -28 H7 V-10 L23 20 Q25 28 17 28 H-17 Q-25 28 -23 20 L-7 -10 Z', W) + p('M-13 4 H13 L21 20 Q22 26 17 26 H-17 Q-22 26 -21 20 Z', f, 'stroke="none"') + dot(-4, 14, 3, W) + dot(6, 19, 2.4, W) + r(-10, -31, 20, 6, A, 2));
export const scope = part(() => r(-20, 22, 40, 7, N, 3) + `<path d="M8 22 Q24 10 14 -8" fill="none" stroke-width="7"/>` + at(-1, -8, 1, r(-6, -22, 12, 32, B, 3) + r(-4, 10, 8, 7, Z, 1) + r(-7, -27, 14, 6, N, 2), 20) + r(-20, 12, 24, 5, Z, 2));
export const tube1 = part((f = R) => r(-8, -26, 16, 54, W, 8) + p('M-6.5 0 H6.5 V20 Q6.5 26.500 0 26.500 Q-6.5 26.5 -6.5 20 Z', f, 'stroke="none"') + r(-11, -29, 22, 6, A, 2));
export const pill = part((f = R) => r(-28, -12, 56, 24, W, 12) + p('M0 -12 H-16 A12 12 0 0 0 -16 12 H0 Z', f));
export const meds = part((f = O) => r(-14, -30, 28, 12, W, 3) + r(-19, -18, 38, 46, f, 5) + r(-19, -6, 38, 22, W) + l('M0 -2 V12 M-7 5 H7', R, 4.5));
export const syr = part(() => l('M0 14 V32', N, 2.6) + r(-9, -16, 18, 30, I, 2) + p('M-7.500 -2 H7.5 V12.500 H-7.5 Z', G, 'stroke="none"') + r(-2.5, -28, 5, 13, Z) + r(-9, -33, 18, 6, Z, 2));
export const steth = part(() => `<path d="M-18 -26 V-10 Q-18 6 -4 6 Q10 6 10 -10 V-26 M-4 6 V14 Q-4 27 10 27 Q22 27 22 12" fill="none" stroke-width="4.500"/>` + c(22, 6, 7.500, A));
export const temp = part((lv = 0.7, f = R) => r(-7, -30, 14, 48, W, 7) + c(0, 19, 11, f) + r(-3, 12 - 34 * lv, 6, 34 * lv, f, 3, 'stroke="none"'));
export const bandage = part(() => r(-29, -10, 58, 20, SKIN, 10) + r(-10, -10, 20, 20, C) + dot(-4, -3, 1.6) + dot(4, -3, 1.6) + dot(-4, 4, 1.6) + dot(4, 4, 1.6));

// ---------- Ăn uống ----------
export const plate = part((b = '') => c(0, 0, 28, W) + c(0, 0, 19, I, 'stroke="none"') + b);
export const cutl = part(() => l('M-24 -26 V26 M-29 -26 V-14 Q-24 -8 -19 -14 V-26', N, 3.4) + p('M22 -26 Q31 -14 26 2 H22 Z', A) + l('M23.5 2 V26', N, 4));
export const pizza = part(() => p('M-24 -20 Q0 -32 24 -20 L0 30 Z', Y) + p('M-26 -18 Q0 -32 26 -18 L24 -11 Q0 -23 -24 -11 Z', T) + dot(-6, -6, 4, R) + dot(7, -3, 4, R) + dot(0, 11, 3.5, R));
export const burger = part(() => p('M-26 -4 Q-26 -24 0 -24 Q26 -24 26 -4 Z', T) + p('M-28 -4 H28 Q26 4 20 0 T8 0 T-6 0 T-18 0 T-28 -4 Z', G) + r(-26, 2, 52, 9, M, 4) + r(-25, 11, 50, 11, T, 5) + dot(-8, -15, 1.6, C) + dot(4, -18, 1.6, C) + dot(13, -12, 1.6, C));
export const apple = part((f = R) => p('M0 -12 Q-20 -24 -25 -4 Q-25 22 -8 27 Q0 24 8 27 Q25 22 25 -4 Q20 -24 0 -12 Z', f) + l('M0 -12 Q0 -22 7 -28', M, 4) + p('M2 -19 Q14 -30 20 -20 Q12 -12 2 -19 Z', G));
export const cake = part((f = K) => r(-26, 0, 52, 25, f, 4) + p('M-26 4 V-4 Q-26 -8 -22 -8 H22 Q26 -8 26 -4 V4 Q19 12 13 4 Q6 12 0 4 Q-6 12 -13 4 Q-19 12 -26 4 Z', W) + r(-2.500, -22, 5, 14, B) + p('M0 -33 Q6 -26 0 -22 Q-6 -26 0 -33 Z', Y));
export const slice = part(() => p('M-26 -4 L20 -18 Q28 -14 27 -4 Z', W) + r(-26, -4, 53, 26, Y, 2) + bar(-26, 6, 53, 5, K, 0) + c(14, -19, 5, R));
export const bowl = part((f = R, s = O) => e(0, -3, 28, 7, s) + p('M-29 -3 Q-27 24 -10 26 H10 Q27 24 29 -3 Q14 6 0 5 Q-14 6 -29 -3 Z', f));
export const steam = (x, y, s = 1, f = Z) => at(x, y, s, l('M-11 8 Q-16 2 -11 -4 T-11 -16 M0 8 Q-5 2 0 -4 T0 -16 M11 8 Q6 2 11 -4 T11 -16', f, 3.4));
export const pot = part((f = Z) => r(-32, -6, 64, 7, N, 3) + r(-24, -10, 48, 34, f, 5) + r(-26, -15, 52, 7, f, 3) + r(-5, -21, 10, 6, N, 2));
export const mug = part((f = R) => `<path d="M16 -10 H25 Q28 8 15 11" fill="none" stroke-width="5"/>` + r(-18, -16, 34, 40, f, 5) + e(-1, -15, 17, 4, M));
export const bottle = part((f = G, lb = W) => p('M-6 -30 H6 V-16 Q14 -10 14 0 V24 Q14 28 10 28 H-10 Q-14 28 -14 24 V0 Q-14 -10 -6 -16 Z', f) + r(-14, 2, 28, 14, lb));
export const drink = part((f = O) => l('M6 -18 L11 -33', R, 4) + p('M-17 -20 H17 L13 28 H-13 Z', I) + p('M-15 -8 H15 L12.500 25.500 H-12.5 Z', f, 'stroke="none"') + bar(-8, -4, 9, 9, C) + bar(1, 6, 8, 8, C));
export const carrot = part(() => p('M-8 -14 Q0 -20 8 -14 Q10 6 0 30 Q-10 6 -8 -14 Z', O) + p('M0 -16 Q-16 -22 -12 -32 Q-2 -30 0 -18 Q2 -32 13 -31 Q15 -21 0 -16 Z', G) + l('M-6 -4 H1 M5 4 H-1', M, 2));
export const bread = part(() => p('M-26 0 Q-30 -18 -12 -18 H12 Q30 -18 26 0 V20 H-26 Z', T) + l('M-12 -10 L-6 -2 M2 -10 L8 -2', M, 3));
export const egg = part(() => p('M0 -24 Q18 -6 18 8 Q18 24 0 24 Q-18 24 -18 8 Q-18 -6 0 -24 Z', C));

// ---------- Trang phục ----------
export const shirt = part((f = B, mark = '') => p('M-10 -24 Q0 -16 10 -24 L22 -19 L32 -4 L22 4 L18 -1 V28 H-18 V-1 L-22 4 L-32 -4 L-22 -19 Z', f) + mark);
export const dress = part((f = K) => p('M-9 -28 L-5 -20 H5 L9 -28 L13 -26 L9 -6 L24 28 H-24 L-9 -6 L-13 -26 Z', f) + l('M-9 -6 H9', N, 3));
export const suitJ = part((f = N) => p('M-10 -26 H10 L25 -18 L28 28 H-28 L-25 -18 Z', f, `stroke="${N}"`) + p('M-9 -26 H9 L0 4 Z', W) + p('M-3 -22 H3 L4 -4 L0 1 L-4 -4 Z', R) + l('M0 6 V27', A, 1.800) + dot(4, 13, 1.8, W) + dot(4, 21, 1.8, W));
export const shoe = part((f = R) => p('M-28 -14 Q-20 -8 -10 -14 L6 2 Q24 4 29 12 V18 H-28 Z', f) + r(-29, 16, 59, 7, W, 3) + l('M-5 -7 L-10 -1 M1 -1 L-4 5', W, 3));
export const hat = part((f = N) => r(-17, -26, 34, 38, f, 3) + bar(-17, 0, 34, 8, R, 0) + e(0, 14, 31, 6, f));
export const crown = part((f = Y) => p('M-26 20 L-30 -16 L-13 0 L0 -24 L13 0 L30 -16 L26 20 Z', f) + dot(0, 9, 4, R) + dot(-14, 10, 3, B) + dot(14, 10, 3, B));
export const gem = part((f = S) => p('M-18 -20 H18 L30 -4 L0 28 L-30 -4 Z', f) + l('M-29 -4 H29 M-9 -4 L0 26 L9 -4 L0 -19 Z', N, 2));
export const glasses = part(() => `<g fill="${I}" stroke-width="4"><circle cx="-14" cy="0" r="11"/><circle cx="14" cy="0" r="11"/></g>` + l('M-4 -2 Q0 -6 4 -2', N, 4));
export const ring = part((f = Y) => `<circle cx="0" cy="8" r="17" fill="none" stroke-width="10.500"/><circle cx="0" cy="8" r="17" fill="none" stroke="${f}" stroke-width="5.500"/>` + p('M-9 -22 H9 L14 -15 L0 -3 L-14 -15 Z', S));

// ---------- Giải trí ----------
export const note = part((f = B) => l('M-9 18 V-22 L20 -28 V12', N, 5) + l('M-9 -14 L20 -20', N, 5) + e(-15, 19, 9, 7, f) + e(14, 13, 9, 7, f));
export const phones = part((f = B) => `<path d="M-23 6 V-2 A23 23 0 0 1 23 -2 V6" fill="none" stroke-width="6"/>` + r(-29, 2, 13, 23, f, 5) + r(16, 2, 13, 23, f, 5));
export const mic = part((f = Z) => `<path d="M-17 -4 Q-17 14 0 14 Q17 14 17 -4" fill="none" stroke-width="3.6"/>` + l('M0 14 V26 M-11 27 H11', N, 4) + r(-10, -30, 20, 36, f, 10) + l('M-8 -14 H8 M-8 -6 H8', W, 2));
export const guitar = part((f = O) => r(-3, -34, 6, 34, M) + r(-6, -36, 12, 9, N, 2) + p('M0 -8 Q14 -8 11 4 Q22 10 17 22 Q10 32 0 32 Q-10 32 -17 22 Q-22 10 -11 4 Q-14 -8 0 -8 Z', f) + dot(0, 9, 5) + l('M0 -28 V24', C, 1.6));
export const piano = part(() => r(-31, -14, 62, 34, W, 3) + row(7, -22, -14, 8.900, 0, (x) => l(`M${n2(x)} -13 V19`, N, 1.8)) + [-22, -13, 5, 14, 22.500].map((x) => bar(x - 2.8, -13, 5.6, 19, N, 0)).join(''));
export const clapb = part((b = '') => r(-28, -10, 56, 36, N, 3) + b + at(-27, -12, 1, r(0, -10, 56, 10, W, 1) + row(4, 4, 0, 14, 0, (x) => p(`M${x} -10 h7 l-5 10 h-7 Z`, N, 'stroke="none"')), -12));
export const film = part((f = N, b = '') => r(-31, -20, 62, 40, f, 3) + row(6, -26, -17, 9.5, 0, (x) => bar(x, -17, 5, 4, W) + bar(x, 13, 5, 4, W)) + r(-24, -10, 48, 20, I, 1, 'stroke="none"') + b);
export const tv = part((b = '', f = I) => l('M-10 -34 L0 -24 L10 -34', N, 3) + r(-32, -24, 64, 46, N, 6) + r(-27, -19, 54, 36, f, 3, 'stroke="none"') + l('M-14 22 L-18 29 M14 22 L18 29', N, 4) + b);
export const radio = part((f = R) => l('M10 -14 L24 -31', N, 3) + r(-30, -14, 60, 38, f, 5) + c(-14, 5, 12, N) + dot(-14, 5, 5, A) + bar(5, -5, 18, 7, C) + dot(9, 13, 3, W) + dot(19, 13, 3, W));
export const mask = part((f = Y, sad = false) => p('M-22 -24 Q0 -16 22 -24 V2 Q20 26 0 29 Q-20 26 -22 2 Z', f) + (sad ? l('M-14 -5 Q-9 -10 -5 -4 M14 -5 Q9 -10 5 -4', N, 3.4) + l('M-10 16 Q0 4 10 16', N, 4) : l('M-14 -3 Q-9 -10 -5 -3 M14 -3 Q9 -10 5 -3', N, 3.4) + p('M-12 8 Q0 12 12 8 Q9 20 0 20 Q-9 20 -12 8 Z', N)));
export const easel = part((b = '') => l('M-20 30 L-4 -22 M20 30 L4 -22 M0 10 V28', M, 4.5) + r(-27, -27, 54, 40, W, 2) + b);
export const frame = part((b = '', f = Y) => r(-29, -25, 58, 50, f, 3) + r(-22, -18, 44, 36, S, 1) + (b || dot(11, -9, 4.5, Y) + p('M-21 17 L-6 -6 L4 8 L10 2 L21 17 Z', G, 'stroke="none"')));
export const paint = part(() => p('M0 -24 Q30 -24 30 0 Q28 12 16 8 Q6 6 8 16 Q8 26 -4 25 Q-30 22 -30 0 Q-28 -22 0 -24 Z', T) + dot(-16, -6, 5, R) + dot(-3, -14, 5, Y) + dot(13, -11, 5, B) + dot(-15, 9, 5, G));
export const ball = part((f = O) => c(0, 0, 25, f) + l('M-25 0 H25 M0 -25 V25 M-17 -18 Q-4 0 -17 18 M17 -18 Q4 0 17 18', N, 2.6));
export const soccer = part(() => c(0, 0, 25, W) + p('M0 -9 L9 -2 L5 8 H-5 L-9 -2 Z', N) + l('M0 -9 V-24 M9 -2 L23 -8 M5 8 L14 21 M-5 8 L-14 21 M-9 -2 L-23 -8', N, 2.6));
export const dumb = part((f = N) => r(-20, -3, 40, 6, A) + r(-25, -16, 9, 32, f, 3) + r(16, -16, 9, 32, f, 3) + r(-32, -10, 8, 20, f, 3) + r(24, -10, 8, 20, f, 3));
export const game = part((f = V) => p('M-20 -14 H20 Q31 -12 32 10 Q32 22 23 20 L13 9 H-13 L-23 20 Q-32 22 -32 10 Q-31 -12 -20 -14 Z', f) + l('M-16 -8 V4 M-22 -2 H-10', W, 4) + dot(13, -6, 3, Y) + dot(20, 0, 3, R));
export const sat = part(() => at(0, 0, 1, r(-32, -7, 18, 14, B) + r(14, -7, 18, 14, B) + r(-10, -10, 20, 20, A, 3) + l('M0 10 V18', N, 3) + p('M-9 18 Q0 28 9 18 Z', W), -30));

// ---------- Thiên nhiên ----------
export const sun = part((f = Y) => spark(0, 0, 21, 8, f, 8, 5) + c(0, 0, 15, f));
export const cloud = part((f = W) => p('M-20 14 Q-32 14 -30 2 Q-28 -8 -17 -7 Q-12 -22 3 -19 Q15 -18 17 -6 Q31 -6 30 5 Q28 14 18 14 Z', f));
export const rain = (x, y, s = 1, k = 4, f = B) => at(x, y, s, row(k, -18, 0, 12, 0, (a, _, i) => l(`M${a} ${i % 2 ? 6 : 0} l-4 9`, f, 4)));
export const snow = part((f = B) => [0, 60, 120].map((a) => at(0, 0, 1, l('M0 -26 V26 M-6 -20 L0 -13 L6 -20 M-6 20 L0 13 L6 20', f, 4), a)).join(''));
export const tree = part((f = G) => r(-5, 6, 10, 23, M, 1) + p('M0 -30 Q18 -30 17 -16 Q28 -10 22 3 Q18 12 0 11 Q-18 12 -22 3 Q-28 -10 -17 -16 Q-18 -30 0 -30 Z', f));
export const sprout = part((h = 20, f = G) => l(`M0 28 V${28 - h - 8}`, D, 5) + at(0, 28 - h, 1, p('M0 0 Q-22 2 -22 -16 Q-2 -18 0 0 Z M0 -4 Q22 -4 22 -22 Q2 -22 0 -4 Z', f)));
export const soil = (x, y, w = 60) => p(`M${x - w / 2} ${y} Q${x} ${y - 14} ${x + w / 2} ${y} Z`, M);
export const plant = part((f = G) => p('M0 0 Q-22 -4 -20 -26 Q-2 -22 0 0 Q-2 -30 10 -32 Q18 -18 0 0 Q10 -14 25 -12 Q22 2 0 0 Z', f) + p('M-15 2 H15 L11 28 H-11 Z', O));
export const flower = part((f = K) => l('M0 0 V30', D, 4) + p('M0 22 Q14 20 15 10 Q2 10 0 22 Z', G) + [0, 72, 144, 216, 288].map((a) => at(0, -10, 1, e(0, -11, 6.5, 8.500, f), a)).join('') + c(0, -10, 6, Y));
export const leaf = part((f = G) => p('M-20 22 Q-26 -20 22 -24 Q26 18 -12 20 Z', f) + l('M-22 26 Q-8 4 10 -10', N, 2.6));
export const fire = part(() => p('M2 -30 Q22 -12 20 8 Q18 28 0 28 Q-20 28 -20 8 Q-20 -4 -10 -12 Q-9 -4 -4 -4 Q4 -14 2 -30 Z', O) + p('M0 -2 Q11 6 9 16 Q7 25 0 25 Q-9 24 -9 15 Q-8 8 0 -2 Z', Y, 'stroke="none"'));
export const drop = part((f = B) => p('M0 -28 Q20 -2 20 10 A20 18 0 0 1 -20 10 Q-20 -2 0 -28 Z', f) + l('M-10 12 Q-8 19 -1 20', W, 3.6));
export const wave = (x, y, w = 60, f = B, sw = 5) => l(`M${x - w / 2} ${y} ` + row(Math.round(w / 12), 0, 0, 0, 0, (_, __, i) => `q3 ${i % 2 ? 7 : -7} 6 0 t6 0 `), f, sw);
export const fish = part((f = O) => p('M12 0 L28 -14 V14 Z', f) + p('M-28 0 Q-10 -20 14 0 Q-10 20 -28 0 Z', f) + dot(-16, -3, 2.6));
export const dog = part((f = T) => p('M-18 -20 Q-32 -18 -28 4 Q-22 8 -18 -2 Z M18 -20 Q32 -18 28 4 Q22 8 18 -2 Z', M) + p('M-20 -8 Q-20 -24 0 -24 Q20 -24 20 -8 Q20 24 0 24 Q-20 24 -20 -8 Z', f) + dot(-8, -4, 3) + dot(8, -4, 3) + e(0, 7, 5, 3.6, N) + l('M0 10 V14 M-6 14 Q-3 18 0 14 Q3 18 6 14', N, 2.4));
export const cat = part((f = O) => p('M-22 -6 L-22 -27 L-9 -17 H9 L22 -27 V-6 Q24 22 0 23 Q-24 22 -22 -6 Z', f) + dot(-9, -2, 3) + dot(9, -2, 3) + p('M-3 6 H3 L0 10 Z', K, 'stroke-width="1.400"') + l('M0 10 Q-3 14 -6 12 M0 10 Q3 14 6 12 M-14 7 L-26 5 M-14 11 L-25 13 M14 7 L26 5 M14 11 L25 13', N, 2));
export const bird = part((f = B) => p('M-24 4 Q-14 -20 8 -18 Q20 -17 20 -6 L30 -2 L20 2 Q16 20 -6 18 Q-22 16 -32 20 Q-26 12 -24 4 Z', f) + dot(11, -8, 2.6) + p('M-12 2 Q2 -4 6 6 Q-4 14 -12 2 Z', S));
export const bee = part(() => e(0, -14, 8, 11, W) + e(10, -13, 7, 10, W) + e(0, 2, 22, 13, Y) + l('M-6 -9 V13 M4 -10 V14', N, 5) + dot(-14, 0, 2.6));
export const ant = part((f = M) => l('M-8 4 L-14 18 M0 4 V18 M8 4 L14 18 M-19 -8 L-25 -17', N, 2.6) + e(14, 0, 12, 8, f) + c(0, 0, 6, f) + c(-14, -3, 8, f) + dot(-17, -4, 1.8, W));
export const bug = part((f = R) => l('M-14 -6 L-26 -12 M-15 4 H-28 M-14 14 L-25 20 M14 -6 L26 -12 M15 4 H28 M14 14 L25 20 M-5 -18 L-10 -27 M5 -18 L10 -27', N, 3) + c(0, -14, 9, N) + e(0, 6, 16, 19, f) + l('M0 -12 V24', N, 2.6) + dot(-7, 1, 3) + dot(7, 1, 3) + dot(-6, 13, 3) + dot(6, 13, 3));
export const germ = part((f = G) => row(8, 0, 0, 0, 0, (_, __, i) => at(0, 0, 1, l('M0 -16 V-25', N, 4) + dot(0, -26, 4, f), i * 45)) + c(0, 0, 18, f) + dot(-6, -4, 3) + dot(6, -4, 3) + l('M-6 7 Q0 3 6 7', N, 2.6));
