import { A, B, C, D, F, G, K, M, N, O, P, R, T, V, W, Y, Z, apple, arc, arr, at, bar, batt, bed, bell, bill, bin, book, bowl, box, bub, bulb, burger, c, cake, cal, calc, car, carrot, cash, check, clip, clock, coin, coins, crowd, cutl, cyc, doc, door, dot, dots3, e, easel, egg, ex, eye, finger, fish, flag, flask, gem, globe, graph, hat, heart, hosp, house, idcard, key, l, lamp, laptop, leaf, lens, lock, map, mega, mount, news, no, office, ok, open, p, palm, papers, pass, pc, pen, phone, pin, pizza, post, pot, puz, qm, r, radio, row, scope, shake, shield, shirt, soccer, spark, speed, star, steam, thumb, tooth, tree, tube1, tv, txt, vase, warn } from './kit.mjs';

export default {
  // Nghề nấu ăn
  'accustom to': [P(48, 66, 1.35, 'O chef joy'), clock(100, 40, 0.85), arc(100, 40, 30, -60, 200, G, 5), pot(100, 98, 0.65)],
  apprentice: [P(88, 50, 1.2, 'W chef beard'), P(36, 80, 0.95, 'G apron wow'), bowl(66, 106, 0.6), steam(66, 88, 0.55)],
  culinary: [P(64, 58, 1.35, 'W chef happy'), pot(32, 102, 0.75), cutl(106, 34, 0.65)],
  incorporate: [bowl(64, 86, 1.55, B, G), apple(28, 26, 0.55), carrot(64, 26, 0.7), leaf(100, 28, 0.6), arr(64, 46, 64, 70, O, 7), arr(34, 42, 46, 68, O, 6), arr(94, 42, 82, 68, O, 6)],
  influx: [door(100, 60, 1.35, M, true), row(3, 14, 40, 0, 32, (x, y) => P(x, y, 0.5, 'B')), row(3, 38, 46, 0, 30, (x, y) => P(x, y, 0.5, 'O dark')), row(3, 60, 40, 0, 32, (x, y) => P(x, y, 0.5, 'G bun')), arr(20, 14, 74, 14, R, 7)],
  profession: [P(30, 50, 0.95, 'W chef'), P(98, 50, 0.95, 'B coat steth'), P(64, 80, 1.05, 'O hard')],
  // Máy tính & Internet
  access: [laptop(56, 62, 1.45, lock(0, 0, 0.32, Y, true)), key(96, 100, 1)],
  delete: [r(18, 26, 60, 36, W, 6), p('M28 44 L40 32 H66 V56 H40 Z', R), l('M45 39 L56 50 M56 39 L45 50', W, 3.5), l('M18 62 q0 6 6 6 H72 q6 0 6 -6'), bin(92, 86, 1.1), doc(36, 98, [0.5, -14]), arr(52, 98, 68, 94, O, 5)],
  failure: [P(34, 74, 1.1, 'B sad'), doc(88, 58, 1.25, txt(0, 6, 30, 'F', R) + bar(-14, 14, 28, 3.5) + bar(-14, 21, 18, 3.5)), no(112, 98, 0.85)],
  'figure out': [P(44, 76, 1.2, 'G glasses joy'), puz(98, 88, 0.85, O), bulb(92, 34, 0.95), spark(92, 28, 24, 7, Y, 5, 3.5)],
  ignore: [P(88, 72, -1.2, 'O talk'), bub(76, 24, 50, 24, dots3(), 'r'), P(34, 74, 1.2, 'B phones flat'), no(18, 34, 0.7)],
  'shut down': [pc(64, 60, 1.6, `<circle cx="0" cy="1" r="9.500" fill="none" stroke="${R}" stroke-width="3.4" stroke-dasharray="46 14" stroke-dashoffset="-22"/>` + l('M0 -11 V-1', R, 3.4), N)],
  warning: [warn(64, 58, 1.7), l('M14 30 l8 6 M106 36 l8 -6', R, 5), batt(64, 112, 0.5, 0.15, R)],

  // Hội nghị
  conference: [r(20, 12, 88, 46, W, 4), graph(64, 35, 0.6), row(4, 20, 74, 29, 0, (x, y, i) => P(x, y, 0.62, ['B', 'O bun', 'G dark', 'V long'][i])), r(8, 100, 112, 14, M, 4)],
  attend: [easel(64, 34, 0.95), P(26, 86, 0.75, 'B'), P(102, 86, 0.75, 'G bun'), P(64, 86, 0.85, 'O joy'), ok(88, 74, 0.6)],
  'get in touch': [phone(28, 64, 1.05, P(0, -2, 0.4, 'B talk')), phone(100, 64, 1.05, P(0, -2, 0.4, 'O long')), l('M50 64 q7 -12 14 0 t14 0', G, 6), bub(64, 24, 34, 20, dots3(), 'l')],
  hold: [r(12, 22, 104, 88, C, 4), easel(64, 42, 0.6), crowd([[28, 76, 'B'], [52, 76, 'O dark'], [76, 76, 'G bun'], [100, 76, 'V']], 0.55), txt(98, 42, 20, '80', R)],
  location: [map(64, 84, 1.55), pin(66, 46, 1.25)],
  overcrowded: [crowd([[28, 38, 'V dark'], [52, 32, 'G'], [77, 33, 'R dark bun'], [101, 39, 'B'], [16, 62, 'O long'], [41, 58, 'B dark'], [66, 57, 'Y ginger'], [90, 59, 'V'], [112, 64, 'G dark']], 0.95), crowd([[22, 90, 'R dark worry'], [50, 87, 'G ginger long'], [78, 90, 'B dark'], [106, 92, 'O worry']], 1.05)],
  select: [row(3, 28, 36, 36, 0, (x, y, i) => shirt(x, y, 0.5, [B, G, V][i])), r(46, 60, 36, 36, 'none', 6, `style="stroke:${O}" stroke-width="5"`), row(3, 28, 78, 36, 0, (x, y, i) => shirt(x, y, 0.5, [Y, R, K][i])), finger(74, 104, 0.6)],
  session: [clock(36, 38, 0.9), P(88, 38, 0.8, 'N tie talk'), row(3, 28, 86, 36, 0, (x, y, i) => P(x, y, 0.75, ['B', 'O bun', 'G dark'][i]))],
  'take part in': [P(34, 74, 0.95, 'B joy'), P(94, 74, 0.95, 'G joy dark'), F(64, 66, 1.05, 'O up joy'), flag(104, 28, 0.6), flag(24, 28, 0.6, Y)],

  // Bảo hành
  cover: [pass(48, 64, 1.45, M), p('M70 20 H108 V108 H70 L78 64 Z', T), l('M84 34 H98 M84 94 H98', M, 3, 'stroke-dasharray="4 4"')],
  promise: [shake(64, 74, 1.55), heart(64, 26, 0.55)],
  protect: [shield(64, 62, 1.75, B, P(0, -6, 0.62, 'O happy'))],
  reputation: [office(64, 72, 1.2, V), row(5, 20, 34, 22, 0, (x, y, i) => star(x, y - [0, 10, 14, 10, 0][i], 0.42)), thumb(22, 94, 0.75), thumb(106, 94, -0.75)],
  variety: [apple(28, 34, 0.7), pizza(64, 34, 0.7), fish(100, 34, 0.7), cake(28, 92, 0.7), burger(64, 94, 0.7), egg(100, 92, 0.7), l('M12 64 H116', A, 3)],

  // Phát triển sản phẩm
  anxious: [P(64, 66, 1.5, 'B worry bun'), clock(108, 28, 0.6), l('M20 30 q6 -8 12 0 t12 0 M22 44 q5 -7 10 0 t10 0', V, 4)],
  examine: [P(34, 60, 1.1, 'B coat glasses'), scope(88, 68, 1.35), l('M10 112 H118', N, 4)],
  decade: [cal(64, 66, 1.65, txt(0, 20, 28, '10', R))],
  experiment: [flask(48, 66, 1.45), tube1(96, 60, 1, R), dot(52, 18, 4, G), dot(42, 10, 3, G), l('M80 98 H112', N, 5)],
  research: [row(3, 22, 88, 0, -14, (x, y, i) => r(12, y, 56, 13, [B, R, G][i], 2)), lens(86, 50, 1.2), flask(100, 100, 0.6), P(38, 28, 0.6, 'V glasses')],
  supervisor: [P(64, 44, 1.15, 'N tie'), clip(98, 56, 0.65), F(28, 92, 0.6, 'O carry'), F(56, 94, 0.55, 'G push'), box(86, 104, 0.45), box(110, 104, 0.45)],
  // Nha khoa
  aware: [P(54, 78, 1.3, 'G wow'), tooth(100, 34, 0.8), ex(110, 60, 0.6), l('M26 40 L16 32 M22 54 H10', Y, 5), bulb(54, 28, 0.65)],
  'catch up': [F(30, 72, 1.05, 'O run'), F(104, 78, 0.8, 'A run'), arr(48, 28, 88, 28, G, 7), speed(4, 60, 10), l('M8 112 H120', N, 4)],
  encouragement: [P(28, 80, 0.9, 'V joy'), P(100, 80, 0.9, 'G joy bun'), F(64, 76, 1.05, 'O run joy'), mega(24, 34, 0.6), heart(104, 34, 0.6), star(64, 16, 0.35)],
  illuminate: [lamp(64, 44, 1.35), p('M38 38 H90 L116 112 H12 Z', Y, 'stroke="none" opacity=".35"'), book(64, 102, 0.5)],
  overview: [p('M8 112 L34 60 H94 L120 112 Z', G), l('M50 60 L38 112 M78 60 L90 112 M22 84 H106', W, 4), house(48, 78, 0.35), house(80, 94, 0.45, B), tree(30, 100, 0.35), eye(64, 30, 1.15)],
  regularly: [F(48, 72, 1.2, 'O run joy'), cal(98, 38, 0.8, check(0, 6, 0.65)), cyc(98, 92, 16, G, 4)],
  restore: [vase(30, 62, 0.95, A), l('M22 50 L32 62 L24 72 L36 82', N, 3), arr(50, 62, 72, 62, G, 8), vase(98, 62, 0.95, B), spark(98, 62, 30, 8, Y, 6, 4), at(64, 102, 0.9, r(-34, -4, 34, 8, M, 3) + r(0, -6, 10, 12, A, 1) + p('M10 -6 Q28 -6 34 0 Q28 8 10 6 Z', G))],

  // Họp HĐQT
  'adhere to': [open(56, 80, 1.45, l('M-22 -8 H-7 M-22 0 H-7 M-22 8 H-12', Z, 3)), P(94, 40, 0.9, 'N tie'), check(30, 34, 1.1)],
  'bring up': [P(32, 74, 1.05, 'O talk'), palm(66, 104, 0.7), bub(84, 38, 60, 44, bulb(0, 1, 0.6), 'l'), arr(110, 104, 110, 74, G, 7)],
  conclude: [P(34, 58, 0.95, 'N tie'), P(94, 58, 0.95, 'O bun'), doc(64, 80, 0.95, 'ok'), l('M8 112 H120', N, 5)],
  lengthy: [clock(28, 34, 0.75), p('M52 14 H104 V96 Q104 112 88 112 H44 Q60 112 60 96 V22 Z', W), row(7, 70, 28, 0, 10, (x, y) => bar(x, y, 26, 4)), P(26, 86, 0.9, 'B sleep')],
  waste: [bin(64, 88, 1.15), bill(44, 38, [0.7, -20]), bill(86, 34, [0.7, 18]), coin(64, 20, 0.5), arr(64, 32, 64, 50, R, 6)],

  // Truyền thông
  media: [tv(42, 42, 0.95), news(94, 44, 0.8), radio(36, 96, 0.75), phone(98, 94, 0.75, heart(0, 0, 0.35)), dot(64, 74, 3), l('M57 67 Q64 60 71 67', N, 3)],
  assignment: [P(30, 46, 0.95, 'N tie'), doc(64, 66, 0.8, 'tick'), P(98, 72, 0.95, 'O'), arr(46, 100, 78, 100, O, 7), clock(98, 26, 0.5)],
  choose: [hat(30, 40, 0.8), at(98, 40, 1.2, p('M-14 2 Q-14 -18 0 -18 Q14 -18 14 2 Z', O) + e(0, 3, 27, 5, O) + bar(-14, -5, 28, 5, R, 0)), P(64, 92, 0.8, 'K bun happy'), check(98, 74, 0.6), qm(30, 78, 0.6)],
  decision: [post(64, 70, 1.5), P(28, 98, 0.75, 'O flat'), qm(22, 34, 0.6), check(108, 104, 0.8)],
  disseminate: [globe(64, 72, 1.25), news(64, 68, 0.6), arr(40, 44, 20, 22, O, 6), arr(64, 38, 64, 10, O, 6), arr(88, 44, 108, 22, O, 6), arr(98, 92, 120, 104, O, 6), arr(30, 92, 8, 104, O, 6)],
  investigate: [P(46, 66, 1.35, 'T glasses flat'), at(46, 48, 1.35, p('M-14 0 Q-14 -18 0 -18 Q14 -18 14 0 Z', M) + e(0, 0, 22, 4, M)), lens(94, 82, 1), at(106, 28, 0.8, e(-8, 6, 5, 9, Z) + e(8, -6, 5, 9, Z), 20)],
  subscribe: [tv(50, 50, 1.15, soccer(0, 0, 0.5)), cal(98, 94, 0.75), bell(98, 34, 0.65), cyc(40, 104, 12, G, 3.500)],
  // Bệnh viện
  hospital: [hosp(64, 66, 1.65)],
  admit: [hosp(88, 50, 1.05), bed(56, 102, 0.75), arr(20, 40, 52, 40, G, 8)],
  escort: [F(46, 70, 1.15, 'N walk hard'), F(88, 74, 1, 'K walk long'), shield(24, 32, 0.6)].map((x, i) => i ? x : F(46, 70, 1.15, 'N walk police')),
  identify: [P(48, 56, 1.15, 'B'), idcard(88, 90, 0.95), l('M16 36 V20 H32 M64 20 H80 V36 M16 88 V104 H32', R, 4.5), check(108, 40, 0.8)],
  mission: [flag(74, 34, 1), mount(64, 84, 1.35), l('M20 112 Q40 96 50 100 T66 66', R, 4, 'stroke-dasharray="6 6"'), P(24, 60, 0.7, 'O')],
  permit: [doc(50, 60, 1.4, 'seal'), F(96, 74, 1, 'O walk joy'), check(100, 24, 0.7)],
  // Kế toán
  accounting: [calc(36, 60, 1.25), book(90, 56, 1.1, G, txt(3, 5, 24, '$', W)), coins(96, 104, 0.6), pen(112, 26, [0.6, 30])],
  accountant: [P(48, 58, 1.35, 'N tie glasses'), calc(98, 78, 0.95), papers(98, 26, 0.55)],
  asset: [house(34, 46, 0.95), car(94, 50, 0.95), gem(34, 98, 0.7), cash(92, 96, 0.9)],
  audit: [open(54, 60, 1.6, l('M-24 -8 H-7 M-24 0 H-7 M-24 8 H-7', Z, 3), l('M7 -8 H24 M7 0 H24 M7 8 H24', Z, 3)), lens(82, 72, 1.25, txt(0, 8, 22, '$', D))],
  client: [shake(64, 98, 1), P(34, 48, 1, 'N tie'), P(96, 48, 1, 'K long joy'), star(64, 22, 0.45)],
  debt: [F(50, 66, 1.1, 'B walk sad'), l('M54 92 Q70 112 84 104', N, 7), l('M54 92 Q70 112 84 104', A, 3.5, 'stroke-dasharray="2 7"'), c(100, 92, 21, Z), txt(100, 101, 26, '$', W)],
};
