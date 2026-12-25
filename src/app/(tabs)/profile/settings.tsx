import { Stack } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Switch, View } from 'react-native';
import { Button, Card, Divider, Row, Screen, Segmented, SectionTitle, T } from '@/components/ui';
import { exportBackup, pickBackup } from '@/lib/backup';
import { SpeechCheck } from '@/components/SpeechCheck';
import { ThemePicker } from '@/components/ThemePicker';
import { WidgetSettings } from '@/components/WidgetSettings';
import { haptic, speak } from '@/lib/feedback';
import { setSpeechPrefs } from '@/lib/speech';
import { applyReminder } from '@/lib/reminders';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

const HOURS = [6, 7, 8, 12, 18, 19, 20, 21, 22];

function confirm(title: string, msg: string, ok: string, onOk: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${msg}`)) onOk();
    return;
  }
  Alert.alert(title, msg, [
    { text: 'Huỷ', style: 'cancel' },
    { text: ok, style: 'destructive', onPress: onOk },
  ]);
}

function notify(title: string, msg: string) {
  if (Platform.OS === 'web') window.alert(`${title}\n\n${msg}`);
  else Alert.alert(title, msg);
}

export default function Settings() {
  const c = useColors();
  const { state, setSettings, replaceAll, resetAll } = useStore();
  const s = state.settings;
  const [busy, setBusy] = useState(false);

  const setReminder = async (enabled: boolean, hour = s.reminder.hour, minute = s.reminder.minute) => {
    const ok = await applyReminder(enabled, hour, minute).catch(() => false);
    if (enabled && !ok) {
      notify('Chưa bật được nhắc học', Platform.OS === 'web' ? 'Thông báo chỉ có trên điện thoại.' : 'Hãy cho phép app gửi thông báo trong Cài đặt của máy.');
      setSettings({ reminder: { enabled: false, hour, minute } });
      return;
    }
    setSettings({ reminder: { enabled, hour, minute } });
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Cài đặt', headerLargeTitleEnabled: false }} />
      <Screen>
        <SectionTitle>Mục tiêu học</SectionTitle>
        <Card style={{ gap: space.md }}>
          <T kind="h2" style={{ fontSize: 15 }}>
            Điểm TOEIC mục tiêu
          </T>
          <Segmented value={s.targetScore} onChange={(v) => setSettings({ targetScore: v })} options={[450, 650, 800, 900].map((v) => ({ value: v, label: `${v}+` }))} />
          <T kind="h2" style={{ fontSize: 15 }}>
            Từ mới mỗi ngày
          </T>
          <Segmented value={s.newPerDay} onChange={(v) => setSettings({ newPerDay: v })} options={[5, 10, 15, 20, 30].map((v) => ({ value: v, label: String(v) }))} />
          <T kind="h2" style={{ fontSize: 15 }}>
            Mục tiêu XP mỗi ngày
          </T>
          <Segmented value={s.dailyGoal} onChange={(v) => setSettings({ dailyGoal: v })} options={[30, 50, 100, 150].map((v) => ({ value: v, label: String(v) }))} />
        </Card>

        <SectionTitle>Giao diện</SectionTitle>
        <ThemePicker />

        <SectionTitle>Nhắc học hằng ngày</SectionTitle>
        <Card style={{ gap: space.md }}>
          <Row
            icon="bell"
            title="Bật thông báo nhắc học"
            subtitle={s.reminder.enabled ? `Mỗi ngày lúc ${String(s.reminder.hour).padStart(2, '0')}:${String(s.reminder.minute).padStart(2, '0')}` : 'Đang tắt'}
            right={<Switch value={s.reminder.enabled} onValueChange={(v) => setReminder(v)} trackColor={{ true: c.primary, false: c.line }} />}
          />
          {s.reminder.enabled ? (
            <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {HOURS.map((h) => (
                  <Button
                    key={h}
                    small
                    title={`${h}h`}
                    variant={h === s.reminder.hour ? 'solid' : 'soft'}
                    onPress={() => setReminder(true, h, s.reminder.minute)}
                    style={{ minWidth: 56 }}
                  />
                ))}
              </View>
              <Segmented value={s.reminder.minute} onChange={(m) => setReminder(true, s.reminder.hour, m)} options={[0, 15, 30, 45].map((m) => ({ value: m, label: `:${String(m).padStart(2, '0')}` }))} />
            </>
          ) : null}
        </Card>

        <SectionTitle>Phát âm & phản hồi</SectionTitle>
        <Card style={{ gap: space.md }}>
          <T kind="h2" style={{ fontSize: 15 }}>
            Giọng đọc
          </T>
          <Segmented
            value={s.accent}
            onChange={(v) => {
              setSettings({ accent: v });
              // Áp dụng ngay cho câu nghe thử, không đợi effect đồng bộ cài đặt
              setSpeechPrefs({ accent: v, rate: s.speechRate });
              speak('Welcome to the conference');
            }}
            options={[
              { value: 'en-US', label: 'Anh – Mỹ' },
              { value: 'en-GB', label: 'Anh – Anh' },
            ]}
          />
          <T kind="h2" style={{ fontSize: 15 }}>
            Tốc độ đọc
          </T>
          <Segmented
            value={s.speechRate}
            onChange={(v) => {
              setSettings({ speechRate: v });
              speak('The shipment will arrive on Tuesday', v);
            }}
            options={[
              { value: 0.7, label: 'Chậm' },
              { value: 0.9, label: 'Vừa' },
              { value: 1.05, label: 'Nhanh' },
            ]}
          />
          <SpeechCheck accent={s.accent} />
          <Divider />
          <Row
            icon="sparkles"
            title="Rung phản hồi"
            subtitle="Rung nhẹ khi bấm và khi trả lời"
            right={
              <Switch
                value={s.haptics}
                onValueChange={(v) => {
                  setSettings({ haptics: v });
                  if (v) haptic.success();
                }}
                trackColor={{ true: c.primary, false: c.line }}
              />
            }
          />
        </Card>

        <WidgetSettings />

        <SectionTitle>Dữ liệu</SectionTitle>
        <Card style={{ paddingVertical: space.xs }}>
          <Row
            icon="upload"
            title="Sao lưu tiến độ"
            subtitle="Xuất file JSON để lưu vào Files, Drive…"
            onPress={async () => {
              setBusy(true);
              try {
                await exportBackup(state);
              } catch (e) {
                notify('Không sao lưu được', String((e as Error).message ?? e));
              } finally {
                setBusy(false);
              }
            }}
          />
          <Divider />
          <Row
            icon="download"
            title="Khôi phục từ file"
            subtitle="Ghi đè tiến độ hiện tại"
            onPress={async () => {
              try {
                const next = await pickBackup();
                if (!next) return;
                confirm('Khôi phục tiến độ?', 'Toàn bộ tiến độ hiện tại sẽ bị thay bằng dữ liệu trong file.', 'Khôi phục', () => {
                  replaceAll(next);
                  haptic.success();
                });
              } catch (e) {
                notify('File không hợp lệ', String((e as Error).message ?? e));
              }
            }}
          />
          <Divider />
          <Row
            icon="trash"
            iconColor={c.bad}
            title="Xoá toàn bộ tiến độ"
            subtitle="Trở về như lúc mới cài, không thể hoàn tác"
            onPress={() =>
              confirm(
                'Xoá toàn bộ tiến độ?',
                'App sẽ trở về như lúc mới cài: xoá mọi từ đã học, XP, streak, câu sai, lịch sử thi thử, sổ tay từ và cài đặt. Không thể hoàn tác.',
                'Xoá hết',
                () => {
                  applyReminder(false, s.reminder.hour, s.reminder.minute).catch(() => {});
                  resetAll();
                },
              )
            }
          />
        </Card>
        {busy ? <T kind="sub" center>Đang chuẩn bị file…</T> : null}

        <SectionTitle>Thông tin</SectionTitle>
        <Card style={{ gap: 6 }}>
          <T kind="sub">Từ vựng: toeic-600-words-dataset (nội dung của TFLAT) — chỉ dùng cá nhân.</T>
          <T kind="sub">Từ điển: english-vietnamese-dictionary (Skypedia, minhqnd, Wiktionary…), giấy phép CC BY-SA 4.0.</T>
          <T kind="sub">Câu hỏi ngữ pháp: soạn riêng cho app, cùng câu Part 5 từ sách ETS 2026, Bộ đề TOEIC 2026 và đề luyện Ms Hoa TOEIC — chỉ dùng cá nhân.</T>
          <T kind="sub">Bài đọc Part 6/7: trích từ cùng các đề trên — chỉ dùng cá nhân.</T>
          <T kind="sub">Giọng đọc từ vựng: sinh sẵn bằng mô hình Kokoro-82M (hexgrad), giấy phép Apache-2.0.</T>
        </Card>
      </Screen>
    </>
  );
}
