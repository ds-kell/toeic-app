import { A, B, C, D, F, G, I, K, M, N, O, P, R, S, W, Y, Z, apple, arr, at, ball, bar, bars, batt, bed, bottle, bowl, bread, bub, burst, c, can, car, carrot, check, clapb, clip, clock, cup, cutl, cyc, door, dot, dots3, drop, easel, egg, eye, film, finger, flower, frame, game, gear, heart, idcard, key, l, leaf, lens, mask, mega, mount, no, note, ok, open, p, papers, pc, plant, puz, qm, r, row, shirt, shoe, slice, sofa, spark, speed, stairs, star, steam, target, tel, temp, think, tube1, txt } from './kit.mjs';

export default {
  // Thuê xe
  busy: [P(64, 70, 1.3, 'B worry headset'), tel(22, 92, 0.75), papers(106, 92, 0.75), bub(26, 34, 36, 24, dots3(), 'r'), clock(104, 34, 0.7)],
  disappoint: [P(52, 66, 1.45, 'B long sad'), car(98, 34, 0.7, A), no(98, 34, 0.8)],
  intend: [P(38, 78, 1.2, 'G happy'), think(82, 36, 1.35, car(0, 0, 0.48))],
  license: [idcard(64, 62, 1.7, I, l('M2 -8 H22 M2 0 H22', Z, 3) + car(12, 11, 0.3)), ok(108, 26, 0.8)],
  nervously: [P(64, 62, 1.3, 'O worry'), `<circle cx="64" cy="112" r="24" fill="none" stroke-width="12"/><circle cx="64" cy="112" r="24" fill="none" stroke="${Z}" stroke-width="6"/>`, drop(100, 36, 0.3, S), drop(28, 40, 0.3, S), l('M14 66 l7 5 l-7 5 l7 5 M107 66 l7 5 l-7 5 l7 5', R, 4)],
  tempt: [P(40, 76, 1.25, 'B wow'), slice(92, 74, 0.95), spark(92, 72, 34, 8, Y, 6, 4), l('M58 74 Q66 66 62 58', K, 3)],
  thrill: [l('M4 104 Q24 104 34 60 T60 24 T90 82 T126 92', N, 10), l('M4 104 Q24 104 34 60 T60 24 T90 82 T126 92', R, 5), at(84, 52, 0.95, r(-20, -8, 40, 18, B, 6), 58), P(94, 30, 0.6, 'O joy'), l('M80 24 L72 8 M106 24 L116 8', '#F6C9A0', 4), l('M20 78 V122 M44 40 V122 M108 92 V122', Z, 3)],
  // Ăn ngoài
  excite: [F(64, 74, 1.25, 'R up joy'), burst(24, 36, 0.6), burst(106, 36, 0.6, O), star(22, 88, 0.4), star(108, 88, 0.4)],
  flavor: [bowl(64, 82, 1.5), steam(64, 48, 1.4), leaf(100, 34, 0.55), tube1(24, 40, [0.6, 20], R)],
  forget: [P(56, 74, 1.3, 'B worry'), think(92, 32, 1, qm(0, 0, 0.7)), key(28, 28, [0.7, -20]), l('M10 44 h10 M14 52 h8', Z, 3)],
  ingredient: [egg(30, 42, 0.8), carrot(64, 42, 0.85), apple(100, 42, 0.75), bottle(28, 94, 0.8, Y), bread(64, 94, 0.8), can(100, 94, 0.8)],
  patron: [P(46, 62, 1.35, 'G joy'), idcard(94, 88, 0.8, Y, row(3, 6, -3, 8, 0, (x, y) => star(x, y, 0.13, R)) + bar(2, 6, 20, 4, W)), cutl(98, 36, 0.75), heart(18, 30, 0.45)],
  // Ứng tuyển & phỏng vấn
  'be ready for': [F(36, 72, 1.15, 'N hips'), clip(88, 60, 1.2), ok(108, 98, 0.9)],
  'call in': [P(32, 52, 1.05, 'N tie talk'), mega(66, 40, 0.65), F(80, 88, 0.68, 'O walk'), F(106, 88, 0.68, 'G walk'), arr(74, 118, 40, 118, O, 5)].map((x, i) => i === 2 ? F(80, 88, -0.68, 'O walk') : i === 3 ? F(106, 88, -0.68, 'G walk dark') : x),
  confidence: [spark(64, 62, 46, 11, Y, 9, 5), F(64, 74, 1.35, 'R hips')],
  expert: [P(56, 62, 1.45, 'N coat glasses'), pc(98, 90, 0.75, gear(0, 0, 0.32)), star(100, 30, 0.6)],
  present: [easel(80, 46, 1.35, bars(-2, -8, 0.6)), F(26, 76, 1.1, 'N point')],
  weakly: [bed(66, 78, 1.6), batt(92, 32, 0.8, 0.18, R), P(50, 58, 0.8, 'S sad'), r(30, 82, 82, 14, B, 5), temp(20, 30, 0.7, 0.9)],

  // Bất động sản & phòng ban
  collaboration: [puz(44, 60, 1.05, B), puz(98, 60, [-1.05, 0], O), P(30, 98, 0.65, 'B'), P(98, 98, 0.65, 'O dark')].map((x, i) => i === 1 ? at(40, 46, 0.95, p('M-24 -22 H22 V-8 Q34 -12 34 1 Q34 13 22 9 V22 H-24 Z', B)) + at(88, 46, 0.95, p('M-20 -22 H24 V22 H-20 V9 Q-8 13 -8 1 Q-8 -12 -20 -8 Z', O)) : i === 0 ? '' : x),
  concentrate: [P(64, 70, 1.4, 'B flat glasses'), open(64, 110, 0.95), target(104, 28, 0.7), l('M16 30 L36 44 M10 56 L32 60', Y, 5)],
  hamper: [F(34, 68, 1.15, 'O run worry'), l('M22 100 Q50 116 84 98', N, 8), l('M22 100 Q50 116 84 98', A, 4, 'stroke-dasharray="2 8"'), c(100, 98, 16, Z)],
  lobby: [r(10, 20, 108, 88, C, 3), door(98, 82, 0.85, S), sofa(36, 88, 0.85), plant(68, 82, 0.6), l('M54 20 V32', N, 3), p('M40 42 Q42 31 54 31 Q66 31 68 42 Z', Y), frame(28, 48, 0.42)],
  'move up': [stairs(60, 76, 1.65, 4), F(52, 42, 0.7, 'O climb'), arr(18, 66, 46, 20, G, 7), star(106, 14, 0.35)],
  opt: [r(14, 34, 28, 40, W, 4), r(50, 28, 30, 44, Y, 4), r(88, 34, 28, 40, W, 4), check(65, 48, 0.75), finger(68, 96, 0.95)],
  scrutiny: [F(56, 74, 0.85, 'O stand worry'), lens(64, 56, 1.75, '', 'none'), eye(104, 24, 0.6)].map((x, i) => i === 1 ? at(60, 58, 1, `<circle cx="0" cy="0" r="42" fill="${I}" fill-opacity=".45" stroke-width="7"/>` + r(38, -5, 34, 12, M, 5, 'transform="rotate(45)"')) : x),

  // Quy trình văn phòng
  appreciation: [P(38, 64, 1.15, 'O joy'), P(96, 70, 1.05, 'V long joy'), flower(70, 60, 0.95), bub(64, 20, 60, 22, heart(-14, 0, 0.28) + heart(0, 0, 0.28) + heart(14, 0, 0.28), 'l')],
  'bring in': [door(28, 62, 1.25, M, true), F(74, 72, 0.95, 'O walk'), F(104, 72, 0.95, 'G walk dark')].map((x, i) => i ? F(i === 1 ? 74 : 106, 72, -0.95, i === 1 ? 'O walk' : 'G walk dark') : x).concat(arr(106, 112, 56, 112, G, 7)),
  casually: [shirt(42, 46, 1.05, S), p('M20 80 H56 L60 118 H44 L38 94 L32 118 H16 Z', B), shoe(92, 94, 0.95), at(94, 42, 1.3, p('M-16 6 Q-16 -14 0 -14 Q16 -14 16 6 Z', O) + p('M0 2 H28 Q28 8 20 8 H0 Z', N))],
  glimpse: [r(56, 16, 60, 96, M, 3), r(44, 16, 14, 96, S, 1), P(50, 60, 0.95, 'O wow'), r(62, 16, 54, 96, M, 2), dot(72, 68, 3.5, Y), speed(8, 40, 14)],
  outdated: [r(22, 18, 74, 58, C, 5), r(31, 26, 56, 38, D, 4), txt(50, 50, 18, '&gt;_', G), r(14, 80, 90, 16, C, 4), l('M24 88 H92', Z, 3), at(100, 96, 0.9, r(-20, -20, 40, 40, N, 3) + r(-11, -20, 20, 14, A, 1) + r(-13, 2, 26, 18, W, 1)), l('M22 18 L50 40 M22 18 L22 46 M22 18 L58 20 M22 34 Q32 32 38 19 M22 44 Q42 42 50 20', Z, 2)],
  practice: [ball(64, 26, 0.7), F(64, 84, 1.05, 'B up'), cyc(64, 64, 52, G, 5)],
  // Phim ảnh
  movie: [clapb(46, 48, 1.15), at(102, 74, 1.1, c(-10, -20, 8, C) + c(8, -22, 9, C) + c(-1, -28, 8, C) + p('M-19 -14 H19 L13 24 H-13 Z', W) + p('M-11 -13 H-3 L-3 23 H-8 Z M5 -13 H13 L9 23 H4 Z', R, 'stroke="none"')), film(52, 98, 0.9)],
  attainment: [mount(56, 78, 1.35), cup(48, 28, 0.7), F(94, 88, 0.75, 'O up joy')],
  disperse: [[-150, -90, -30, 30, 90, 150].map((a) => { const x = Math.cos(a * Math.PI / 180), y = Math.sin(a * Math.PI / 180); return arr(64 + 14 * x, 64 + 14 * y, 64 + 32 * x, 64 + 32 * y, O, 5) + P(64 + 48 * x, 62 + 46 * y, 0.45, ['B', 'G dark', 'R', 'V bun', 'Y', 'K long'][(a + 150) / 60]); })],
  entertainment: [game(38, 40, 0.95), note(96, 36, 0.8), at(30, 94, 0.85, c(-10, -20, 8, C) + c(8, -22, 9, C) + c(-1, -28, 8, C) + p('M-19 -14 H19 L13 24 H-13 Z', W) + p('M-11 -13 H-3 L-3 23 H-8 Z M5 -13 H13 L9 23 H4 Z', R, 'stroke="none"')), mask(76, 92, 0.75)],
  influence: [P(64, 62, 1, 'R tie'), ...[34, 46, 58].map((q, i) => `<circle cx="64" cy="66" r="${q}" fill="none" stroke="${[O, Y, Y][i]}" stroke-width="3" stroke-dasharray="6 6"/>`), P(20, 96, 0.6, 'R'), P(108, 96, 0.6, 'R bun'), P(20, 34, 0.6, 'R dark'), P(108, 34, 0.6, 'R long')],
  separately: [r(14, 34, 40, 62, B, 4), r(74, 34, 40, 62, O, 4), P(34, 60, 0.8, 'S'), P(94, 60, 0.8, 'Y bun'), l('M64 18 V110', N, 4, 'stroke-dasharray="8 8"')],
};
