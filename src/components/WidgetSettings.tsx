import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';
import { hardWords } from '@/lib/hardWords';
import { useStore } from '@/lib/store';
import { setLockWords, widgetsSupported } from '@/lib/widgetSync';
import { space, useColors } from '@/theme';
import { Card, Divider, Row, SectionTitle, T } from './ui';

/** Cài đặt widget từ khó + thông báo màn hình khoá. Chỉ hiện trên Android. */
export function WidgetSettings() {
  const c = useColors();
  const { state, setSettings } = useStore();
  const [busy, setBusy] = useState(false);
  if (!widgetsSupported) return null;

  const top = hardWords(state, 5);

  const toggle = async (v: boolean) => {
    setBusy(true);
    const ok = await setLockWords(v, state).catch(() => false);
    setBusy(false);
    if (v && !ok) {
      Alert.alert('Chưa bật được', 'Hãy cho phép app gửi thông báo trong Cài đặt của máy.');
      return;
    }
    setSettings({ lockWords: v });
  };

  return (
    <>
      <SectionTitle>Widget & màn hình khoá</SectionTitle>
      <Card style={{ gap: space.md }}>
        <Row
          icon="lock"
          title="Từ khó trên màn hình khoá"
          subtitle="Thông báo ghim: từ hay sai + phiên âm + nghĩa, có nút đổi từ"
          right={<Switch value={state.settings.lockWords} disabled={busy} onValueChange={toggle} trackColor={{ true: c.primary, false: c.line }} />}
        />
        <Divider />
        <T kind="sub">
          Widget màn hình chính: giữ tay vào chỗ trống trên màn hình chính → Tiện ích (Widgets) → tìm “TOEIC Mỗi Ngày” → kéo widget “Từ khó TOEIC” (nền trắng/tối) hoặc “Từ khó TOEIC (nền mờ)” (thấy hình nền phía sau) ra. Bấm ‹ › trên widget để đổi từ.
        </T>
        <View style={{ gap: 6 }}>
          <T kind="caption">{top.length ? 'ĐANG HIỆN TRÊN WIDGET' : 'CHƯA CÓ TỪ KHÓ'}</T>
          {top.length ? (
            top.map((w) => (
              <T key={w.w} kind="sub" numberOfLines={1}>
                <T kind="sub" color={c.text} style={{ fontWeight: '700' }}>
                  {w.w}
                </T>
                {w.ipa ? `  ${w.ipa}` : ''} — {w.vi}
              </T>
            ))
          ) : (
            <T kind="sub">Từ nào bạn trả lời sai, bấm “Quên” hay “Khó” sẽ được đưa lên đây.</T>
          )}
        </View>
      </Card>
    </>
  );
}
