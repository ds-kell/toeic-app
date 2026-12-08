// iOS / web: chưa có widget (bản Android ở widgetSync.android.ts).
import { type State } from './store';

export const widgetsSupported = false;

export function syncWidgets(_state: State) {}

export async function setLockWords(_enabled: boolean, _state: State): Promise<boolean> {
  return false;
}
