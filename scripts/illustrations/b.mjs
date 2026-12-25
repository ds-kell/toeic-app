import { A, B, C, F, G, K, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, bub, bulb, burger, c, cal, car, carrot, clip, cloud, coin, crown, cup, doc, dots3, dress, drink, dumb, easel, factory, flag, frame, gem, glasses, graph, hammer, hat, heart, house, key, l, magnet, mail, mask, mega, mount, mug, no, office, ok, open, openbox, p, papers, pen, phone, r, ring, row, ruler, shadow, shake, ship, shirt, shoe, sofa, spark, speed, star, suit, sun, tag, vase } from './kit.mjs';

export default {
  // Tuyển dụng & đào tạo
  conduct: [P(32, 62, 1, 'N tie'), P(96, 62, 1, 'O bun talk'), r(12, 94, 104, 14, M, 4), clip(64, 78, 0.7), bub(64, 24, 48, 24, dots3(), 'r')],
  hire: [shake(64, 84, 1.35), P(32, 38, 0.8, 'B tie'), P(96, 38, 0.8, 'O joy'), star(64, 28, 0.5)],
  'keep up with': [F(38, 70, 1.05, 'O run'), F(90, 70, 1.05, 'B run'), speed(6, 52, 12), l('M10 112 H118', N, 4)],
  'look up to': [r(66, 92, 50, 22, Y, 2), star(91, 103, 0.3, W), F(91, 62, 1.05, 'N hips'), P(28, 82, 0.95, 'O wow'), heart(48, 48, 0.5), l('M42 72 L68 48', Z, 3, 'stroke-dasharray="3 6"')],
  mentor: [P(88, 46, 1.25, 'V gray glasses beard'), P(36, 74, 1.05, 'O happy'), bub(38, 26, 46, 28, bulb(0, 1, 0.4), 'r')],
  reject: [openbox(64, 88, 1.35), at(44, 44, 0.75, mug(0, 0, 1), -18), at(82, 42, 0.7, vase(0, 0, 1), 16), no(108, 90, 1)],
  success: [mount(64, 80, 1.4), flag(62, 26, 0.75), F(44, 48, 0.55, 'O up joy'), star(104, 24, 0.55)],
  training: [easel(46, 46, 1.2, l('M-19 6 L-7 -6 L2 0 L17 -17', B, 4) + l('M-20 -20 V8 H20', Z, 2.5)), F(100, 70, -1.05, 'N point'), P(30, 104, 0.7, 'O'), P(64, 104, 0.7, 'G bun')],
  // Đặt văn phòng phẩm
  diversify: [arr(64, 62, 26, 32, O, 6), arr(64, 62, 102, 32, G, 6), arr(64, 62, 26, 96, V, 6), arr(64, 62, 102, 96, R, 6), office(64, 64, 0.75), shirt(20, 22, 0.5, O), phone(108, 22, 0.5), car(20, 106, 0.5), apple(108, 106, 0.5)],
  enterprise: [office(44, 62, 1.45), factory(92, 80, 0.95, O), l('M8 108 H120', N, 4)],
  everyday: [cal(64, 60, 1.7, row(3, 0, 0, 0, 0, (_, __, j) => row(4, -16.5, 2 + j * 9, 11, 0, (x, y) => l(`M${x - 3} ${y - 1} l2.5 3 l4 -5`, G, 2.4))))],
  maintain: [carrot(26, 44, 0.9), dumb(92, 36, 0.8), heart(64, 74, 1.15), arc(64, 72, 46, 30, 150, G, 6)],
  stationery: [mug(46, 78, 1.35, B), pen(34, 38, [0.95, 192], Y), pen(50, 34, [0.95, 180], R), ruler(66, 40, [0.6, -76]), mail(94, 96, 0.75), papers(100, 58, 0.55)],

  // Marketing
  marketing: [mega(44, 60, 1.35), tag(98, 36, 0.65), graph(98, 90, 0.75), heart(84, 62, 0.35)],
  attract: [magnet(40, 64, [1.2, -90]), F(96, 72, -0.95, 'O run'), l('M64 40 q6 -4 10 0 M64 86 q6 4 10 0', Y, 4)],
  compare: [l('M64 26 V104', N, 7), r(42, 102, 44, 10, N, 4), l('M22 46 L106 34', N, 7), c(64, 28, 7, Y), l('M22 46 L10 76 M22 46 L34 76 M106 34 L94 64 M106 34 L118 64', Z, 3), apple(22, 62, 0.5), c(106, 51, 12, O), p('M6 76 H38 Q36 90 22 90 Q8 90 6 76 Z', Y), p('M90 64 H122 Q120 78 106 78 Q92 78 90 64 Z', Y)],
  competition: [l('M8 82 H120', N, 9), l('M8 82 H120', T, 5), F(26, 78, 0.9, 'R push'), F(102, 78, -0.9, 'B push'), flag(64, 74, 0.45), cup(64, 28, 0.75)],
  consume: [P(54, 62, 1.45, 'O joy'), burger(90, 88, 0.85), drink(24, 98, 0.75)],
  convince: [P(30, 72, 1, 'B talk tie'), bub(40, 26, 50, 28, l('M-14 -5 H14 M-14 4 H6', B, 4), 'l'), P(94, 72, 1, 'O happy'), bulb(96, 28, 0.6), ok(112, 60, 0.6)],
  market: [r(20, 74, 88, 36, M, 3), row(5, 18, 28, 18.4, 0, (x, y, i) => p(`M${x} ${y} h18.4 v16 q-9 9 -18.4 0 Z`, i % 2 ? W : R)), l('M22 50 V74 M106 50 V74', N, 4), apple(36, 68, 0.42), apple(52, 68, 0.42, G), carrot(72, 64, 0.5), apple(92, 68, 0.42, Y)],
  // Thuế
  joint: [house(64, 44, 1.25), P(34, 90, 0.8, 'B'), P(94, 90, 0.8, 'K long'), key(64, 98, [0.6, 90])],
  owe: [P(32, 66, 1.05, 'B worry'), P(98, 66, 1.05, 'G happy'), doc(64, 34, 0.6, '$'), arr(48, 96, 82, 96, R, 6)],
  preparation: [suit(46, 74, 1.35, O), clip(98, 50, 0.95), shirt(40, 26, 0.5)],
  spouse: [P(38, 60, 1.15, 'N bow'), P(90, 60, 1.15, 'K long happy'), heart(64, 24, 0.6), ring(64, 100, 0.6)],
  // Bảo tàng
  museum: [shadow(64, 114, 48), p('M64 16 L112 46 H16 Z', O), c(64, 35, 6, C), r(20, 46, 88, 10, C, 2), row(4, 27, 56, 21.5, 0, (x, y) => r(x, y, 10, 36, W, 2)), r(20, 92, 88, 8, A, 2), r(14, 100, 100, 10, Z, 2)],
  admire: [r(74, 90, 40, 22, A, 2), vase(94, 60, 0.95, V), P(32, 78, 1.1, 'O bun joy'), heart(60, 36, 0.55), heart(44, 22, 0.35, K), spark(94, 60, 32, 8, Y, 5, 4)],
  collection: [r(12, 18, 104, 94, T, 3), r(18, 24, 92, 40, C), r(18, 70, 92, 36, C), vase(36, 44, 0.55), crown(64, 48, 0.5), gem(92, 46, 0.5), ship(36, 86, 0.5), mask(64, 88, 0.5), coin(92, 88, 0.65)],
  criticism: [frame(84, 46, 1.05), P(34, 78, 1.1, 'V glasses angry beard'), bub(86, 98, 46, 24, l('M-12 0 H12', R, 4) + '', 'l')],
  express: [mask(38, 48, 0.95), mask(90, 48, 0.95, S, true), P(64, 92, 0.8, 'O joy')],
  fashion: [dress(42, 58, 1.15), hat(96, 32, 0.7), shoe(94, 98, 0.85), glasses(94, 64, 0.6)],
  leisure: [sofa(60, 82, 1.45), P(54, 56, 0.75, 'G joy phones'), mug(108, 84, 0.5), sun(104, 26, 0.7)],
  respond: [mail(36, 40, 1), arc(70, 46, 34, -30, 80, G, 7), mail(48, 98, 1, S)],
  specialize: [P(50, 62, 1.45, 'N tie glasses'), at(98, 40, 1, hammer(0, 0, 0.85), 30), r(80, 74, 34, 8, M, 2), open(92, 102, 0.75)],
  spectrum: [R, O, Y, G, B, V].map((f, i) => l(`M${12 + i * 7} 96 A${52 - i * 7} ${52 - i * 7} 0 0 1 ${116 - i * 7} 96`, f, 7.4)).join('') + l('M8.500 96 A55.5 55.5 0 0 1 119.5 96 M50.5 96 A13.5 13.5 0 0 1 77.5 96') + cloud(24, 98, 0.65) + cloud(104, 98, 0.65),
};
