import { A, B, C, D, F, G, I, K, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, bagS, ban, bar, bed, bell, bolt, bottle, box, broom, bub, c, cal, calc, can, cart, cash, chair, clip, clock, coin, coins, crown, disk, doc, dot, drop, fish, folder, gift, glasses, guitar, hat, heart, house, key, l, laptop, leaf, lens, link, lock, map, mount, mug, no, note, num, office, open, p, palm, pc, pen, phone, piano, printer, r, robot, row, server, shadow, shirt, shoe, snow, sofa, star, suit, sun, tag, tel, think, ticket, train, tree, tv, txt, usb, warn } from './kit.mjs';

export default {
  // Mua sắm
  shopping: [cart(54, 70, 1.35, gift(-6, -22, 0.5) + bottle(12, -26, 0.5)), bagS(102, 40, 0.75), bagS(106, 92, 0.6, K)],
  bargain: [shirt(44, 60, 1.15, V), tag(92, 44, 1, '$5', R), star(98, 94, 0.55)],
  bear: [P(64, 78, 1.1, 'O worry'), P(26, 60, 0.7, 'B talk'), P(102, 60, 0.7, 'G talk dark'), P(20, 98, 0.75, 'V long'), P(108, 98, 0.75, 'R'), drop(86, 46, 0.3, S), l('M50 38 l6 8 M64 32 v10 M78 38 l-6 8', R, 4)],
  checkout: [r(10, 80, 108, 34, M, 4), r(14, 72, 70, 10, Z, 3), can(28, 60, 0.45), apple(48, 62, 0.4), box(68, 62, 0.42), P(98, 46, 0.95, 'G cap'), r(82, 88, 30, 18, N, 3), txt(97, 101, 11, '$12', G)],
  comfort: [sofa(64, 78, 1.6, G), P(64, 58, 0.85, 'O sleep'), heart(104, 28, 0.5), mug(18, 108, 0.35)],
  explore: [F(38, 72, 1.1, 'T walk cap'), map(92, 40, 0.8), tree(104, 88, 0.85), l('M8 110 H120', G, 6), lens(70, 92, 0.6)],
  merchandise: [r(10, 14, 108, 100, T, 3), r(16, 20, 96, 40, C), r(16, 66, 96, 42, C), shirt(34, 41, 0.45), shoe(64, 46, 0.42), bagS(94, 40, 0.45), hat(34, 88, 0.5), phone(64, 88, 0.55), glasses(94, 92, 0.5)],
  strictly: [P(44, 60, 1.25, 'N police angry'), ban(96, 40, 0.75, box(0, 0, 0.4)), doc(98, 92, 0.75, 'tick')],
  // Hoá đơn
  customer: [P(44, 58, 1.25, 'O long joy'), bagS(92, 80, 0.95, B), heart(92, 32, 0.5)],
  discount: [tag(62, 64, 1.75, '%', R)],
  estimate: [P(34, 74, 1.1, 'G flat'), think(86, 40, 1.4, txt(0, 6, 17, '≈ $5k', D)), calc(98, 100, 0.55)],
  impose: [P(64, 92, 0.95, 'B sad'), at(64, 26, 1.1, p('M-34 -12 H-6 L24 -8 Q32 -6 30 2 Q28 8 18 8 H-10 L-20 6 H-34 Z', '#F6C9A0') + r(-40, -16, 12, 26, N, 3)), r(32, 44, 64, 24, R, 3), txt(64, 62, 17, '+ $$', W), arr(16, 34, 16, 74, R, 7), arr(112, 34, 112, 74, R, 7)],
  mistake: [r(20, 20, 78, 88, W, 4), txt(58, 60, 24, '2+2=5'), `<ellipse cx="80" cy="52" rx="14" ry="15" fill="none" stroke="${R}" stroke-width="4"/>`, bar(30, 78, 50, 5), bar(30, 90, 36, 5), pen(104, 88, [0.95, 30], R)],
  order: [clip(44, 60, 1.35), chair(98, 40, 0.75), num(98, 88, 1, '×10', O)],
  // Âm nhạc
  music: [note(64, 62, 1.6)],
  disparate: [guitar(30, 58, 1.1), fish(96, 34, 0.85), piano(94, 92, 0.85), txt(64, 64, 26, '≠', R)],
  divide: [at(48, 64, 1.35, p('M4 -28 A28 28 0 0 0 4 28 Z', T) + p('M4 -22 A22 22 0 0 0 4 22 Z', Y) + dot(-7, -8, 4, R) + dot(-9, 8, 4, R)), at(80, 64, 1.35, p('M-4 -28 A28 28 0 0 1 -4 28 Z', T) + p('M-4 -22 A22 22 0 0 1 -4 22 Z', Y) + dot(7, -8, 4, R) + dot(9, 8, 4, R)), l('M64 8 V120', N, 4, 'stroke-dasharray="9 8"')],
  prefer: [open(34, 40, 0.8), tv(96, 40, 0.75, '', A), heart(34, 78, 0.5), P(64, 92, 0.9, 'G happy'), no(104, 78, 0.5)],
  relaxation: [l('M12 34 V112 M116 34 V112', M, 7), p('M14 52 Q64 118 114 52 Q64 88 14 52 Z', R), at(66, 74, 0.95, F(0, 0, 0.95, 'B stand sleep'), 80), p('M22 60 Q64 118 106 60 Q64 104 22 60 Z', O), l('M4 114 H124', G, 5), sun(100, 26, 0.75), note(28, 28, 0.5)],
  urge: [P(34, 56, 1.05, 'V long talk'), P(94, 78, 0.8, 'O flat'), piano(92, 112, 0.7), arr(56, 40, 86, 52, R, 7), bub(94, 28, 34, 24, note(0, 0, 0.35), 'l')],

  // Tàu hoả
  train: [train(64, 60, 1.6), shadow(64, 114, 34)],
  deluxe: [bed(64, 86, 1.45, V), crown(66, 40, 0.75), l('M64 4 V16', N, 3), star(22, 28, 0.35), star(108, 28, 0.35)],
  directory: [open(64, 74, 1.7, row(4, -24, -11, 0, 7, (x, y) => bar(x, y, 9, 3, N) + bar(x + 11, y, 7, 3)), row(4, 7, -11, 0, 7, (x, y) => bar(x, y, 9, 3, N) + bar(x + 11, y, 7, 3))), tel(64, 26, 0.65)],
  fare: [ticket(48, 42, 1.25), coins(38, 90, 0.95), coin(76, 90, 0.8), train(106, 90, 0.55)],
  operate: [P(44, 52, 1.1, 'B cap'), r(8, 82, 112, 34, Z, 4), l('M92 84 L104 54', N, 7), c(104, 52, 8, R), dot(26, 98, 5, G), dot(44, 98, 5, Y), dot(62, 98, 5, R), r(76, 92, 34, 14, I, 2)],
  remote: [mount(40, 56, 1.15), mount(92, 60, 1), house(98, 84, 0.45), l('M8 118 Q50 108 40 96 T92 98', T, 6), tree(22, 92, 0.45)],

  // Điện tử
  disk: [disk(64, 62, 1.75)],
  facilitate: [F(38, 60, 1.05, 'O push joy'), box(80, 66, 0.9), l('M8 92 H120', N, 5), row(5, 24, 101, 20, 0, (x, y) => c(x, y, 7, A)), arr(94, 30, 122, 30, G, 6)],
  network: [l('M64 64 L24 28 M64 64 L104 28 M64 64 L24 100 M64 64 L104 100', N, 4), server(64, 64, 0.7), laptop(24, 28, 0.6), pc(104, 28, 0.55), phone(24, 100, 0.6), printer(104, 100, 0.55)],
  software: [pc(60, 60, 1.55, row(2, -13, -8, 0, 13, (_, y, j) => row(3, -13, y, 13, 0, (x, yy, i) => bar(x - 4.5, yy - 3, 9, 9, [B, O, G, V, R, Y][j * 3 + i], 2)))), disk(106, 100, 0.55)],
  store: [server(46, 60, 1.3), usb(98, 48, 0.85), arr(88, 92, 72, 84, G, 7), folder(102, 100, 0.55)],
  // Khách sạn
  hotel: [office(64, 72, 1.35, V, 3), r(38, 12, 52, 20, N, 4), row(3, 48, 22, 16, 0, (x, y) => star(x, y, 0.22)), p('M50 92 H78 L82 101 H46 Z', R)],
  advanced: [robot(48, 66, 1.4), pc(102, 40, 0.7, l('M-15 7 L-5 -3 L3 3 L15 -10', G, 4)), bolt(104, 92, 0.75)],
  chain: [link(64, 28, 0.85), office(24, 82, 0.8), office(64, 82, 0.8), office(104, 82, 0.8), l('M24 56 V48 H104 V56', N, 4)],
  'check-in': [P(92, 48, 0.95, 'N tie happy'), r(54, 82, 70, 34, M, 3), bell(108, 74, 0.35), key(68, 74, 0.45), F(26, 78, 0.95, 'O carry'), suit(40, 104, 0.45), clock(36, 22, 0.55)],
  expect: [P(46, 70, 1.35, 'K long happy'), think(94, 38, 1, c(0, 1, 11, '#F6C9A0') + dot(-4, 1, 1.6) + dot(4, 1, 1.6) + l('M-3 5 Q0 8 3 5', N, 1.8) + l('M0 -10 Q4 -14 5 -9', M, 2)), cal(102, 96, 0.55)],
  housekeeper: [P(50, 56, 1.3, 'B bun apron happy'), broom(98, 64, 1.2), at(20, 98, 0.8, p('M-16 -14 H16 L12 18 H-12 Z', S) + l('M-16 -14 Q0 -34 16 -14', N, 3))],
  rate: [r(16, 14, 96, 96, W, 5), r(16, 14, 96, 20, N, 5), row(3, 34, 50, 0, 21, (x, y, i) => [sun, leaf, snow][i](x, y, 0.33) + bar(48, y - 2, 20, 5) + txt(90, y + 6, 15, ['$90', '$60', '$75'][i], D))],
  service: [at(88, 58, 1.2, r(-26, 0, 52, 5, A, 2) + p('M-20 0 Q-20 -24 0 -24 Q20 -24 20 0 Z', W) + dot(0, -26, 3.4)), P(36, 60, 1.05, 'N bow happy'), clock(104, 100, 0.6)],

  // Ngân hàng
  accept: [P(38, 60, 1.1, 'K long joy'), gift(82, 74, 0.85), heart(98, 30, 0.6), palm(64, 106, 0.8)],
  balance: [l('M64 28 V104', N, 7), r(42, 102, 44, 10, N, 4), l('M20 38 H108', N, 7), c(64, 28, 7, Y), l('M22 38 L10 72 M22 38 L34 72 M106 38 L94 72 M106 38 L118 72', Z, 3), coins(22, 62, 0.42), coins(106, 62, 0.42), p('M6 72 H38 Q36 86 22 86 Q8 86 6 72 Z', G), p('M90 72 H122 Q120 86 106 86 Q92 86 90 72 Z', R)],
  borrow: [P(30, 52, 0.95, 'B happy'), P(98, 52, 0.95, 'O long happy'), phone(64, 74, 0.75), arr(82, 100, 46, 100, G, 7)],
  cautiously: [P(38, 60, 1.15, 'N glasses flat'), doc(90, 74, 1.1, 'sig'), lens(76, 40, 0.75), warn(108, 26, 0.45)],
  'down payment': [house(80, 58, 1.2), coins(28, 90, 1.05), r(48, 104, 72, 13, W, 6), r(48, 104, 22, 13, G, 6), txt(25, 34, 20, '20%', D)],
  mortgage: [house(40, 46, 1.15), cash(94, 82, 1), arc(66, 62, 36, -50, 20, O, 6), lock(40, 98, 0.6)],
  signature: [doc(52, 60, 1.6, 'sig'), pen(94, 66, [1.25, 35])],
  'take out': [r(20, 12, 88, 66, Z, 6), r(34, 22, 60, 24, I, 3), r(30, 58, 68, 9, N, 3), r(40, 62, 48, 42, G, 2), txt(64, 92, 24, '$', W), arr(106, 84, 106, 116, O, 7)],
};
