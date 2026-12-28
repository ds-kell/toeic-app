import { A, B, C, F, G, M, N, O, P, R, S, T, W, Z, arc, arr, at, bar, bin, bottle, box, bub, bulb, can, cash, clip, cloud, doc, door, drop, ex, heart, house, key, l, lens, light, mug, num, ok, openbox, papers, plug, r, rain, row, sat, shirt, shop, star, sun, think, txt, umb, warn, wave } from './kit.mjs';

export default {
  // Lương & phúc lợi
  raise: [arr(24, 104, 24, 24, G, 11), arr(104, 104, 104, 24, G, 11), F(64, 76, 1.05, 'O up joy'), r(38, 14, 52, 16, T, 3)],

  // Thuê & cho thuê
  option: [F(64, 84, 0.95, 'B think'), arr(48, 58, 22, 32, O, 8), arr(80, 58, 106, 32, G, 8), num(22, 18, 0.7, 'A', O), num(106, 18, 0.7, 'B', G), l('M20 114 H108', N, 4)],
  // Kiểm soát chất lượng

  // Sức khoẻ
  health: [heart(64, 60, 1.85), l('M22 62 H44 L52 44 L64 84 L74 54 L80 62 H106', W, 6)],
  allow: [light(36, 58, 1.35, 'G'), F(84, 70, 1.15, 'O walk'), ok(108, 26, 0.8)],
  // Thiết bị văn phòng
};
