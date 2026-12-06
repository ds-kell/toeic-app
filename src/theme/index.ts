import { useColorScheme } from 'react-native';

const palette = {
  light: {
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
  },
  dark: {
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
  },
};

export type Colors = typeof palette.light;

export function useColors(): Colors {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}

export function useIsDark() {
  return useColorScheme() === 'dark';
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
