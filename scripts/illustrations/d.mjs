import { A, B, C, D, F, G, K, M, N, O, P, R, T, V, W, Y, Z, apple, arc, arr, at, bar, batt, bed, bell, bill, bin, book, bowl, box, bub, bulb, burger, c, cake, cal, calc, car, carrot, cash, check, clip, clock, coin, coins, crowd, cutl, cyc, doc, door, dot, dots3, e, easel, egg, ex, eye, finger, fish, flag, flask, gem, globe, graph, hat, heart, hosp, house, idcard, key, l, lamp, laptop, leaf, lens, lock, map, mega, mount, news, no, office, ok, open, p, palm, papers, pass, pc, pen, phone, pin, pizza, post, pot, puz, qm, r, radio, row, scope, shake, shield, shirt, soccer, spark, speed, star, steam, thumb, tooth, tree, tube1, tv, txt, vase, warn } from './kit.mjs';

export default {
  // Nghề nấu ăn
  // Máy tính & Internet
  delete: [r(18, 26, 60, 36, W, 6), p('M28 44 L40 32 H66 V56 H40 Z', R), l('M45 39 L56 50 M56 39 L45 50', W, 3.5), l('M18 62 q0 6 6 6 H72 q6 0 6 -6'), bin(92, 86, 1.1), doc(36, 98, [0.5, -14]), arr(52, 98, 68, 94, O, 5)],
  failure: [P(34, 74, 1.1, 'B sad'), doc(88, 58, 1.25, txt(0, 6, 30, 'F', R) + bar(-14, 14, 28, 3.5) + bar(-14, 21, 18, 3.5)), no(112, 98, 0.85)],
  ignore: [P(88, 72, -1.2, 'O talk'), bub(76, 24, 50, 24, dots3(), 'r'), P(34, 74, 1.2, 'B phones flat'), no(18, 34, 0.7)],
  warning: [warn(64, 58, 1.7), l('M14 30 l8 6 M106 36 l8 -6', R, 5), batt(64, 112, 0.5, 0.15, R)],

  // Hội nghị
  hold: [r(12, 22, 104, 88, C, 4), easel(64, 42, 0.6), crowd([[28, 76, 'B'], [52, 76, 'O dark'], [76, 76, 'G bun'], [100, 76, 'V']], 0.55), txt(98, 42, 20, '80', R)],
  location: [map(64, 84, 1.55), pin(66, 46, 1.25)],
  select: [row(3, 28, 36, 36, 0, (x, y, i) => shirt(x, y, 0.5, [B, G, V][i])), r(46, 60, 36, 36, 'none', 6, `style="stroke:${O}" stroke-width="5"`), row(3, 28, 78, 36, 0, (x, y, i) => shirt(x, y, 0.5, [Y, R, K][i])), finger(74, 104, 0.6)],

  // Bảo hành
  cover: [pass(48, 64, 1.45, M), p('M70 20 H108 V108 H70 L78 64 Z', T), l('M84 34 H98 M84 94 H98', M, 3, 'stroke-dasharray="4 4"')],
  promise: [shake(64, 74, 1.55), heart(64, 26, 0.55)],
  protect: [shield(64, 62, 1.75, B, P(0, -6, 0.62, 'O happy'))],

  // Phát triển sản phẩm
  // Nha khoa

  // Họp HĐQT
  waste: [bin(64, 88, 1.15), bill(44, 38, [0.7, -20]), bill(86, 34, [0.7, 18]), coin(64, 20, 0.5), arr(64, 32, 64, 50, R, 6)],

  // Truyền thông
  media: [tv(42, 42, 0.95), news(94, 44, 0.8), radio(36, 96, 0.75), phone(98, 94, 0.75, heart(0, 0, 0.35)), dot(64, 74, 3), l('M57 67 Q64 60 71 67', N, 3)],
  choose: [hat(30, 40, 0.8), at(98, 40, 1.2, p('M-14 2 Q-14 -18 0 -18 Q14 -18 14 2 Z', O) + e(0, 3, 27, 5, O) + bar(-14, -5, 28, 5, R, 0)), P(64, 92, 0.8, 'K bun happy'), check(98, 74, 0.6), qm(30, 78, 0.6)],
  decision: [post(64, 70, 1.5), P(28, 98, 0.75, 'O flat'), qm(22, 34, 0.6), check(108, 104, 0.8)],
  // Bệnh viện
  hospital: [hosp(64, 66, 1.65)],
  // Kế toán
};
