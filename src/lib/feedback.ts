import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { type Settings } from './store';

let current: Pick<Settings, 'speechRate' | 'accent' | 'haptics'> = { speechRate: 0.9, accent: 'en-US', haptics: true };

/** Gọi từ root layout mỗi khi cài đặt đổi. */
export function syncFeedbackSettings(s: Settings) {
  current = { speechRate: s.speechRate, accent: s.accent, haptics: s.haptics };
}

export function speak(text: string, rate?: number) {
  Speech.stop();
  Speech.speak(text, { language: current.accent, rate: rate ?? current.speechRate });
}

const enabled = () => current.haptics && Platform.OS !== 'web';

export const haptic = {
  tap: () => enabled() && Haptics.selectionAsync().catch(() => {}),
  light: () => enabled() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}),
  success: () => enabled() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}),
  error: () => enabled() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {}),
};
