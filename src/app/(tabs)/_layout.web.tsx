// Web không có thanh tab hệ thống → dùng headless tabs của expo-router, thanh tab dưới đáy giống app.
import { TabList, TabSlot, TabTrigger, Tabs, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, Text } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { useColors } from '@/theme';

const TABS: { name: string; href: '/home' | '/vocab' | '/grammar' | '/dictionary' | '/profile'; label: string; icon: IconName }[] = [
  { name: 'home', href: '/home', label: 'Hôm nay', icon: 'home' },
  { name: 'vocab', href: '/vocab', label: 'Từ vựng', icon: 'book' },
  { name: 'grammar', href: '/grammar', label: 'Ngữ pháp', icon: 'pencil' },
  { name: 'dictionary', href: '/dictionary', label: 'Từ điển', icon: 'search' },
  { name: 'profile', href: '/profile', label: 'Hồ sơ', icon: 'person' },
];

// ref của TabTrigger khác kiểu ref của Pressable; nút chỉ cần onPress nên bỏ ref đi
function TabButton({ icon, label, isFocused, ref: _ref, ...props }: TabTriggerSlotProps & { icon: IconName; label: string }) {
  const c = useColors();
  const color = isFocused ? c.primary : c.sub;
  return (
    <Pressable {...props} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, gap: 2 }}>
      <Icon name={icon} size={22} color={color} />
      <Text style={{ fontSize: 11, color, fontWeight: isFocused ? '700' : '500' }}>{label}</Text>
    </Pressable>
  );
}

export default function WebTabs() {
  const c = useColors();
  return (
    <Tabs>
      <TabSlot />
      <TabList style={{ flexDirection: 'row', backgroundColor: c.card, borderTopWidth: 1, borderTopColor: c.line }}>
        {TABS.map((t) => (
          <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
            <TabButton icon={t.icon} label={t.label} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  );
}
