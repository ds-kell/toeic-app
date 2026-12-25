import { A, B, C, F, G, I, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, bag$, bar, bars, book, bowl, box, brief, bub, bulb, burger, c, cake, cal, carrot, chartUp, check, clock, coin, coins, cross, doc, dog, dot, dumb, ex, eye, fade, flag, germ, heart, hosp, house, l, leaf, lens, medal, mega, mirror, news, no, office, p, palm, pc, phone, pie, pin, pizza, plane, plant, r, radio, robot, row, scis, scope, shake, shop, soil, spark, sprout, star, think, thumb, tree, tube, tube1, txt, umb, warn, wave } from './kit.mjs';

export default {
  // Đầu tư
  investment: [soil(64, 116, 90), sprout(64, 74, 1.4, 26), coin(40, 44, 0.65), coin(90, 38, 0.65), coin(64, 20, 0.7)],
  conservative: [P(38, 62, 1.15, 'M gray glasses flat'), radio(94, 40, 0.8, M), phone(94, 92, 0.75), no(110, 74, 0.6)],
  fund: [r(28, 44, 72, 66, I, 6), r(24, 34, 80, 13, B, 4), bar(50, 38, 28, 5, N), row(3, 48, 98, 16, 0, (x, y) => coins(x, y - 14, 0.4)), coin(64, 18, 0.65), heart(64, 66, 0.55)],
  invest: [F(36, 72, 1.05, 'O carry'), coin(66, 58, 0.7), bars(98, 74, 0.95), arr(78, 24, 112, 24, G, 7)],
  'long-term': [p('M8 118 Q86 100 60 74 T92 44 L100 46 Q86 62 96 76 T64 118 Z', Z), l('M36 114 Q88 98 74 78 T94 52', W, 2.5, 'stroke-dasharray="6 6"'), flag(96, 28, 0.6), cal(30, 34, 0.7), txt(30, 88, 15, '10 Y', B)],
  portfolio: [brief(48, 66, 1.3), pie(98, 34, 0.75, 0.3), chartUp(100, 92, 0.6), doc(48, 28, 0.6, 'chart')],
  'pull-out': [office(40, 62, 1.25, B), bag$(88, 60, 0.75), arr(70, 98, 118, 98, R, 9)],
  wisely: [at(44, 62, 1.45, p('M-22 -26 L-10 -20 H10 L22 -26 V10 Q22 30 0 30 Q-22 30 -22 10 Z', M) + c(-9, -6, 9, W) + c(9, -6, 9, W) + dot(-9, -6, 4) + dot(9, -6, 4) + p('M-4 2 H4 L0 9 Z', O) + l('M-8 16 l4 4 l4 -4 l4 4 l4 -4', T, 2.5)), book(98, 88, 0.85), coins(98, 40, 0.75)],

  // Hợp đồng
  contract: [doc(46, 52, 1.35, 'sig'), shake(80, 98, 1.05)],
  'abide by': [at(40, 46, 0.95, r(-4, -4, 8, 46, M, 3) + r(-22, -22, 44, 20, T, 4) + r(-26, -24, 7, 24, M, 2) + r(19, -24, 7, 24, M, 2), -40), P(94, 50, 0.95, 'B happy'), check(94, 104, 0.8), doc(44, 98, 0.65, 'sig')],
  agreement: [P(28, 46, 0.95, 'B joy'), P(100, 46, 0.95, 'O joy long'), shake(64, 92, 1.35), check(64, 30, 0.8)],
  establish: [office(74, 60, 1.35), flag(32, 40, 0.75, G), scis(26, 92, [0.75, 90]), l('M34 92 H120', R, 6)],
  obligate: [F(60, 70, 1.2, 'O stand worry'), l('M44 54 Q62 64 78 54 M44 66 Q62 76 78 66', N, 8), l('M44 54 Q62 64 78 54 M44 66 Q62 76 78 66', A, 3.6), doc(100, 80, 0.8, 'seal'), l('M78 62 L86 72', N, 4)],
  party: [P(18, 50, 0.6, 'B'), P(44, 44, 0.7, 'B tie'), P(84, 44, 0.7, 'O tie dark'), P(110, 50, 0.6, 'O'), r(10, 82, 108, 28, M, 5), doc(64, 88, 0.55, 'sig'), l('M64 16 V66', N, 3, 'stroke-dasharray="6 6"')],
  provision: [umb(64, 40, 1.4, V), P(40, 88, 0.75, 'O joy'), P(66, 88, 0.75, 'K long happy'), coins(98, 98, 0.85)],
  // Báo cáo tài chính
  desire: [P(38, 78, 1.2, 'O joy'), think(84, 38, 1.35, house(0, 0, 0.55)), heart(108, 88, 0.55)],
  detail: [r(12, 20, 62, 88, W, 4), house(43, 48, 0.75), row(3, 20, 82, 0, 8, (x, y) => bar(x, y, 44, 4)), lens(88, 62, 1.3, at(0, 0, 0.6, r(-14, -18, 28, 40, M, 2) + dot(8, 2, 3.4, Y)))],
  perspective: [at(64, 52, 1.2, txt(0, 14, 48, '6', R)), P(22, 84, 0.85, 'B talk'), P(106, 84, 0.85, 'O talk long'), bub(24, 36, 26, 24, txt(0, 6, 17, '6'), 'l'), bub(104, 36, 26, 24, txt(0, 6, 17, '9'), 'r'), l('M44 84 L54 72 M84 84 L74 72', Z, 3, 'stroke-dasharray="3 5"')],
  translation: [r(10, 20, 54, 46, B, 7), txt(37, 53, 30, 'A', W), r(64, 62, 54, 46, O, 7), txt(91, 95, 28, 'あ', W), arc(84, 44, 20, -120, 30, G, 5), arc(44, 84, 20, 60, 210, G, 5)],
  yield: [tree(64, 60, 1.65), coin(46, 38, 0.42), coin(78, 34, 0.42), coin(62, 56, 0.42), coin(88, 56, 0.42), coin(40, 60, 0.42), coins(28, 104, 0.7), coins(102, 104, 0.7)],

  // Chọn nhà hàng
  appeal: [pizza(64, 60, 1.35), row(3, 24, 26, 80, 0, (x, y, i) => i < 2 ? heart(x, y, 0.5) : ''), P(22, 92, 0.7, 'B wow'), P(106, 92, 0.7, 'O wow long')],
  arrive: [plane(56, 42, [1.35, 18]), p('M0 96 H128 V128 H0 Z', Z), l('M10 112 H34 M50 112 H74 M90 112 H114', W, 4), pin(108, 66, 0.8)],
  compromise: [P(28, 50, 0.95, 'B'), P(100, 50, 0.95, 'O bun'), arr(20, 104, 54, 104, B, 7), arr(108, 104, 74, 104, O, 7), l('M64 90 V118', G, 6), shake(64, 74, 0.55)],
  daringly: [p('M0 76 H72 L62 92 L68 128 H0 Z', Z), wave(100, 120, 60, B), F(60, 46, 0.95, 'R run joy'), star(104, 28, 0.5), l('M40 90 q10 24 -4 30', A, 3)],
  familiar: [P(34, 72, 1.1, 'B joy'), r(66, 20, 52, 84, W, 4), row(3, 80, 38, 0, 24, (x, y, i) => [pizza, burger, cake][i](x, y, 0.32) + bar(94, y - 2, 18, 4)), heart(110, 38, 0.3), bulb(34, 26, 0.55)],
  guide: [F(38, 72, 1.15, 'R point cap'), book(92, 74, 1.1, G, c(3, -1, 13, W) + p('M3 -11 L7 -1 L3 9 L-1 -1 Z', R)), pin(82, 24, 0.55)],
  majority: [row(4, 20, 44, 24, 0, (x, y, i) => i < 4 ? P(x, y, 0.6, 'G joy' + ['', ' bun', ' dark', ' long'][i]) : ''), row(3, 32, 86, 24, 0, (x, y) => P(x, y, 0.6, 'G')), P(110, 86, 0.6, 'A flat'), pie(108, 34, 0.5, 0.88, G, A)],
  mix: [bowl(60, 82, 1.5, B, O), l('M62 74 L92 22', N, 9), l('M62 74 L92 22', T, 5), c(38, 74, 4, R), c(78, 77, 4, G), c(56, 80, 3.5, Y), arc(60, 40, 24, 170, 20, G, 5), carrot(20, 30, 0.6)],
  rely: [F(50, 72, 1.15, 'O stand happy'), F(88, 72, 1.15, 'B hips'), heart(70, 22, 0.45), l('M8 108 H120', N, 4)],
  suggestion: [P(32, 74, 1.05, 'G happy'), bub(84, 40, 66, 52, bulb(0, 0, 0.75), 'l'), thumb(98, 100, 0.6)],

  // Kiểm kê
  automatically: [r(18, 14, 92, 96, A, 3), r(24, 24, 24, 86, S, 1), r(80, 24, 24, 86, S, 1), r(48, 24, 32, 86, C), arr(44, 60, 26, 60, G, 6), arr(84, 60, 102, 60, G, 6), F(64, 86, 0.75, 'O walk'), r(56, 12, 16, 8, R, 3)],
  disturb: [P(40, 82, 1.05, 'B angry'), mega(86, 38, -1), l('M46 24 l-8 -6 M42 38 h-10 M46 50 l-8 5', R, 4)],
  reflection: [P(28, 72, 1.05, 'K long happy'), mirror(90, 62, 1.6, P(0, 2, 0.6, 'K long happy'))],
  scan: [news(56, 60, 1.4), eye(94, 30, 0.75), arr(34, 104, 100, 104, O, 7)],
  subtract: [txt(64, 50, 36, '9−6'), row(3, 24, 84, 18, 0, (x, y) => apple(x, y, 0.4)), row(3, 80, 84, 16, 0, (x, y) => fade(0.4, apple(x, y, 0.36))), l('M72 98 L118 70', R, 5)],
  tedious: [P(42, 72, 1.2, 'B sleep'), row(3, 92, 100, 0, -26, (x, y) => box(x, y, 0.55)), txt(66, 38, 17, 'z', V), txt(76, 26, 22, 'Z', V)],
  // Nhà thuốc
  consult: [P(34, 64, 1.05, 'G worry'), P(94, 64, 1.05, 'B coat steth happy'), bub(40, 24, 34, 24, txt(0, 7, 19, '?', R), 'l'), bub(90, 24, 44, 24, bar(-14, -5, 28, 4, B) + bar(-14, 3, 18, 4, B), 'r'), r(12, 104, 104, 11, M, 4)],
  convenient: [house(34, 78, 1.05), shop(94, 38, 0.7), hosp(98, 92, 0.65), txt(38, 42, 13, '5 min', R), clock(38, 20, 0.45), l('M58 62 L72 50 M62 88 H76', O, 4, 'stroke-dasharray="4 5"')],
  detect: [lens(56, 56, 1.65, germ(0, 0, 0.45, R)), ex(104, 28, 0.85), scope(106, 96, 0.55)],
  monitor: [pc(58, 58, 1.5, l('M-23 0 H-12 L-7 -10 L0 12 L6 -6 L10 0 H23', G, 3)), heart(108, 34, 0.55), eye(104, 96, 0.7)],
  sample: [tube1(34, 60, 1.25, R), tube1(64, 60, 1.25, G), tube1(94, 60, 1.25, B), r(16, 78, 96, 14, T, 3)],
  volunteer: [P(64, 66, 1.25, 'R joy'), heart(64, 100, 0.55, W), tube('M88 96 L98 58', R, 9), c(100, 48, 8, '#F6C9A0'), P(22, 86, 0.65, 'G joy'), P(106, 86, 0.65, 'B joy long')],

  // Kế hoạch kinh doanh
  demonstrate: [P(30, 64, 1.1, 'O talk'), r(58, 88, 62, 22, M, 3), robot(88, 58, 0.95), l('M52 60 L64 54', Y, 4), spark(88, 54, 34, 8, Y, 5, 4)],
  develop: [sprout(24, 88, 0.6), plant(58, 78, 0.9), tree(98, 66, 1.3), l('M8 106 H120', M, 6), arr(16, 34, 72, 14, G, 7)],
  offer: [P(30, 60, 1, 'N tie happy'), palm(66, 92, 0.85), doc(76, 60, 0.75, 'sig'), P(106, 66, 0.8, 'O long wow')],
  risk: [p('M8 72 H40 V120 H8 Z', Z), p('M88 72 H120 V120 H88 Z', Z), l('M40 74 H88', M, 5), F(64, 46, 0.9, 'O out wow'), warn(64, 100, 0.6)],
  strong: [F(64, 86, 1.25, 'R up happy'), dumb(64, 30, 1.45), l('M26 62 l-10 -4 M102 62 l10 -4 M24 78 h-10 M104 78 h10', Y, 5)],
  // Thăng chức, khen thưởng
  achievement: [medal(64, 54, 1.6), leaf(24, 90, [0.75, -30]), leaf(104, 90, [-0.75, 30])],
  'look forward to': [P(40, 78, 1.2, 'O joy'), cal(94, 40, 1, heart(0, 7, 0.45)), row(3, 74, 88, 14, 0, (x, y) => cross(x, y, 0.32)), star(56, 24, 0.4)],
  loyal: [dog(52, 60, 1.35), heart(102, 36, 0.7), at(98, 98, 0.9, p('M-14 -5 H14 Q14 -14 22 -12 Q28 -8 24 0 Q28 8 22 12 Q14 14 14 5 H-14 Q-14 14 -22 12 Q-28 8 -24 0 Q-28 -8 -22 -12 Q-14 -14 -14 -5 Z', W), -20)],
};
