import { usePreventRemove } from 'expo-router';
import { useRef, useState } from 'react';
import { ask } from './confirm';

/**
 * Hỏi lại trước khi rời màn hình: vuốt back, nút back của máy và nút đóng đều đi qua đây.
 * `active` = false thì cho thoát ngay.
 */
export function useLeaveGuard(active: boolean, title: string, msg: string) {
  const [leaving, setLeaving] = useState(false);
  const asking = useRef(false);
  usePreventRemove(active && !leaving, ({ repeat }) => {
    if (asking.current) return; // vuốt liên tiếp cũng chỉ hiện một hộp thoại
    asking.current = true;
    ask(
      title,
      msg,
      'Thoát',
      () => {
        setLeaving(true);
        repeat();
      },
      'Ở lại',
      () => {
        asking.current = false;
      },
    );
  });
}
