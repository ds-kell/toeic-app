import { A, B, C, F, G, M, N, O, P, R, S, T, W, Z, arc, arr, at, bar, bin, bottle, box, bub, bulb, can, cash, clip, cloud, doc, door, drop, ex, heart, house, key, l, lens, light, mug, num, ok, openbox, papers, plug, r, rain, row, sat, shirt, shop, star, sun, think, txt, umb, warn, wave } from './kit.mjs';

export default {
  // Lương & phúc lợi
  compensate: [P(34, 50, 1.05, 'B sad'), r(14, 74, 40, 12, W, 5, 'transform="rotate(-14 34 80)"'), l('M22 90 L32 66', Z, 3), arr(110, 66, 64, 66, G, 7), cash(94, 40, 0.9), P(98, 92, 0.7, 'N tie')],
  eligible: [P(50, 52, 1.5, 'B tie happy'), ok(98, 36, 1.35), clip(98, 86, 0.8)],
  negotiate: [bub(35, 25, 52, 24, l('M-14 0 H14 M8 -5 L14 0 L8 5', B, 3.5), 'l'), bub(93, 25, 52, 24, l('M14 0 H-14 M-8 -5 L-14 0 L-8 5', O, 3.5), 'r'), P(34, 66, 1, 'B'), P(94, 66, 1, 'O dark'), r(10, 98, 108, 12, M, 4), r(52, 91, 24, 8, W, 1)],
  retire: [sun(98, 28, 0.9), umb(66, 50, 1.3), at(56, 92, 1, l('M-26 -12 L-8 8 H24 M-10 8 L-18 20 M18 8 L24 20', N, 5)), P(42, 72, 0.72, 'O gray glasses happy'), wave(64, 116, 120, B)],
  raise: [arr(24, 104, 24, 24, G, 11), arr(104, 104, 104, 24, G, 11), F(64, 76, 1.05, 'O up joy'), r(38, 14, 52, 16, T, 3)],

  // Thuê & cho thuê
  apprehensive: [P(56, 58, 1.6, 'V worry'), at(94, 40, 0.5, drop(0, 0, 1, S)), l('M14 34 l8 6 l-8 6 l8 6 M106 74 l8 6 l-8 6 l8 6', R, 4)],
  'due to': [cloud(34, 32, 0.95, A), rain(32, 48, 0.9), arr(52, 64, 78, 64, O, 8), umb(98, 62, 0.95), P(98, 88, 0.7, 'B')],
  'get out of': [door(38, 62, 1.35, M, true), F(82, 70, 1.1, 'O run'), arr(94, 108, 120, 108, G, 7)],
  lease: [house(40, 48, 1.1), doc(90, 56, 1.05, 'sig'), key(56, 102, 0.9)],
  option: [F(64, 84, 0.95, 'B think'), arr(48, 58, 22, 32, O, 8), arr(80, 58, 106, 32, G, 8), num(22, 18, 0.7, 'A', O), num(106, 18, 0.7, 'B', G), l('M20 114 H108', N, 4)],
  // Kiểm soát chất lượng
  defect: [mug(54, 62, 1.6), l('M42 38 L54 54 L46 64 L58 82', N, 4), warn(100, 30, 0.7)],
  garment: [l('M64 30 V24 Q73 22 70 15 Q65 9 58 14', N, 5), shirt(64, 70, 1.6), r(72, 58, 14, 15, S, 2)],
  inspect: [box(48, 72, 1.25), lens(78, 48, 1.25), clip(104, 98, 0.65)],
  repel: [bottle(26, 72, 1.1, G), l('M14 46 q4 -6 8 0 t8 0', Z, 3), F(92, 72, 1.15, 'O run worry'), l('M50 50 Q58 72 50 94', R, 5), l('M60 56 Q66 72 60 88', R, 4)],
  'take back': [shop(90, 50, 0.95), P(34, 58, 1, 'B'), box(38, 92, 0.6), arc(66, 74, 30, 20, 150, G, 6)],
  'throw out': [bin(84, 82, 1.2), papers(34, 38, [0.7, -20]), arc(52, 62, 38, -80, -5, O, 6)],
  wrinkle: [shirt(64, 66, 1.65, B, l('M-10 -4 q5 5 10 0 t10 0 M-12 8 q6 5 12 0 t12 0 M-10 20 q5 5 10 0 t10 0', N, 2.4)), ex(102, 26, 0.9)],

  // Sức khoẻ
  health: [heart(64, 60, 1.85), l('M22 62 H44 L52 44 L64 84 L74 54 L80 62 H106', W, 6)],
  allow: [light(36, 58, 1.35, 'G'), F(84, 70, 1.15, 'O walk'), ok(108, 26, 0.8)],
  concern: [P(52, 66, 1.4, 'B bun worry'), think(94, 34, 0.95, heart(0, 0, 0.55))],
  incur: [F(56, 74, 1.15, 'B carry sad'), doc(84, 58, 0.75, '$'), arr(100, 14, 90, 34, R, 7), txt(30, 40, 24, '−$', R)],
  personnel: [P(28, 52, 0.9, 'R bun'), P(100, 52, 0.9, 'G dark'), P(64, 60, 1.25, 'B tie'), r(30, 100, 68, 16, W, 4), bar(38, 106, 52, 4, Z)],
  // Thiết bị văn phòng
  'be in charge of': [P(64, 48, 1.2, 'N tie'), P(26, 92, 0.75, 'O'), P(64, 98, 0.75, 'G bun'), P(102, 92, 0.75, 'V dark'), star(94, 26, 0.6)],
  initiative: [F(80, 70, 1.05, 'O point'), bulb(28, 34, 0.9), F(22, 84, 0.72, 'A stand flat'), F(46, 84, 0.72, 'A stand flat'), arr(92, 108, 120, 108, G, 7)],
  provider: [P(34, 54, 1.1, 'O headset'), openbox(90, 74, 1), sat(88, 30, 0.7), plug(112, 98, 0.5)],
  stock: [r(12, 16, 104, 98, T, 3), r(18, 22, 92, 40, C), r(18, 68, 92, 40, C), row(3, 34, 46, 29, 0, (x, y, i) => can(x, y + 1, 0.55, [R, B, G][i])), row(2, 34, 94, 29, 0, (x, y) => box(x, y - 5, 0.4)), P(94, 86, 0.6, 'O cap')],
};
