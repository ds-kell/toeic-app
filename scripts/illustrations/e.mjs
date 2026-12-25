import { A, B, C, F, G, I, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, ban, bar, bed, bill, bolt, bottle, box, bread, brief, bub, bulb, burst, bus, c, cal, car, carrot, cash, check, clapb, clip, clock, coin, crate, crowd, cyc, doc, dot, drink, drop, e, egg, ex, finger, flag, flower, gear, germ, glass, heart, house, l, lens, mail, medal, meds, mega, mount, note, num, office, ok, p, paint, palm, papers, pass, pen, piggy, pin, plane, qm, r, row, scis, shield, ship, snow, spark, speed, stage, stairs, star, steth, sun, syr, table, tag, think, thumb, ticket, tower, train, tree, truck, txt, warn, wave } from './kit.mjs';

export default {
  // Thư từ
  assemble: [arr(12, 20, 34, 38, O, 6), arr(116, 20, 94, 38, O, 6), arr(64, 4, 64, 22, O, 6), crowd([[40, 58, 'B'], [64, 50, 'O dark'], [88, 58, 'G bun']], 0.75), crowd([[28, 88, 'V'], [52, 86, 'R long'], [77, 86, 'Y dark'], [100, 88, 'K']], 0.8)],
  complication: [bed(56, 92, 1.25), P(34, 78, 0.6, 'S sad'), cal(94, 34, 0.85), txt(94, 46, 18, '+2', R), warn(32, 28, 0.6)],
  courier: [P(46, 50, 1.4, 'B cap capR joy'), crate(82, 88, 1), mail(82, 86, 0.4)],
  'correspondence:express': [mail(74, 64, 1.35), speed(6, 44, 20, O), speed(12, 74, 14, O), bolt(74, 70, 0.75), clock(108, 26, 0.55)],
  fold: [p('M20 28 H64 V104 H20 Z', W), p('M64 28 L104 14 V90 L64 104 Z', I), l('M28 44 H54 M28 56 H54 M28 68 H46', A, 4), arc(66, 40, 34, -10, -150, O, 6)],
  layout: [r(26, 10, 76, 108, W, 5), r(34, 18, 60, 14, B, 2), r(34, 40, 28, 30, S, 2), row(4, 68, 42, 0, 8, (x, y) => bar(x, y, 26, 4)), row(2, 34, 78, 0, 8, (x, y) => bar(x, y, 60, 4)), r(66, 96, 28, 14, O, 2)],
  mention: [P(30, 76, 1.05, 'O talk'), bub(82, 40, 72, 44, doc(-18, 0, 0.55) + bar(0, -8, 26, 5, Y) + bar(0, 3, 18, 5, A), 'l')],
  // Đặt cơm trưa
  burden: [F(60, 82, 1.05, 'O walk worry'), at(56, 28, 1.05, r(-34, -20, 68, 34, Z, 8) + l('M-14 -20 V14 M14 -20 V14', N, 3)), l('M12 114 H116', N, 4), drop(94, 54, 0.28, S)],
  delivery: [truck(54, 60, 1.4), box(104, 84, 0.75), pin(108, 36, 0.7), l('M6 88 H84', N, 4), speed(2, 100, 14)],
  elegance: [table(64, 82, 1.45), at(38, 58, 1, p('M-10 -20 H10 Q12 0 0 2 Q-12 0 -10 -20 Z', I) + p('M-9.5 -10 H9.5 Q8 0 0 1 Q-8 0 -9.5 -10 Z', R, 'stroke="none"') + l('M0 2 V18 M-7 19 H7', N, 3)), at(64, 52, 1, r(-4, -14, 8, 36, C, 1) + p('M0 -30 Q7 -21 0 -16 Q-7 -21 0 -30 Z', Y)), star(24, 24, 0.3), star(106, 24, 0.3), flower(88, 60, 0.75)],
  'fall to': [P(34, 40, 0.95, 'W chef beard'), P(96, 84, 1, 'W chef worry'), arr(56, 30, 98, 48, O, 8), clip(34, 98, 0.6)],
  impress: [P(40, 78, 1.25, 'O wow'), tower(82, 50, 0.95), tower(108, 58, 0.75), star(58, 22, 0.35), star(98, 12, 0.3), star(26, 30, 0.3), l('M66 80 H124', N, 4)],
  list: [r(28, 10, 72, 108, W, 4), row(4, 44, 34, 0, 21, (x, y, i) => [apple, carrot, egg, bread][i](x, y, 0.32) + bar(58, y - 2, 32, 5)), bar(38, 16, 40, 6, R)],
  narrow: [p('M16 20 H112 L76 66 V112 L52 100 V66 Z', S), row(4, 30, 12, 22, 0, (x, y, i) => c(x, y + 18, 6, [R, Y, G, V][i])), c(64, 88, 6, G), arr(88, 92, 112, 92, O, 6)],
  'pick up': [car(48, 78, 1.35, B), F(108, 74, 0.95, 'O wave joy'), l('M6 102 H122', N, 4), clock(26, 28, 0.6)],
  settle: [bill(36, 44, 0.9), P(98, 50, 0.95, 'G apron happy'), r(8, 88, 112, 26, M, 4), cash(40, 78, 0.75), ok(74, 36, 0.8)],

  // Hàng không
  'deal with': [P(30, 62, 1, 'R angry talk'), P(98, 62, 1, 'N tie headset happy'), bub(40, 22, 44, 24, l('M-12 -5 L-4 5 L4 -5 L12 5', R, 4), 'l'), check(92, 24, 0.8), r(8, 98, 112, 16, M, 4)],
  destination: [pin(92, 40, 1.15), l('M16 104 Q30 70 58 88 T92 76', R, 5, 'stroke-dasharray="7 7"'), plane(30, 40, [0.75, 0]), c(16, 104, 7, G), e(92, 80, 16, 5, G)],
  distinguish: [apple(36, 58, 1.1), at(92, 58, 1.1, c(0, 4, 24, O) + dot(-8, 0, 1.6, M) + dot(6, 8, 1.6, M) + dot(4, -8, 1.6, M) + p('M0 -20 Q14 -30 18 -18 Q8 -12 0 -20 Z', G)), l('M64 20 V96', N, 4, 'stroke-dasharray="8 8"'), txt(64, 118, 24, '≠')],
  economize: [piggy(56, 74, 1.4), coin(54, 24, 0.75), arr(104, 28, 104, 62, G, 7), tag(104, 96, 0.6)],
  excursion: [bus(52, 74, 1.25), mount(98, 34, 0.75), sun(30, 26, 0.65), P(108, 84, 0.65, 'O cap joy'), l('M6 102 H122', N, 4)],
  prospective: [P(30, 78, 1.05, 'G happy'), think(80, 44, 1.45, l('M4 14 Q0 2 4 -8', M, 4) + p('M4 -8 Q-10 -16 -15 -4 Q-6 -8 4 -8 Q18 -16 22 -4 Q14 -9 4 -8 Z', G, 'stroke-width="1.6"') + l('M-12 15 H18', Y, 4)), row(3, 74, 104, 18, 0, (x, y) => qm(x, y, 0.45))],
  // Vận chuyển
  carrier: [truck(60, 80, 1.35), P(94, 36, 0.7, 'B cap'), at(47, 73, 0.8, p('M-7 -14 H7 Q8 -2 0 0 Q-8 -2 -7 -14 Z', W) + l('M0 0 V10 M-5 11 H5', N, 2.4)), l('M10 108 H120', N, 4)],
  catalog: [r(14, 16, 100, 96, T, 4), row(2, 22, 24, 46, 0, (x, _, i) => row(3, x, 24, 0, 28, (a, y, j) => r(a, y, 38, 23, C, 2) + bar(a + 6, y + 5, 26, 7, [R, O, Y, G, B, V][i * 3 + j]) + dot(a + 19, y + 17, 2.4)))],
  inventory: [r(10, 16, 74, 98, T, 3), r(16, 22, 62, 40, C), r(16, 68, 62, 40, C), box(33, 46, 0.45), box(61, 46, 0.45), box(33, 92, 0.45), box(61, 92, 0.45), clip(98, 78, 1)],
  'on hand': [palm(60, 94, 1.4), meds(68, 50, 1.05), ok(102, 32, 0.8)],
  remember: [P(52, 76, 1.3, 'B happy'), finger(100, 92, 0.65, B), think(88, 32, 1.05, bulb(0, 2, 0.45)), check(24, 34, 0.75)],
  ship: [box(36, 40, 0.85), arr(62, 40, 82, 40, O, 6), plane(100, 34, 0.75), truck(40, 92, 0.95), ship(98, 90, 0.8)],
  supply: [r(10, 62, 108, 50, T, 3), box(34, 84, 0.7), box(66, 84, 0.7), box(98, 84, 0.7), box(50, 42, 0.7), box(82, 42, 0.7), check(110, 24, 0.6)],

  // Nhà hát
  action: [F(52, 70, 1.25, 'R run'), burst(104, 40, 0.85, O), speed(4, 50, 14), clapb(100, 98, 0.65)],
  approach: [sun(94, 40, 1.05), F(34, 78, 1.1, 'O walk'), arr(58, 78, 84, 62, O, 7), l('M8 112 H120', N, 4)],
  audience: [stage(64, 44, 1.2, F(0, 4, 0.56, 'Y out joy')), row(4, 20, 104, 29, 0, (x, y, i) => P(x, y, 0.62, ['B', 'O bun', 'G', 'V long'][i]))],
  creative: [bulb(46, 50, 1.25), paint(92, 82, 0.95), star(96, 30, 0.45), pen(36, 104, [0.75, 60], R)],
  dialogue: [P(32, 82, 1, 'B talk'), P(96, 82, 1, 'O talk bun'), bub(40, 30, 58, 30, l('M-18 -5 H18 M-18 4 H4', B, 4), 'l'), bub(90, 48, 48, 24, l('M-14 0 H14', O, 4), 'r')],
  experience: [P(44, 60, 1.25, 'V gray glasses'), stairs(94, 86, 0.95, 4, G), star(100, 38, 0.5), medal(44, 112, 0.4, '★')],
  perform: [stage(64, 62, 1.42, F(0, 3, 0.6, 'O out joy') + note(-19, -14, 0.3, Y) + note(21, -14, 0.3, Y))],
  rehearse: [F(38, 70, 1.05, 'B point'), F(94, 70, -1.05, 'K point long'), papers(64, 30, 0.6), cyc(64, 100, 14, G, 4)],
  'sell out': [ticket(56, 52, 1.35), at(66, 88, 1, r(-52, -15, 104, 30, R, 4) + txt(0, 7.5, 20, 'SOLD OUT', W), -8)],

  // Phòng khám
  assess: [P(34, 66, 1.1, 'B glasses'), doc(84, 62, 1.25, row(4, -14, -18, 0, 11, (x, y, i) => bar(x, y, 28, 4) + bar(x, y, [24, 14, 20, 9][i], 4, O))), pen(114, 96, [0.7, 30])],
  diagnose: [P(34, 62, 1.1, 'B coat steth'), P(96, 84, 0.95, 'G sad'), lens(76, 38, 0.95, heart(0, 1, 0.42))],
  instrument: [brief(64, 84, 1.45, N), steth(34, 34, 0.8), syr(68, 30, 0.7), scis(100, 32, 0.75)],
  manage: [P(64, 40, 1, 'N tie'), l('M64 78 V92 M24 104 V92 H104 V104 M64 92 V104', N, 4), gear(24, 108, 0.5, O), gear(64, 108, 0.5, G), gear(104, 108, 0.5, V), check(104, 34, 0.7)],
  prevent: [shield(80, 62, 1.35, G), germ(22, 34, 0.55, R), germ(16, 92, 0.5, R), arr(32, 48, 46, 54, R, 5), arr(28, 84, 44, 76, R, 5)],
  recommendation: [P(34, 60, 1.1, 'B coat steth'), bub(88, 34, 60, 40, thumb(0, 2, 0.55), 'l'), clip(92, 92, 0.75), apple(60, 106, 0.4)],
  // Sự kiện
  event: [flag(26, 40, 0.8), cal(70, 62, 1.35, star(0, 7, 0.42)), at(112, 30, 1, l('M0 14 Q4 26 -2 36', N, 2) + e(0, 0, 11, 14, O)), at(20, 88, 1, l('M0 14 Q4 26 -2 36', N, 2) + e(0, 0, 11, 14, G))],
  assist: [F(38, 74, 1.05, 'B carry'), F(92, 74, -1.05, 'O carry joy'), r(38, 50, 52, 26, T, 2), bar(60, 51, 8, 24, C, 0), heart(64, 24, 0.55)],
  ideally: [think(64, 48, 1.75, house(-10, 0, 0.42, O) + tree(12, 1, 0.42) + star(1, -11, 0.18)), P(28, 98, 0.8, 'O joy')],
  site: [r(20, 74, 88, 14, A, 2), p('M64 10 L98 34 H30 Z', R), r(38, 34, 52, 12, C), p('M22 56 L36 46 H92 L106 56 Z', R), r(32, 56, 64, 18, C), r(56, 58, 16, 30, M, 1), l('M8 110 H120', G, 8), pin(108, 72, 0.75)],
  stage: [stage(64, 62, 1.42), p('M64 18 L96 92 H32 Z', Y, 'stroke="none" opacity=".45"'), e(64, 91, 32, 6, Y, 'opacity=".7"')],

  // Tin tuyển dụng
  abundant: [row(5, 16, 100, 24, 0, (x, y) => apple(x, y, 0.45)), row(4, 28, 80, 24, 0, (x, y) => apple(x, y, 0.45)), row(3, 40, 60, 24, 0, (x, y) => apple(x, y, 0.45)), row(2, 52, 40, 24, 0, (x, y) => apple(x, y, 0.45)), apple(64, 20, 0.45)],
  'bring together': [arr(14, 64, 40, 64, O, 7), arr(114, 64, 88, 64, O, 7), crowd([[52, 48, 'B'], [78, 48, 'G dark'], [52, 84, 'O bun'], [78, 84, 'V']], 0.65), `<circle cx="64" cy="66" r="50" fill="none" stroke-dasharray="7 7"/>`],
  candidate: [P(26, 62, 0.85, 'B tie'), P(102, 62, 0.85, 'G bun'), P(64, 56, 1.05, 'O dark tie joy'), row(3, 26, 104, 38, 0, (x, y, i) => num(x, y, 0.7, i + 1, [B, O, G][i]))],
  'come up with': [P(48, 78, 1.25, 'O joy glasses'), bulb(90, 40, 1.05), spark(90, 34, 28, 8, Y, 6, 4)],
  'time-consuming': [glass(40, 62, 1.35), clock(92, 38, 0.95), P(94, 90, 0.85, 'B sleep')],

  // Du lịch
  agent: [P(44, 60, 1.3, 'N tie headset happy'), plane(96, 32, 0.8), ticket(94, 82, 0.8)],
  announcement: [mega(46, 58, 1.35, B), bub(98, 34, 44, 30, ex(0, 0, 0.6), 'l'), r(82, 70, 40, 40, N, 4), row(3, 87, 78, 0, 10, (x, y) => bar(x, y, 30, 4, Y))],
  beverage: [drink(44, 66, 1.45), bottle(94, 70, 1.25, B)],
  blanket: [p('M0 128 V84 Q32 62 64 80 T128 76 V128 Z', W), house(38, 64, 0.95, W), car(94, 82, 0.85, R), p('M76 66 Q88 58 104 66 Q108 72 102 70 T88 71 T76 70 Z', W), snow(24, 22, 0.35), snow(66, 18, 0.3), snow(104, 28, 0.4)],
  board: [plane(70, 40, 1.5), stairs(38, 94, [0.9, 0], 4, A), F(28, 66, 0.55, 'O walk'), F(98, 96, 0.6, 'B walk')],
  delay: [r(12, 16, 104, 56, N, 7), row(3, 20, 25, 0, 15, (x, y, i) => bar(x, y, 42, 7, S, 3) + bar(72, y, 24, 7, i === 2 ? R : G, 3) + dot(105, y + 3.5, 3.5, i === 2 ? R : G)), P(40, 86, 0.8, 'O sad'), clock(92, 94, 0.8, [120, 0])],
  depart: [p('M0 108 H128 V128 H0 Z', Z), l('M10 118 H34 M50 118 H74 M90 118 H114', W, 4), plane(66, 56, [1.35, -20]), speed(6, 84, 22)],
  embarkation: [ship(82, 62, 1.35), p('M10 98 L56 70 L60 76 L16 106 Z', M), F(20, 72, 0.55, 'O walk'), F(40, 60, 0.5, 'B walk'), pass(28, 28, 0.55), wave(80, 110, 100, B)],
  itinerary: [r(14, 14, 100, 100, W, 5), l('M34 30 V98', N, 3, 'stroke-dasharray="5 5"'), row(3, 34, 32, 0, 32, (x, y, i) => pin(x, y, 0.42, [R, O, G][i])), plane(66, 32, 0.5), train(66, 64, 0.4), office(66, 96, 0.42, V), row(3, 86, 28, 0, 32, (x, y) => bar(x, y, 22, 4) + bar(x, y + 8, 14, 4))],
  prohibit: [ban(64, 62, 1.7, r(-20, -4, 28, 9, W, 1) + r(8, -4, 9, 9, O, 1) + l('M20 -8 Q14 -14 20 -20', Z, 2.5))],
};
