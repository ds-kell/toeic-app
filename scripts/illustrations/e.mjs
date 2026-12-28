import { A, B, C, F, G, I, M, N, O, P, R, S, T, V, W, Y, Z, apple, arc, arr, at, ban, bar, bed, bill, bolt, bottle, box, bread, brief, bub, bulb, burst, bus, c, cal, car, carrot, cash, check, clapb, clip, clock, coin, crate, crowd, cyc, doc, dot, drink, drop, e, egg, ex, finger, flag, flower, gear, germ, glass, heart, house, l, lens, mail, medal, meds, mega, mount, note, num, office, ok, p, paint, palm, papers, pass, pen, piggy, pin, plane, qm, r, row, scis, shield, ship, snow, spark, speed, stage, stairs, star, steth, sun, syr, table, tag, think, thumb, ticket, tower, train, tree, truck, txt, warn, wave } from './kit.mjs';

export default {
  // Thư từ
  fold: [p('M20 28 H64 V104 H20 Z', W), p('M64 28 L104 14 V90 L64 104 Z', I), l('M28 44 H54 M28 56 H54 M28 68 H46', A, 4), arc(66, 40, 34, -10, -150, O, 6)],
  mention: [P(30, 76, 1.05, 'O talk'), bub(82, 40, 72, 44, doc(-18, 0, 0.55) + bar(0, -8, 26, 5, Y) + bar(0, 3, 18, 5, A), 'l')],
  // Đặt cơm trưa
  list: [r(28, 10, 72, 108, W, 4), row(4, 44, 34, 0, 21, (x, y, i) => [apple, carrot, egg, bread][i](x, y, 0.32) + bar(58, y - 2, 32, 5)), bar(38, 16, 40, 6, R)],
  narrow: [p('M16 20 H112 L76 66 V112 L52 100 V66 Z', S), row(4, 30, 12, 22, 0, (x, y, i) => c(x, y + 18, 6, [R, Y, G, V][i])), c(64, 88, 6, G), arr(88, 92, 112, 92, O, 6)],

  // Hàng không
  // Vận chuyển
  remember: [P(52, 76, 1.3, 'B happy'), finger(100, 92, 0.65, B), think(88, 32, 1.05, bulb(0, 2, 0.45)), check(24, 34, 0.75)],

  // Nhà hát
  action: [F(52, 70, 1.25, 'R run'), burst(104, 40, 0.85, O), speed(4, 50, 14), clapb(100, 98, 0.65)],
  creative: [bulb(46, 50, 1.25), paint(92, 82, 0.95), star(96, 30, 0.45), pen(36, 104, [0.75, 60], R)],
  experience: [P(44, 60, 1.25, 'V gray glasses'), stairs(94, 86, 0.95, 4, G), star(100, 38, 0.5), medal(44, 112, 0.4, '★')],

  // Phòng khám
  manage: [P(64, 40, 1, 'N tie'), l('M64 78 V92 M24 104 V92 H104 V104 M64 92 V104', N, 4), gear(24, 108, 0.5, O), gear(64, 108, 0.5, G), gear(104, 108, 0.5, V), check(104, 34, 0.7)],
  // Sự kiện
  event: [flag(26, 40, 0.8), cal(70, 62, 1.35, star(0, 7, 0.42)), at(112, 30, 1, l('M0 14 Q4 26 -2 36', N, 2) + e(0, 0, 11, 14, O)), at(20, 88, 1, l('M0 14 Q4 26 -2 36', N, 2) + e(0, 0, 11, 14, G))],
  stage: [stage(64, 62, 1.42), p('M64 18 L96 92 H32 Z', Y, 'stroke="none" opacity=".45"'), e(64, 91, 32, 6, Y, 'opacity=".7"')],

  // Tin tuyển dụng

  // Du lịch
  blanket: [p('M0 128 V84 Q32 62 64 80 T128 76 V128 Z', W), house(38, 64, 0.95, W), car(94, 82, 0.85, R), p('M76 66 Q88 58 104 66 Q108 72 102 70 T88 71 T76 70 Z', W), snow(24, 22, 0.35), snow(66, 18, 0.3), snow(104, 28, 0.4)],
};
