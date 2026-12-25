import { Pressable, View } from 'react-native';
import { haptic } from '@/lib/feedback';
import { useStore } from '@/lib/store';
import { radius, space, useColors, useIsDark } from '@/theme';
import { palettes, THEMES } from '@/theme/palettes';
import { Icon } from './Icon';
import { Card, T } from './ui';

/** Chọn bộ màu của app; mỗi ô vẽ bằng chính màu của theme đó. Sáng/tối theo cài đặt máy. */
export function ThemePicker() {
  const c = useColors();
  const dark = useIsDark();
  const { state, setSettings } = useStore();
  return (
    <Card style={{ gap: space.md }}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.md }}>
        {THEMES.map((t) => {
          const p = palettes[t.id][dark ? 'dark' : 'light'];
          const on = state.settings.theme === t.id;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`Theme ${t.name}`}
              onPress={() => {
                haptic.tap();
                setSettings({ theme: t.id });
              }}
              style={({ pressed }) => [{ width: '46%', flexGrow: 1, gap: 6 }, pressed && { opacity: 0.75 }]}
            >
              <View style={{ padding: 3, borderRadius: radius.lg, borderWidth: 2, borderColor: on ? c.primary : c.line }}>
                <View style={{ borderRadius: radius.md - 2, padding: space.sm, gap: 6, backgroundColor: p.bg }}>
                  <View style={{ height: 34, borderRadius: radius.sm, backgroundColor: p.primary, backgroundImage: p.g?.hero }} />
                  <View style={{ height: 6, width: '70%', borderRadius: 3, backgroundColor: p.primary, backgroundImage: p.g?.bar }} />
                </View>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                {on ? <Icon name="check" size={16} color={c.primary} /> : null}
                <T kind="sub" color={on ? c.primary : c.text} style={{ fontWeight: '700' }}>
                  {t.name}
                </T>
              </View>
            </Pressable>
          );
        })}
      </View>
      <T kind="sub">Sáng hay tối theo cài đặt của máy.</T>
    </Card>
  );
}
