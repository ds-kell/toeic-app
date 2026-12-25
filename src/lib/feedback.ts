import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { setSpeechPrefs } from './speech';
import { type Settings } from './store';

let hapticsOn = true;

/** Gọi từ root layout mỗi khi cài đặt đổi. */
export function syncFeedbackSettings(s: Settings) {
  hapticsOn = s.haptics;
  setSpeechPrefs({ accent: s.accent, rate: s.speechRate });
}

export { speak, speakNext } from './speech';

const enabled = () => hapticsOn && Platform.OS !== 'web';

export const haptic = {
  tap: () => enabled() && Haptics.selectionAsync().catch(() => {}),
  light: () => enabled() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
  success: () => enabled() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () => enabled() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
};
