import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'daily-reminder';
const MESSAGES = [
  'Đến giờ học TOEIC rồi! Vài thẻ từ vựng thôi, giữ chuỗi ngày học nhé 🔥',
  'Hôm nay ôn 10 phút Part 5 chưa? ✏️',
  'Thẻ từ vựng đang chờ ôn. Mở app giữ streak nào!',
];

if (Platform.OS !== 'web') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

/** Bật/tắt thông báo nhắc học hằng ngày (thông báo local, không cần mạng). Trả về false nếu bị từ chối quyền. */
export async function applyReminder(enabled: boolean, hour: number, minute: number): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return true;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Nhắc học hằng ngày',
      importance: AndroidImportance.DEFAULT,
    });
  }
  const perm = await Notifications.getPermissionsAsync();
  const granted = perm.granted || (await Notifications.requestPermissionsAsync()).granted;
  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'TOEIC Mỗi Ngày',
      body: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
    },
    trigger:
      Platform.OS === 'android'
        ? { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: CHANNEL }
        : { type: Notifications.SchedulableTriggerInputTypes.CALENDAR, hour, minute, repeats: true },
  });
  return true;
}
