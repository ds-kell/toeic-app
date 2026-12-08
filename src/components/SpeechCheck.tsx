import { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { explainStatus, getSpeechStatus, openTtsSettings, resetSpeechWarning, speak, type Accent, type SpeechStatus } from '@/lib/speech';
import { space, useColors } from '@/theme';
import { Icon } from './Icon';
import { Button, Card, T } from './ui';

/** Hiện tình trạng giọng đọc của máy + nút nghe thử / mở cài đặt. */
export function SpeechCheck({ accent }: { accent: Accent }) {
  const c = useColors();
  // Kết quả gắn với accent + lượt kiểm tra; khác lượt hiện tại = đang kiểm tra
  const [run, setRun] = useState(0);
  const [result, setResult] = useState<{ key: string; status: SpeechStatus } | null>(null);
  const key = `${accent}#${run}`;

  useEffect(() => {
    let alive = true;
    getSpeechStatus(run > 0).then((status) => alive && setResult({ key, status }));
    return () => {
      alive = false;
    };
  }, [key, run]);

  const status = result?.key === key ? result.status : null;
  const ok = status?.kind === 'ok';
  const recheck = () => setRun((r) => r + 1);
  const label = !status
    ? 'Đang kiểm tra giọng đọc…'
    : status.kind === 'ok'
      ? status.voice
        ? `Đang dùng: ${status.voice.name} (${status.voice.language})${status.exactAccent ? '' : ' · máy chưa có giọng đúng accent đã chọn'}`
        : Platform.OS === 'web'
          ? 'Dùng giọng mặc định của trình duyệt'
          : 'Dùng giọng tiếng Anh mặc định của công cụ đọc trong máy'
      : explainStatus(status);

  return (
    <Card tone={!status || ok ? undefined : 'warn'} style={{ gap: space.sm, padding: space.md }}>
      <T kind="sub">
        Từ vựng và câu ví dụ dùng giọng đọc làm sẵn trong app, không cần cài gì. Giọng đọc của máy chỉ dùng cho từ tra trong từ điển và sổ tay:
      </T>
      <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'flex-start' }}>
        <Icon name={ok ? 'check' : status ? 'info' : 'speaker'} size={18} color={ok ? c.good : status ? c.warn : c.sub} style={{ marginTop: 1 }} />
        <T kind="sub" style={{ flex: 1 }}>
          {label}
        </T>
      </View>
      <View style={{ flexDirection: 'row', gap: space.sm }}>
        <Button
          small
          title="Nghe thử"
          icon="speaker"
          variant="soft"
          style={{ flex: 1 }}
          onPress={() => {
            resetSpeechWarning();
            speak('Hello! Your pronunciation voice is working.');
          }}
        />
        {ok || !status || Platform.OS === 'web' ? (
          <Button small title="Kiểm tra lại" icon="refresh" variant="soft" style={{ flex: 1 }} onPress={recheck} />
        ) : (
          <Button small title="Mở cài đặt" icon="gear" variant="soft" color={c.warn} style={{ flex: 1 }} onPress={openTtsSettings} />
        )}
      </View>
      {status && !ok && Platform.OS !== 'web' ? (
        <Button small title="Kiểm tra lại sau khi cài" icon="refresh" variant="ghost" color={c.sub} onPress={recheck} />
      ) : null}
    </Card>
  );
}
