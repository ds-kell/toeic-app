import { NativeTabs } from 'expo-router/native-tabs';
import { dueIds } from '@/lib/session';
import { useStore } from '@/lib/store';
import { useColors } from '@/theme';

export default function TabsLayout() {
  const c = useColors();
  const { state } = useStore();
  const due = dueIds(state).length;

  return (
    <NativeTabs tintColor={c.primary} backgroundColor={c.card} indicatorColor={c.primarySoft}>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Label>Hôm nay</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="vocab">
        <NativeTabs.Trigger.Label>Từ vựng</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'book', selected: 'book.fill' }} md="menu_book" />
        {due > 0 ? <NativeTabs.Trigger.Badge>{due > 99 ? '99+' : String(due)}</NativeTabs.Trigger.Badge> : null}
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="grammar">
        <NativeTabs.Trigger.Label>Ngữ pháp</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="pencil.line" md="edit_note" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="dictionary">
        <NativeTabs.Trigger.Label>Từ điển</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" md="search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Label>Hồ sơ</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="account_circle" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
