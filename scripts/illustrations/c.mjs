import { A, B, C, D, F, G, I, K, M, N, O, P, R, S, W, Y, Z, apple, arr, at, ball, bar, bars, batt, bed, bottle, bowl, bread, bub, burst, c, can, car, carrot, check, clapb, clip, clock, cup, cutl, cyc, door, dot, dots3, drop, easel, egg, eye, film, finger, flower, frame, game, gear, heart, idcard, key, l, leaf, lens, mask, mega, mount, no, note, ok, open, p, papers, pc, plant, puz, qm, r, row, shirt, shoe, slice, sofa, spark, speed, stairs, star, steam, target, tel, temp, think, tube1, txt } from './kit.mjs';

export default {
  // Thuê xe
  busy: [P(64, 70, 1.3, 'B worry headset'), tel(22, 92, 0.75), papers(106, 92, 0.75), bub(26, 34, 36, 24, dots3(), 'r'), clock(104, 34, 0.7)],
  // Ăn ngoài
  excite: [F(64, 74, 1.25, 'R up joy'), burst(24, 36, 0.6), burst(106, 36, 0.6, O), star(22, 88, 0.4), star(108, 88, 0.4)],
  forget: [P(56, 74, 1.3, 'B worry'), think(92, 32, 1, qm(0, 0, 0.7)), key(28, 28, [0.7, -20]), l('M10 44 h10 M14 52 h8', Z, 3)],
  // Ứng tuyển & phỏng vấn
  present: [easel(80, 46, 1.35, bars(-2, -8, 0.6)), F(26, 76, 1.1, 'N point')],

  // Bất động sản & phòng ban

  // Quy trình văn phòng
  practice: [ball(64, 26, 0.7), F(64, 84, 1.05, 'B up'), cyc(64, 64, 52, G, 5)],
  // Phim ảnh
  movie: [clapb(46, 48, 1.15), at(102, 74, 1.1, c(-10, -20, 8, C) + c(8, -22, 9, C) + c(-1, -28, 8, C) + p('M-19 -14 H19 L13 24 H-13 Z', W) + p('M-11 -13 H-3 L-3 23 H-8 Z M5 -13 H13 L9 23 H4 Z', R, 'stroke="none"')), film(52, 98, 0.9)],
};
