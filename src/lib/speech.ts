// Phát âm tiếng Anh bằng giọng đọc (TTS) của máy, chạy offline.
//
// Hai lỗi nền tảng đã xử lý ở đây:
// - Android: expo-speech dựng Locale bằng Locale.Builder().setLanguage(language). Hàm đó chỉ nhận mã
//   ngắn như "en"; "en-US" bị coi là sai → lặng lẽ rơi về ngôn ngữ của máy (thường là tiếng Việt),
//   nên đọc sai giọng hoặc câm hẳn. → truyền "en". Không chọn `voice` cụ thể (xem getSpeechStatus).
// - iOS: không cấu hình audio session thì gạt nút im lặng là giọng đọc mất tiếng.
//   → expo-audio đặt playsInSilentMode (session dùng chung cả app nên áp cho expo-speech luôn).
//
// Ưu tiên phát file âm thanh làm sẵn (scripts/gen-audio.mjs, giọng Kokoro) cho từ vựng + câu ví dụ:
// không phụ thuộc giọng đọc của máy, không cần cài đặt gì. Chỉ những chữ không có file sẵn
// (từ tra trong từ điển, sổ tay…) mới dùng TTS của máy.
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Alert, Linking, Platform } from 'react-native';
import { AUDIO } from '@/data/audio-index';
import { audioKey, spokenText } from './audio-key';

export type Accent = 'en-US' | 'en-GB';
export type SpeechStatus =
  | { kind: 'ok'; voice: Speech.Voice | null; exactAccent: boolean }
  | { kind: 'no-english' } // có TTS nhưng không có giọng tiếng Anh
  | { kind: 'unavailable' }; // máy không có công cụ đọc (TTS) hoặc khởi tạo lỗi

let accent: Accent = 'en-US';
let rate = 0.9;
let voices: Speech.Voice[] | null = null;
let loading: Promise<Speech.Voice[]> | null = null;
let warned = false;

const norm = (lang: string) => lang.replace('_', '-').toLowerCase();

/** Gọi một lần khi mở app. */
export function initSpeech() {
  if (Platform.OS === 'ios') {
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  }
  loadVoices();
}

export function setSpeechPrefs(p: { accent: Accent; rate: number }) {
  accent = p.accent;
  rate = p.rate;
}

function loadVoices(force = false): Promise<Speech.Voice[]> {
  if (voices && voices.length && !force) return Promise.resolve(voices);
  if (loading && !force) return loading;
  loading = (async () => {
    // Web: danh sách giọng nạp trễ, thử lại vài lần
    for (let i = 0; i < 4; i++) {
      const list = await Speech.getAvailableVoicesAsync().catch(() => [] as Speech.Voice[]);
      if (list.length || Platform.OS !== 'web') return list;
      await new Promise((r) => setTimeout(r, 250));
    }
    return [];
  })().then((list) => {
    voices = list;
    loading = null;
    return list;
  });
  return loading;
}

function score(v: Speech.Voice) {
  let s = 0;
  if (v.quality === Speech.VoiceQuality.Enhanced) s += 2;
  const id = v.identifier.toLowerCase();
  if (id.includes('local')) s += 3; // Android: giọng trong máy, không cần mạng
  if (id.includes('network')) s -= 3;
  return s;
}

/** Chọn giọng tiếng Anh tốt nhất, ưu tiên đúng accent. */
export function pickVoice(list: Speech.Voice[], want: Accent): { voice: Speech.Voice; exact: boolean } | null {
  const en = list.filter((v) => norm(v.language).startsWith('en'));
  if (!en.length) return null;
  const exact = en.filter((v) => norm(v.language) === want.toLowerCase());
  const pool = exact.length ? exact : en;
  const best = [...pool].sort((a, b) => score(b) - score(a))[0];
  return { voice: best, exact: exact.length > 0 };
}

export async function getSpeechStatus(force = false): Promise<SpeechStatus> {
  const list = await loadVoices(force);
  if (!list.length) return Platform.OS === 'web' ? { kind: 'ok', voice: null, exactAccent: false } : { kind: 'unavailable' };
  const picked = pickVoice(list, accent);
  if (!picked) return { kind: 'no-english' };
  // Android: danh sách giọng gồm cả giọng CHƯA TẢI về máy (Google TTS liệt kê hết). Ép một giọng
  // chưa tải → đọc câm, không báo lỗi. Nên chỉ đặt ngôn ngữ "en" và để công cụ đọc tự chọn giọng đã cài.
  if (Platform.OS === 'android') return { kind: 'ok', voice: null, exactAccent: false };
  return { kind: 'ok', voice: picked.voice, exactAccent: picked.exact };
}

export function openTtsSettings() {
  if (Platform.OS === 'android') {
    Linking.sendIntent('com.android.settings.TTS_SETTINGS').catch(() => Linking.openSettings());
  } else {
    Linking.openSettings();
  }
}

export function explainStatus(s: SpeechStatus): string {
  if (s.kind === 'unavailable') {
    return Platform.OS === 'android'
      ? 'Máy chưa có công cụ đọc văn bản. Cài “Speech Services by Google” từ CH Play, rồi chọn nó làm công cụ mặc định trong Cài đặt → Chuyển văn bản thành giọng nói.'
      : 'Không khởi động được giọng đọc của máy.';
  }
  if (s.kind === 'no-english') {
    return Platform.OS === 'android'
      ? 'Máy chưa có giọng đọc tiếng Anh. Vào Cài đặt → Chuyển văn bản thành giọng nói → Công cụ ưa thích (Google) → Cài đặt dữ liệu giọng nói → tải “English (United States)”.'
      : 'Máy chưa có giọng tiếng Anh. Vào Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → English để tải giọng.';
  }
  return '';
}

function warnOnce(s: SpeechStatus) {
  if (warned || s.kind === 'ok') return;
  warned = true;
  const msg = explainStatus(s);
  if (Platform.OS === 'web') {
    window.alert(msg);
    return;
  }
  Alert.alert('Không phát âm được', msg, [
    { text: 'Để sau', style: 'cancel' },
    { text: 'Mở cài đặt giọng đọc', onPress: openTtsSettings },
  ]);
}

// ---------- File âm thanh làm sẵn ----------

let player: AudioPlayer | null = null;

// Theo dõi giọng đang đọc để chèn khoảng lặng giữa hai câu hỏi (speakNext)
let turn = 0; // tăng mỗi lần có yêu cầu đọc hoặc dừng → yêu cầu cũ còn đang chờ thì tự bỏ
let speaking = false;
let lastEndedAt = 0;

function voiceEnded() {
  if (!speaking) return;
  speaking = false;
  lastEndedAt = Date.now();
}

/** File âm thanh làm sẵn cho văn bản này (ưu tiên đúng accent, thiếu thì lấy accent kia). */
export function findClip(text: string, want: Accent = accent): number | undefined {
  const k = audioKey(text);
  const [a, b] = want === 'en-GB' ? ['gb', 'us'] : ['us', 'gb'];
  return AUDIO[`${a}:${k}`] ?? AUDIO[`${b}:${k}`];
}

export const hasClip = (text: string) => findClip(text) !== undefined;

function playClip(clip: number, r: number): boolean {
  try {
    if (!player) {
      player = createAudioPlayer(null);
      player.addListener('playbackStatusUpdate', (s) => {
        if (s.didJustFinish) voiceEnded();
      });
    }
    player.pause();
    player.replace(clip);
    // File đọc ở tốc độ tự nhiên; tốc độ "Vừa" (0.9) = 1×
    player.setPlaybackRate(Math.min(2, Math.max(0.5, r / 0.9)), 'high');
    player.play();
    speaking = true;
    return true;
  } catch {
    return false;
  }
}

/** Đọc một từ/câu tiếng Anh. Gọi kiểu fire-and-forget từ nút bấm. */
export async function speak(text: string, rateOverride?: number) {
  const t = spokenText(text);
  if (!t) return;
  const r = rateOverride ?? rate;
  const mine = ++turn;

  const clip = findClip(t);
  if (clip !== undefined) {
    if (await Speech.isSpeakingAsync().catch(() => false)) Speech.stop().catch(() => {});
    if (mine !== turn) return;
    if (playClip(clip, r)) return;
  }
  player?.pause();

  const status = await getSpeechStatus();
  if (status.kind !== 'ok') {
    warnOnce(status);
    return;
  }
  // Chỉ dừng khi đang đọc dở: gọi stop() rồi speak() liền nhau có thể nuốt mất câu mới (iOS)
  if (await Speech.isSpeakingAsync().catch(() => false)) await Speech.stop().catch(() => {});
  if (mine !== turn) return;
  const done = () => {
    if (mine === turn) voiceEnded();
  };
  speaking = true;
  Speech.speak(t, {
    language: Platform.OS === 'android' ? 'en' : accent,
    voice: status.voice?.identifier,
    rate: r,
    onDone: done,
    onStopped: done,
    onError: () => {
      done();
      // Giọng có thể bị gỡ sau khi đã nạp → nạp lại danh sách cho lần sau và báo người dùng
      voices = null;
      getSpeechStatus(true).then(warnOnce);
    },
  });
}

const NEXT_DELAY = 300; // ms: chờ màn hình mới hiện ra rồi mới đọc
const VOICE_GAP = 1000; // ms: khoảng lặng tối thiểu sau giọng của câu trước

/** Tắt giọng đang đọc (từ, câu); trình phát bài nghe là trình phát riêng, không bị ảnh hưởng. */
export function stopSpeaking() {
  turn++;
  player?.pause();
  Speech.isSpeakingAsync()
    .then((on) => (on ? Speech.stop() : undefined))
    .catch(() => {});
  voiceEnded();
}

/**
 * Tự đọc khi sang câu hỏi / thẻ mới: tắt giọng của câu trước nếu còn đang đọc, chờ một khoảng lặng rồi mới đọc,
 * để hai giọng không dính vào nhau. Trả về hàm huỷ, dùng thẳng làm cleanup của useEffect.
 */
export function speakNext(text: string): () => void {
  stopSpeaking();
  const wait = Math.max(NEXT_DELAY, lastEndedAt + VOICE_GAP - Date.now());
  const t = setTimeout(() => speak(text), wait);
  return () => clearTimeout(t);
}

/** Cho phép hiện lại cảnh báo (vd sau khi người dùng bấm "Kiểm tra lại" trong Cài đặt). */
export function resetSpeechWarning() {
  warned = false;
}
