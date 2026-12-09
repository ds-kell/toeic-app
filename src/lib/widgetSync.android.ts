// Đẩy danh sách từ khó sang widget màn hình chính + thông báo ghim màn hình khoá (Android).
import { AndroidImportance, AndroidNotificationVisibility, getPermissionsAsync, requestPermissionsAsync, setNotificationChannelAsync } from 'expo-notifications';
import HardWordsWidget, { HardWordsGlassWidget, type HardWordsProps } from '@/widgets/HardWordsWidget';
import { LockWord } from '@/widgets/LockWordNotification';
import { Image } from 'react-native';
import { hardWords } from './hardWords';
import { findClip } from './speech';
import { type State } from './store';

export const widgetsSupported = true;

const CHANNEL = 'hard-words';
const NOTIF_ID = 'lock-word';
const MAX = 15;

let lastKey = '';
let timer: ReturnType<typeof setTimeout> | null = null;

/** Mỗi giờ bắt đầu từ một từ khác để widget không đứng yên một chữ. */
function startIndex(n: number) {
  return n ? Math.floor(Date.now() / 3_600_000) % n : 0;
}

/**
 * Tên tài nguyên res/raw của file phát âm làm sẵn. Bản release Android đóng gói asset âm thanh vào
 * res/raw, và resolveAssetSource trả về đúng tên đó (vd "assets_audio_us_43c88f6f2c6e").
 * Bản dev (Metro) trả về URL http → bỏ qua, widget dùng giọng máy.
 */
function rawName(text: string, accent: State['settings']['accent']): string {
  const clip = findClip(text, accent);
  if (clip === undefined) return '';
  const uri = Image.resolveAssetSource(clip)?.uri ?? '';
  return /^[a-z0-9_]+$/.test(uri) ? uri : '';
}

function build(state: State): HardWordsProps {
  const accent = state.settings.accent;
  const all = hardWords(state, 200);
  const words = all.slice(0, MAX).map((w) => ({ ...w, a: rawName(w.w, accent) }));
  return { words, i: startIndex(words.length), total: all.length, accent };
}

async function ensureChannel() {
  // Không kêu, không rung nhưng mức DEFAULT để vẫn hiện trên màn hình khoá
  // (nhiều máy ẩn thông báo "im lặng" mức LOW khỏi màn hình khoá).
  await setNotificationChannelAsync(CHANNEL, {
    name: 'Từ khó trên màn hình khoá',
    description: 'Thông báo ghim hiện một từ hay sai kèm phiên âm và nghĩa',
    importance: AndroidImportance.DEFAULT,
    sound: null,
    enableVibrate: false,
    vibrationPattern: null,
    showBadge: false,
    lockscreenVisibility: AndroidNotificationVisibility.PUBLIC,
  });
}

async function showLockWord(props: HardWordsProps) {
  const opts = {
    ongoing: true,
    channelId: CHANNEL,
    title: props.words[0] ? 'Từ khó' : 'TOEIC Mỗi Ngày',
    text: props.words.map((w) => `${w.w}: ${w.vi}`).slice(0, 3).join(' · ') || 'Chưa có từ khó',
  };
  const active = await LockWord.get(NOTIF_ID);
  if (active) await active.update(props, opts);
  else await LockWord.post(props, { ...opts, id: NOTIF_ID });
}

/** Gọi mỗi khi state đổi; chỉ cập nhật khi danh sách từ khó thực sự khác. */
export function syncWidgets(state: State) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    const props = build(state);
    const key = JSON.stringify([props.words, props.total, props.accent, state.settings.lockWords]);
    if (key === lastKey) return;
    lastKey = key;
    try {
      HardWordsWidget.updateSnapshot(props);
    } catch {
      // Widget chưa được thêm ra màn hình → bỏ qua
    }
    try {
      HardWordsGlassWidget.updateSnapshot({ ...props, glass: true });
    } catch {
      // Như trên
    }
    if (state.settings.lockWords) {
      ensureChannel()
        .then(() => showLockWord(props))
        .catch(() => {});
    } else {
      LockWord.cancelAll().catch(() => {});
    }
  }, 1200);
}

/** Bật/tắt thông báo từ khó trên màn hình khoá. Trả về false nếu bị từ chối quyền thông báo. */
export async function setLockWords(enabled: boolean, state: State): Promise<boolean> {
  if (!enabled) {
    await LockWord.cancelAll().catch(() => {});
    lastKey = '';
    return true;
  }
  const perm = await getPermissionsAsync();
  const granted = perm.granted || (await requestPermissionsAsync()).granted;
  if (!granted) return false;
  await ensureChannel();
  await showLockWord(build(state));
  lastKey = '';
  return true;
}
