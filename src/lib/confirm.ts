import { Alert, Platform } from 'react-native';

/** Hỏi lại trước khi làm việc không quay lui được. */
export function ask(title: string, msg: string, ok: string, onOk: () => void, cancel = 'Ở lại', onCancel?: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${msg}`)) onOk();
    else onCancel?.();
    return;
  }
  Alert.alert(title, msg, [
    { text: cancel, style: 'cancel', onPress: onCancel },
    { text: ok, onPress: onOk },
  ]);
}
