import { createContext, useContext } from 'react';
import { useColorScheme } from 'react-native';
import { DEFAULT_THEME, palettes, type Colors, type ThemeName } from './palettes';

export type { Colors, Gradients, ThemeName, Tile } from './palettes';

/** Theme người dùng chọn trong Cài đặt; sáng/tối vẫn theo máy. */
export const ThemeNameContext = createContext<ThemeName>(DEFAULT_THEME);

export function useColors(): Colors {
  const p = palettes[useContext(ThemeNameContext)] ?? palettes[DEFAULT_THEME];
  return useColorScheme() === 'dark' ? p.dark : p.light;
}

export function useIsDark() {
  return useColorScheme() === 'dark';
}

/** Trộn 13% `color` lên nền đặc `base` (#RRGGBB): nền nhạt cùng tông mà không để lộ quầng sáng phía sau làm giảm tương phản. */
export function tint(color: string, base: string) {
  const at = (h: string, i: number) => parseInt(h.slice(i, i + 2), 16);
  return '#' + [1, 3, 5].map((i) => Math.round(at(base, i) + (at(color, i) - at(base, i)) * 0.13).toString(16).padStart(2, '0')).join('');
}

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;

export const type = {
  hero: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '800' as const, letterSpacing: -0.3 },
  h2: { fontSize: 17, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22 },
  sub: { fontSize: 13, lineHeight: 18 },
  caption: { fontSize: 11, fontWeight: '600' as const, letterSpacing: 0.4 },
};
