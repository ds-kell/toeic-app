import { A, B, C, D, F, G, I, K, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, bagS, ban, bar, bed, bell, bolt, bottle, box, broom, bub, c, cal, calc, can, cart, cash, chair, clip, clock, coin, coins, crown, disk, doc, dot, drop, fish, folder, gift, glasses, guitar, hat, heart, house, key, l, laptop, leaf, lens, link, lock, map, mount, mug, no, note, num, office, open, p, palm, pc, pen, phone, piano, printer, r, robot, row, server, shadow, shirt, shoe, snow, sofa, star, suit, sun, tag, tel, think, ticket, train, tree, tv, txt, usb, warn } from './kit.mjs';

export default {
  // Mua sắm
  shopping: [cart(54, 70, 1.35, gift(-6, -22, 0.5) + bottle(12, -26, 0.5)), bagS(102, 40, 0.75), bagS(106, 92, 0.6, K)],
  comfort: [sofa(64, 78, 1.6, G), P(64, 58, 0.85, 'O sleep'), heart(104, 28, 0.5), mug(18, 108, 0.35)],
  // Hoá đơn
  customer: [P(44, 58, 1.25, 'O long joy'), bagS(92, 80, 0.95, B), heart(92, 32, 0.5)],
  mistake: [r(20, 20, 78, 88, W, 4), txt(58, 60, 24, '2+2=5'), `<ellipse cx="80" cy="52" rx="14" ry="15" fill="none" stroke="${R}" stroke-width="4"/>`, bar(30, 78, 50, 5), bar(30, 90, 36, 5), pen(104, 88, [0.95, 30], R)],
  order: [clip(44, 60, 1.35), chair(98, 40, 0.75), num(98, 88, 1, '×10', O)],
  // Âm nhạc
  music: [note(64, 62, 1.6)],
  divide: [at(48, 64, 1.35, p('M4 -28 A28 28 0 0 0 4 28 Z', T) + p('M4 -22 A22 22 0 0 0 4 22 Z', Y) + dot(-7, -8, 4, R) + dot(-9, 8, 4, R)), at(80, 64, 1.35, p('M-4 -28 A28 28 0 0 1 -4 28 Z', T) + p('M-4 -22 A22 22 0 0 1 -4 22 Z', Y) + dot(7, -8, 4, R) + dot(9, 8, 4, R)), l('M64 8 V120', N, 4, 'stroke-dasharray="9 8"')],
  prefer: [open(34, 40, 0.8), tv(96, 40, 0.75, '', A), heart(34, 78, 0.5), P(64, 92, 0.9, 'G happy'), no(104, 78, 0.5)],

  // Tàu hoả
  train: [train(64, 60, 1.6), shadow(64, 114, 34)],

  // Điện tử
  disk: [disk(64, 62, 1.75)],
  network: [l('M64 64 L24 28 M64 64 L104 28 M64 64 L24 100 M64 64 L104 100', N, 4), server(64, 64, 0.7), laptop(24, 28, 0.6), pc(104, 28, 0.55), phone(24, 100, 0.6), printer(104, 100, 0.55)],
  software: [pc(60, 60, 1.55, row(2, -13, -8, 0, 13, (_, y, j) => row(3, -13, y, 13, 0, (x, yy, i) => bar(x - 4.5, yy - 3, 9, 9, [B, O, G, V, R, Y][j * 3 + i], 2)))), disk(106, 100, 0.55)],
  store: [server(46, 60, 1.3), usb(98, 48, 0.85), arr(88, 92, 72, 84, G, 7), folder(102, 100, 0.55)],
  // Khách sạn
  hotel: [office(64, 72, 1.35, V, 3), r(38, 12, 52, 20, N, 4), row(3, 48, 22, 16, 0, (x, y) => star(x, y, 0.22)), p('M50 92 H78 L82 101 H46 Z', R)],
  'check-in': [P(92, 48, 0.95, 'N tie happy'), r(54, 82, 70, 34, M, 3), bell(108, 74, 0.35), key(68, 74, 0.45), F(26, 78, 0.95, 'O carry'), suit(40, 104, 0.45), clock(36, 22, 0.55)],
  expect: [P(46, 70, 1.35, 'K long happy'), think(94, 38, 1, c(0, 1, 11, '#F6C9A0') + dot(-4, 1, 1.6) + dot(4, 1, 1.6) + l('M-3 5 Q0 8 3 5', N, 1.8) + l('M0 -10 Q4 -14 5 -9', M, 2)), cal(102, 96, 0.55)],
  service: [at(88, 58, 1.2, r(-26, 0, 52, 5, A, 2) + p('M-20 0 Q-20 -24 0 -24 Q20 -24 20 0 Z', W) + dot(0, -26, 3.4)), P(36, 60, 1.05, 'N bow happy'), clock(104, 100, 0.6)],

  // Ngân hàng
  accept: [P(38, 60, 1.1, 'K long joy'), gift(82, 74, 0.85), heart(98, 30, 0.6), palm(64, 106, 0.8)],
  borrow: [P(30, 52, 0.95, 'B happy'), P(98, 52, 0.95, 'O long happy'), phone(64, 74, 0.75), arr(82, 100, 46, 100, G, 7)],
};
