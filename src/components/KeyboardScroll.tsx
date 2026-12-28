import { type ComponentRef, type ReactNode, useEffect, useRef } from 'react';
import { Keyboard, KeyboardAvoidingView, ScrollView, type ScrollViewProps, TextInput } from 'react-native';
import { space } from '@/theme';

/**
 * Bọc cả màn hình có ô gõ: chừa chỗ đúng bằng bàn phím.
 * Android chạy edge-to-edge nên cửa sổ không tự co lại nữa, phải đặt behavior trên cả hai nền tảng.
 */
export function KeyboardScreen({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
      {children}
    </KeyboardAvoidingView>
  );
}

/** ScrollView tự cuộn để ô đang gõ nằm trên bàn phím. Đặt bên trong KeyboardScreen. */
export function KeyboardScroll({ children, onScroll, ...props }: ScrollViewProps) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const sub = Keyboard.addListener('keyboardDidShow', () => {
      // Đợi KeyboardScreen co lại xong mới đo
      clearTimeout(timer);
      timer = setTimeout(() => {
        const input = TextInput.State.currentlyFocusedInput();
        const view = scroll.current?.getNativeScrollRef();
        if (!input || !view) return;
        view.measureInWindow((_x, top, _w, height) => {
          input.measureInWindow((_ix, inputTop, _iw, inputHeight) => {
            // Chừa thêm một dòng bên dưới cho lời nhận xét đúng/sai
            const hidden = inputTop + inputHeight + space.xl * 2 - (top + height);
            if (hidden > 0) scroll.current?.scrollTo({ y: offset.current + hidden, animated: true });
          });
        });
      }, 120);
    });
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  return (
    <ScrollView
      ref={scroll}
      keyboardShouldPersistTaps="handled"
      scrollEventThrottle={16}
      {...props}
      onScroll={(e) => {
        offset.current = e.nativeEvent.contentOffset.y;
        onScroll?.(e);
      }}
    >
      {children}
    </ScrollView>
  );
}
