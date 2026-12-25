import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { type StyleProp, type ViewStyle } from 'react-native';

// SF Symbols trên iOS, Material Symbols trên Android/web
const ICONS = {
  home: { ios: 'house.fill', android: 'home' },
  book: { ios: 'book.fill', android: 'menu_book' },
  pencil: { ios: 'pencil.line', android: 'edit_note' },
  search: { ios: 'magnifyingglass', android: 'search' },
  person: { ios: 'person.crop.circle.fill', android: 'account_circle' },
  flame: { ios: 'flame.fill', android: 'local_fire_department' },
  star: { ios: 'star.fill', android: 'star' },
  bolt: { ios: 'bolt.fill', android: 'bolt' },
  speaker: { ios: 'speaker.wave.2.fill', android: 'volume_up' },
  check: { ios: 'checkmark.circle.fill', android: 'check_circle' },
  cross: { ios: 'xmark.circle.fill', android: 'cancel' },
  close: { ios: 'xmark', android: 'close' },
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  gear: { ios: 'gearshape.fill', android: 'settings' },
  bell: { ios: 'bell.fill', android: 'notifications' },
  timer: { ios: 'timer', android: 'timer' },
  trophy: { ios: 'trophy.fill', android: 'emoji_events' },
  headphones: { ios: 'headphones', android: 'headphones' },
  keyboard: { ios: 'keyboard', android: 'keyboard' },
  cards: { ios: 'rectangle.stack.fill', android: 'style' },
  bookmark: { ios: 'bookmark', android: 'bookmark_add' },
  bookmarkFill: { ios: 'bookmark.fill', android: 'bookmark_added' },
  refresh: { ios: 'arrow.clockwise', android: 'refresh' },
  upload: { ios: 'square.and.arrow.up', android: 'upload' },
  download: { ios: 'square.and.arrow.down', android: 'download' },
  trash: { ios: 'trash', android: 'delete' },
  school: { ios: 'graduationcap.fill', android: 'school' },
  chart: { ios: 'chart.bar.fill', android: 'bar_chart' },
  bulb: { ios: 'lightbulb.fill', android: 'lightbulb' },
  brain: { ios: 'brain.head.profile', android: 'psychology' },
  sparkles: { ios: 'sparkles', android: 'auto_awesome' },
  translate: { ios: 'character.bubble', android: 'translate' },
  target: { ios: 'target', android: 'track_changes' },
  play: { ios: 'play.fill', android: 'play_arrow' },
  pause: { ios: 'pause.fill', android: 'pause' },
  back5: { ios: 'gobackward.5', android: 'replay_5' },
  lock: { ios: 'lock.fill', android: 'lock' },
  info: { ios: 'info.circle', android: 'info' },
} as const satisfies Record<string, { ios: SymbolViewProps['name'] & string; android: string }>;

export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size = 22,
  color,
  style,
}: {
  name: IconName;
  size?: number;
  color: string;
  style?: StyleProp<ViewStyle>;
}) {
  const n = ICONS[name];
  return (
    <SymbolView
      name={{ ios: n.ios, android: n.android, web: n.android } as SymbolViewProps['name']}
      size={size}
      tintColor={color}
      style={[{ width: size, height: size }, style]}
    />
  );
}

export const ICON_NAMES = ICONS;
