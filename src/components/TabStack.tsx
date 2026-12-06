import { Stack } from 'expo-router';
import { type ReactNode } from 'react';
import { useColors } from '@/theme';

/** Stack dùng chung cho mỗi tab: large title trên iOS, header phẳng hợp theme. */
export function TabStack({ children }: { children?: ReactNode }) {
  const c = useColors();
  return (
    <Stack
      screenOptions={{
        headerLargeTitleEnabled: true,
        headerShadowVisible: false,
        headerLargeTitleShadowVisible: false,
        headerStyle: { backgroundColor: c.bg },
        headerLargeStyle: { backgroundColor: c.bg },
        headerTintColor: c.primary,
        headerTitleStyle: { color: c.text },
        headerLargeTitleStyle: { color: c.text },
        headerBackButtonDisplayMode: 'minimal',
        contentStyle: { backgroundColor: c.bg },
      }}
    >
      {children}
    </Stack>
  );
}
