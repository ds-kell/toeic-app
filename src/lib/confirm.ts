import { Alert, Platform } from 'react-native';

/** Hỏi lại trước khi làm việc không quay lui được. */
export function ask(title: string, msg: string, ok: string, onOk: () => void, cancel = 'Ở lại') {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${msg}`)) onOk();
    return;
  }
  Alert.alert(title, msg, [
    { text: cancel, style: 'cancel' },
    { text: ok, onPress: onOk },
  ]);
}
