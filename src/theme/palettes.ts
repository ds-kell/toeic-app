/**
 * Bảng màu của từng theme. Mọi màu và gradient của app nằm ở đây; màn hình chỉ gọi useColors().
 *
 * - Màu báo hiệu (good / bad / warn) luôn là màu phẳng, đi kèm icon và chữ; không lấy chúng để trang trí.
 * - Gradient (`g`) chỉ dùng cho điểm nhấn: thẻ chính, nút chính, thanh tiến độ, huy hiệu, quầng sáng đầu trang.
 *   Đoạn chữ dài luôn nằm trên `card` / `bg` phẳng.
 * - Gradient viết bằng cú pháp CSS, vẽ bằng `backgroundImage` có sẵn của React Native (View trên iOS/Android/web).
 */

export type ThemeName = 'prism' | 'foil' | 'ink' | 'classic';

export const DEFAULT_THEME: ThemeName = 'foil';

/** Thứ tự hiện trong Cài đặt */
export const THEMES: { id: ThemeName; name: string }[] = [
  { id: 'foil', name: 'Màng holo' },
  { id: 'prism', name: 'Lăng kính' },
  { id: 'ink', name: 'Mực cầu vồng' },
  { id: 'classic', name: 'Cổ điển' },
];

export type Tile = { bg: string; fg: string };

export type Gradients = {
  /** Quầng sáng đầu trang; phải tan hết về trong suốt ở mép vì header là màu phẳng */
  page: string;
  /** Thẻ chính, chữ dùng onHero / onHeroSub */
  hero: string;
  onHero: string;
  onHeroSub: string;
  /** Viền thẻ hero (theme có thẻ tối trên nền tối cần viền để tách khối) */
  heroRing?: string;
  /** Nền nút nằm trong thẻ hero */
  heroChip: string;
  /** Nút chính, chữ dùng onCta */
  cta: string;
  onCta: string;
  /** Viền cầu vồng */
  ring: string;
  /** Thanh tiến độ */
  bar: string;
  /** Vệt sáng lướt qua thẻ hero */
  sheen: string;
  /** Ô icon, mỗi ô một cặp sắc */
  tiles: Tile[];
  /** 7 ngày trong tuần trải theo quang phổ */
  week: string[];
  onWeek: string;
  /** Lịch học: sắc của từng cột tuần, đậm nhạt theo lượng XP */
  spectrum: string[];
};

/** Cắt dải màu thành các đoạn liền nhau, đoạn này nối tiếp đoạn kia. */
const steps = (...stops: string[]) => stops.slice(1).map((to, i) => `linear-gradient(90deg, ${stops[i]}, ${to})`);

const classicLight = {
  bg: '#F2F4F8',
  card: '#FFFFFF',
  cardAlt: '#F7F8FB',
  text: '#111827',
  sub: '#6B7280',
  line: '#E5E7EB',
  primary: '#2563EB',
  primarySoft: '#DBEAFE',
  onPrimary: '#FFFFFF',
  good: '#16A34A',
  goodSoft: '#DCFCE7',
  bad: '#DC2626',
  badSoft: '#FEE2E2',
  warn: '#D97706',
  warnSoft: '#FEF3C7',
  fire: '#F97316',
  gold: '#EAB308',
  purple: '#7C3AED',
  purpleSoft: '#EDE9FE',
  /** Tiến độ của một phiên học (không phải báo đúng/sai) */
  session: '#16A34A',
  g: null as Gradients | null,
};

export type Colors = typeof classicLight;

const classicDark: Colors = {
  bg: '#0B0F17',
  card: '#161B26',
  cardAlt: '#1E2431',
  text: '#F3F4F6',
  sub: '#9CA3AF',
  line: '#2A3141',
  primary: '#60A5FA',
  primarySoft: '#1E3A5F',
  onPrimary: '#0B0F17',
  good: '#4ADE80',
  goodSoft: '#14361F',
  bad: '#F87171',
  badSoft: '#3F1D1D',
  warn: '#FBBF24',
  warnSoft: '#3A2E10',
  fire: '#FB923C',
  gold: '#FACC15',
  purple: '#A78BFA',
  purpleSoft: '#2E2550',
  session: '#4ADE80',
  g: null,
};

// Màu báo hiệu dùng chung cho các theme đa sắc: đậm hơn bản cũ để chữ đạt AA trên nền nhạt cùng tông
const signalLight = {
  good: '#15703A',
  goodSoft: '#DDF8E6',
  bad: '#B91C1C',
  badSoft: '#FEE4E4',
  warn: '#92500A',
  warnSoft: '#FEF1CC',
  fire: '#AD3A08',
  gold: '#875700',
};
const signalDark = {
  good: '#4ADE80',
  goodSoft: '#12351F',
  bad: '#FF8A8A',
  badSoft: '#431C20',
  warn: '#FBBF24',
  warnSoft: '#3A2E10',
  fire: '#FB923C',
  gold: '#FACC15',
};

// ---------- Lăng kính: dải quang phổ bão hoà, chữ trắng ----------

const PRISM = '#0B6E99 0%, #3B46D6 26%, #7A2BD0 50%, #BE1A7E 76%, #C2410C 100%';
const PRISM_BAR = '#06B6D4, #4F6BF6, #9B4DF0, #EC4899, #FB923C';
const prismG: Gradients = {
  page: 'radial-gradient(ellipse 70% 42% at 12% 45%, #22D3EE30, #22D3EE00), radial-gradient(ellipse 70% 45% at 58% 48%, #8B5CF633, #8B5CF600), radial-gradient(ellipse 55% 42% at 100% 50%, #F472B636, #F472B600)',
  hero: `linear-gradient(115deg, ${PRISM})`,
  onHero: '#FFFFFF',
  onHeroSub: '#FFFFFF',
  heroChip: '#FFFFFF2E',
  cta: `linear-gradient(100deg, ${PRISM})`,
  onCta: '#FFFFFF',
  ring: `linear-gradient(115deg, ${PRISM_BAR})`,
  bar: `linear-gradient(90deg, ${PRISM_BAR})`,
  sheen: 'linear-gradient(105deg, #FFFFFF00 20%, #FFFFFF3D 50%, #FFFFFF00 80%)',
  tiles: [
    { bg: 'linear-gradient(135deg, #D97706, #E11D48)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #7C3AED, #C026D3)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #0891B2, #2563EB)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #2563EB, #7C3AED)', fg: '#FFFFFF' },
    { bg: 'linear-gradient(135deg, #DB2777, #EA580C)', fg: '#FFFFFF' },
  ],
  week: steps('#0E8FB0', '#2F74E0', '#5B55E8', '#8B3FE0', '#B92FC0', '#DB2777', '#E0462F', '#D96B06'),
  onWeek: '#FFFFFF',
  spectrum: ['#0EA5C6', '#3B82F6', '#6366F1', '#9333EA', '#C026D3', '#EC4899', '#F97316'],
};

const prismLight: Colors = {
  ...signalLight,
  bg: '#F6F5FD',
  card: '#FFFFFF',
  cardAlt: '#F1EFFB',
  text: '#17132E',
  sub: '#5C5776',
  line: '#E3DFF3',
  primary: '#5534DA',
  primarySoft: '#EAE5FF',
  onPrimary: '#FFFFFF',
  purple: '#A0218F',
  purpleSoft: '#FBE6F7',
  session: '#5534DA',
  g: prismG,
};

const prismDark: Colors = {
  ...signalDark,
  bg: '#0C0A18',
  card: '#181428',
  cardAlt: '#221D37',
  text: '#F5F3FF',
  sub: '#ABA5C6',
  line: '#312A4B',
  primary: '#A99BFF',
  primarySoft: '#2A2350',
  onPrimary: '#0C0A18',
  purple: '#F08BDD',
  purpleSoft: '#3D1B3A',
  session: '#A99BFF',
  g: { ...prismG, page: prismG.page.replaceAll('30,', '38,').replaceAll('33,', '40,').replaceAll('36,', '38,') },
};

// ---------- Màng holo: pastel óng ánh, chữ mực đậm ----------

const FOIL = '#8DE9F2 0%, #A9C3FF 24%, #D3B5FF 46%, #FBB4DB 68%, #FFCDA6 88%, #F6EBA4 100%';
const FOIL_STREAK =
  'linear-gradient(118deg, #FFFFFF00 8%, #FFFFFF8C 20%, #FFFFFF00 30%, #FFFFFF00 52%, #FFFFFF73 63%, #FFFFFF00 70%, #FFFFFF4D 82%, #FFFFFF00 92%)';
const foilG: Gradients = {
  page: 'radial-gradient(ellipse 70% 44% at 8% 46%, #67E8F959, #67E8F900), radial-gradient(ellipse 65% 46% at 52% 50%, #C4A5FF59, #C4A5FF00), radial-gradient(ellipse 60% 44% at 100% 48%, #FFA9D659, #FFA9D600)',
  hero: `${FOIL_STREAK}, linear-gradient(105deg, ${FOIL})`,
  onHero: '#1B1538',
  onHeroSub: '#362E5C',
  heroChip: '#FFFFFF80',
  cta: `linear-gradient(100deg, ${FOIL})`,
  onCta: '#1B1538',
  ring: 'linear-gradient(115deg, #4FD6E6, #8AA8FF, #C08BFF, #FF8CC8, #FFB37A)',
  bar: 'linear-gradient(90deg, #38C6DA, #7B9BFA, #B47BF7, #F472B6, #FDA45F)',
  sheen: 'linear-gradient(105deg, #FFFFFF00 20%, #FFFFFF99 50%, #FFFFFF00 80%)',
  tiles: [
    { bg: 'linear-gradient(135deg, #FFE39A, #FFB8A8)', fg: '#5B2A10' },
    { bg: 'linear-gradient(135deg, #D9C2FF, #FFB9E2)', fg: '#4A1D6B' },
    { bg: 'linear-gradient(135deg, #9CF0EC, #A9CFFF)', fg: '#0F3D5C' },
    { bg: 'linear-gradient(135deg, #B4CBFF, #D5BBFF)', fg: '#2B2470' },
    { bg: 'linear-gradient(135deg, #FFB9DA, #FFD3A3)', fg: '#6B1D3E' },
  ],
  week: steps('#8DE9F2', '#9DD2FF', '#B0C0FF', '#CDB6FF', '#EBB4F2', '#FBB4DB', '#FFC0B4', '#FFD79C'),
  onWeek: '#2B2050',
  spectrum: ['#38C6DA', '#5FAAF0', '#7B9BFA', '#B47BF7', '#E070D0', '#F472B6', '#FDA45F'],
};

const foilLight: Colors = {
  ...signalLight,
  bg: '#F8F6FC',
  card: '#FFFFFF',
  cardAlt: '#F3F0FA',
  text: '#1B1538',
  sub: '#5E5779',
  line: '#E6E0F2',
  primary: '#6239C4',
  primarySoft: '#EDE6FF',
  onPrimary: '#FFFFFF',
  purple: '#A1287F',
  purpleSoft: '#FFE6F5',
  session: '#6239C4',
  g: foilG,
};

const foilDark: Colors = {
  ...signalDark,
  bg: '#100D1C',
  card: '#1B172B',
  cardAlt: '#25203A',
  text: '#F7F4FF',
  sub: '#B0A9CA',
  line: '#352E50',
  primary: '#CDB8FF',
  primarySoft: '#312852',
  onPrimary: '#100D1C',
  purple: '#FFA6DA',
  purpleSoft: '#42203A',
  session: '#CDB8FF',
  g: {
    ...foilG,
    page: 'radial-gradient(ellipse 70% 44% at 8% 46%, #67E8F92E, #67E8F900), radial-gradient(ellipse 65% 46% at 52% 50%, #C4A5FF33, #C4A5FF00), radial-gradient(ellipse 60% 44% at 100% 48%, #FFA9D62E, #FFA9D600)',
  },
};

// ---------- Mực cầu vồng: nền trung tính, thẻ mực đen có tia sáng tán sắc ----------

const INK_RING = '#22D3EE, #6D7CFF, #C05CFF, #FF5FA8, #FF9D4D, #FFE066';
const inkG: Gradients = {
  page: 'radial-gradient(ellipse 60% 30% at 88% 42%, #FF5FA81F, #FF5FA800), radial-gradient(ellipse 60% 30% at 20% 42%, #22D3EE1F, #22D3EE00)',
  hero: 'radial-gradient(ellipse 34% 90% at 100% 0%, #D9480FCC, #D9480F00), radial-gradient(ellipse 42% 80% at 82% 110%, #D61F8ACC, #D61F8A00), radial-gradient(ellipse 46% 70% at 45% 115%, #6A3DF0CC, #6A3DF000), radial-gradient(ellipse 40% 90% at 0% 100%, #0891B2B3, #0891B200), linear-gradient(90deg, #110E1E, #110E1E)',
  heroRing: `linear-gradient(100deg, ${INK_RING})`,
  onHero: '#FFFFFF',
  onHeroSub: '#F4F1FF',
  heroChip: '#FFFFFF26',
  cta: 'linear-gradient(90deg, #16122A, #16122A)',
  onCta: '#FFFFFF',
  ring: `linear-gradient(100deg, ${INK_RING})`,
  bar: `linear-gradient(90deg, ${INK_RING})`,
  sheen: 'linear-gradient(105deg, #FFFFFF00 20%, #FFFFFF33 50%, #FFFFFF00 80%)',
  tiles: [
    { bg: 'linear-gradient(135deg, #16122A, #16122A)', fg: '#FFD84D' },
    { bg: 'linear-gradient(135deg, #16122A, #16122A)', fg: '#CE8BFF' },
    { bg: 'linear-gradient(135deg, #16122A, #16122A)', fg: '#45DDF2' },
    { bg: 'linear-gradient(135deg, #16122A, #16122A)', fg: '#8E9BFF' },
    { bg: 'linear-gradient(135deg, #16122A, #16122A)', fg: '#FF80BA' },
  ],
  week: steps('#22D3EE', '#5AA2FF', '#7D7CFF', '#A968FF', '#DC5DE0', '#FF5FA8', '#FF7F72', '#FFA24D'),
  onWeek: '#16122A',
  spectrum: ['#22C7E0', '#5AA2FF', '#7D7CFF', '#A968FF', '#DC5DE0', '#FF5FA8', '#FF9D4D'],
};

const inkLight: Colors = {
  ...signalLight,
  bg: '#F5F5F7',
  card: '#FFFFFF',
  cardAlt: '#EFEFF3',
  text: '#15131F',
  sub: '#5B5968',
  line: '#E2E1E8',
  primary: '#4B34C9',
  primarySoft: '#E9E6FB',
  onPrimary: '#FFFFFF',
  purple: '#9B1F86',
  purpleSoft: '#F8E6F4',
  session: '#4B34C9',
  g: inkG,
};

const inkDark: Colors = {
  ...signalDark,
  bg: '#08070D',
  card: '#14121D',
  cardAlt: '#1E1B2A',
  text: '#F5F4FA',
  sub: '#A6A3B5',
  line: '#2C2939',
  primary: '#A6A0FF',
  primarySoft: '#262147',
  onPrimary: '#08070D',
  purple: '#EE8FDC',
  purpleSoft: '#381B34',
  session: '#A6A0FF',
  g: { ...inkG, cta: 'linear-gradient(90deg, #221C3D, #221C3D)', tiles: inkG.tiles.map((t) => ({ ...t, bg: 'linear-gradient(135deg, #251F40, #251F40)' })) },
};

export const palettes: Record<ThemeName, { light: Colors; dark: Colors }> = {
  prism: { light: prismLight, dark: prismDark },
  foil: { light: foilLight, dark: foilDark },
  ink: { light: inkLight, dark: inkDark },
  classic: { light: classicLight, dark: classicDark },
};
