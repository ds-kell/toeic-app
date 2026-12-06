import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { dayKey } from './srs';
import { migrate, type State } from './store';

/** Xuất tiến độ ra file JSON rồi mở bảng chia sẻ (lưu vào Files/Drive/Zalo…). */
export async function exportBackup(state: State) {
  const name = `toeic-backup-${dayKey()}.json`;
  const json = JSON.stringify({ app: 'toeic-moi-ngay', exportedAt: Date.now(), state });
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    a.download = name;
    a.click();
    return;
  }
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  file.write(json);
  if (!(await Sharing.isAvailableAsync())) throw new Error('Thiết bị không hỗ trợ chia sẻ file');
  await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Lưu bản sao lưu' });
}

/** Chọn file sao lưu. Trả về null nếu người dùng huỷ. Ném lỗi nếu file không hợp lệ. */
export async function pickBackup(): Promise<State | null> {
  const res = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
  if (res.canceled || !res.assets?.[0]) return null;
  const asset = res.assets[0];
  const text = Platform.OS === 'web' && asset.file ? await asset.file.text() : await new File(asset.uri).text();
  const data = JSON.parse(text);
  if (data?.app !== 'toeic-moi-ngay' || typeof data.state !== 'object') throw new Error('Không phải file sao lưu của app');
  return migrate(data.state);
}
