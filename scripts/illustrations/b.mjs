import { A, B, C, F, G, K, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, bub, bulb, burger, c, cal, car, carrot, clip, cloud, coin, crown, cup, doc, dots3, dress, drink, dumb, easel, factory, flag, frame, gem, glasses, graph, hammer, hat, heart, house, key, l, magnet, mail, mask, mega, mount, mug, no, office, ok, open, openbox, p, papers, pen, phone, r, ring, row, ruler, shadow, shake, ship, shirt, shoe, sofa, spark, speed, star, suit, sun, tag, vase } from './kit.mjs';

export default {
  // Tuyển dụng & đào tạo
  success: [mount(64, 80, 1.4), flag(62, 26, 0.75), F(44, 48, 0.55, 'O up joy'), star(104, 24, 0.55)],
  // Đặt văn phòng phẩm
  everyday: [cal(64, 60, 1.7, row(3, 0, 0, 0, 0, (_, __, j) => row(4, -16.5, 2 + j * 9, 11, 0, (x, y) => l(`M${x - 3} ${y - 1} l2.5 3 l4 -5`, G, 2.4))))],

  // Marketing
  compare: [l('M64 26 V104', N, 7), r(42, 102, 44, 10, N, 4), l('M22 46 L106 34', N, 7), c(64, 28, 7, Y), l('M22 46 L10 76 M22 46 L34 76 M106 34 L94 64 M106 34 L118 64', Z, 3), apple(22, 62, 0.5), c(106, 51, 12, O), p('M6 76 H38 Q36 90 22 90 Q8 90 6 76 Z', Y), p('M90 64 H122 Q120 78 106 78 Q92 78 90 64 Z', Y)],
  market: [r(20, 74, 88, 36, M, 3), row(5, 18, 28, 18.4, 0, (x, y, i) => p(`M${x} ${y} h18.4 v16 q-9 9 -18.4 0 Z`, i % 2 ? W : R)), l('M22 50 V74 M106 50 V74', N, 4), apple(36, 68, 0.42), apple(52, 68, 0.42, G), carrot(72, 64, 0.5), apple(92, 68, 0.42, Y)],
  // Thuế
  // Bảo tàng
  museum: [shadow(64, 114, 48), p('M64 16 L112 46 H16 Z', O), c(64, 35, 6, C), r(20, 46, 88, 10, C, 2), row(4, 27, 56, 21.5, 0, (x, y) => r(x, y, 10, 36, W, 2)), r(20, 92, 88, 8, A, 2), r(14, 100, 100, 10, Z, 2)],
  fashion: [dress(42, 58, 1.15), hat(96, 32, 0.7), shoe(94, 98, 0.85), glasses(94, 64, 0.6)],
};
