// Hàng ô chữ có thể kéo thả để đổi vị trí (bài ráp câu). Chạm nhẹ = gỡ ô ra; giữ và kéo = đổi chỗ.
// Dùng PanResponder + Animated có sẵn của React Native → chạy cả Android, iOS và web, không cần thư viện.
// Khi kéo: ô đi theo ngón tay, một vạch màu chỉ chỗ sẽ thả; thả tay mới đổi thứ tự (không xếp lại liên tục
// để vị trí các ô không nhảy dưới ngón tay).
import { useEffect, useState } from 'react';
import { Animated, PanResponder, View, type LayoutRectangle } from 'react-native';
import { haptic } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';
import { T } from './ui';

const DRAG_START = 6; // px: dịch quá ngưỡng này mới tính là kéo, dưới ngưỡng là chạm

type Rects = Record<number, LayoutRectangle>;

/**
 * Hộp giữ giá trị thay đổi mà không vẽ lại (toạ độ ô, handler mới nhất). Dùng thay useRef vì React Compiler
 * không cho truyền ref vào callback của component con; giá trị chỉ được đọc trong sự kiện chạm/kéo.
 */
class Box<V> {
  constructor(private v: V) {}
  get() {
    return this.v;
  }
  set(v: V) {
    this.v = v;
  }
}

/** Vị trí chèn (0…n, tính cả ô đang kéo) gần điểm (x, y) nhất. */
type Bar = { x: number; y: number; h: number };

/** Vạch chỉ chỗ thả: mép trái ô đứng sau, hoặc mép phải ô đứng trước nếu thả cuối hàng / cuối dãy. */
function barFor(rects: Rects, index: number, insert: number): Bar | null {
  if (insert === index || insert === index + 1) return null; // thả lại đúng chỗ cũ
  const after = rects[insert];
  const before = rects[insert - 1];
  const half = space.sm / 2 + 1.5;
  if (after && (!before || Math.abs(before.y - after.y) < 4)) return { x: after.x - half, y: after.y, h: after.height };
  if (before) return { x: before.x + before.width + space.sm / 2 - 1.5, y: before.y, h: before.height };
  return null;
}

function insertionAt(rects: Rects, n: number, x: number, y: number): number {
  let best = -1;
  let bestScore = Infinity;
  for (let i = 0; i < n; i++) {
    const r = rects[i];
    if (!r) continue;
    // Ưu tiên ô cùng hàng: lệch dọc phạt nặng hơn lệch ngang
    const dy = Math.max(0, Math.abs(y - (r.y + r.height / 2)) - r.height / 2);
    const dx = Math.max(0, Math.abs(x - (r.x + r.width / 2)) - r.width / 2);
    const score = dy * 4 + dx;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best < 0) return n;
  const r = rects[best];
  return x < r.x + r.width / 2 ? best : best + 1;
}

export function ReorderTiles({
  labels,
  onRemove,
  onReorder,
  onDragChange,
  disabled,
  borderColor,
}: {
  labels: string[];
  /** Chạm vào ô thứ `index` (không kéo) */
  onRemove: (index: number) => void;
  /** Đưa ô `from` tới vị trí `to` (chỉ số sau khi đã rút ô ra) */
  onReorder: (from: number, to: number) => void;
  /** Báo đang kéo để màn hình cha tạm khoá cuộn */
  onDragChange?: (dragging: boolean) => void;
  disabled?: boolean;
  borderColor: string;
}) {
  const c = useColors();
  const [rects] = useState(() => new Box<Rects>({}));
  // bar: vị trí vạch chỉ chỗ thả, tính sẵn trong sự kiện kéo (không đọc toạ độ lúc render)
  const [drag, setDrag] = useState<{ index: number; insert: number; bar: Bar | null } | null>(null);

  const n = labels.length;
  const end = (from: number, insert: number | null) => {
    setDrag(null);
    onDragChange?.(false);
    if (insert === null) return;
    const to = insert > from ? insert - 1 : insert;
    if (to !== from) {
      haptic.tap();
      onReorder(from, to);
    }
  };

  const bar = drag?.bar ?? null;

  return (
    <View
      style={{
        minHeight: 64,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: space.sm,
        padding: space.sm,
        borderBottomWidth: 2,
        borderColor,
      }}
    >
      {labels.map((label, i) => (
        <DragTile
          // Key theo vị trí + nhãn: sau khi đổi chỗ ô được dựng lại ở vị trí mới, hết lệch toạ độ
          key={`${i}-${label}`}
          label={label}
          disabled={disabled}
          dragging={drag?.index === i}
          onLayout={(r) => {
            rects.set({ ...rects.get(), [i]: r });
          }}
          onTap={() => onRemove(i)}
          onDragStart={() => {
            haptic.tap();
            onDragChange?.(true);
            setDrag({ index: i, insert: i, bar: null });
          }}
          onDragMove={(dx, dy) => {
            const all = rects.get();
            const r = all[i];
            if (!r) return;
            const insert = insertionAt(all, n, r.x + r.width / 2 + dx, r.y + r.height / 2 + dy);
            setDrag((d) => (d && d.insert === insert ? d : { index: i, insert, bar: barFor(all, i, insert) }));
          }}
          onDragEnd={(dx, dy, cancelled) => {
            const all = rects.get();
            const r = all[i];
            end(i, cancelled || !r ? null : insertionAt(all, n, r.x + r.width / 2 + dx, r.y + r.height / 2 + dy));
          }}
        />
      ))}
      {bar ? (
        <View
          pointerEvents="none"
          style={{ position: 'absolute', left: bar.x, top: bar.y, width: 3, height: bar.h, borderRadius: 2, backgroundColor: c.primary }}
        />
      ) : null}
    </View>
  );
}

function DragTile({
  label,
  disabled,
  dragging,
  onLayout,
  onTap,
  onDragStart,
  onDragMove,
  onDragEnd,
}: {
  label: string;
  disabled?: boolean;
  dragging: boolean;
  onLayout: (r: LayoutRectangle) => void;
  onTap: () => void;
  onDragStart: () => void;
  onDragMove: (dx: number, dy: number) => void;
  onDragEnd: (dx: number, dy: number, cancelled: boolean) => void;
}) {
  const c = useColors();
  const [pan] = useState(() => new Animated.ValueXY());
  const [pressed, setPressed] = useState(false);
  // Handler mới nhất cho PanResponder (tạo một lần) — cập nhật sau mỗi lần render
  const [latest] = useState(() => new Box({ disabled, onTap, onDragStart, onDragMove, onDragEnd }));
  useEffect(() => {
    latest.set({ disabled, onTap, onDragStart, onDragMove, onDragEnd });
  });

  const [responder] = useState(() => {
    let moved = false;
    const finish = (dx: number, dy: number, cancelled: boolean) => {
      setPressed(false);
      pan.setValue({ x: 0, y: 0 });
      if (moved) latest.get().onDragEnd(dx, dy, cancelled);
      else if (!cancelled) latest.get().onTap();
      moved = false;
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => !latest.get().disabled,
      onMoveShouldSetPanResponder: () => !latest.get().disabled,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderGrant: () => {
        moved = false;
        setPressed(true);
      },
      onPanResponderMove: (_, g) => {
        if (!moved && Math.hypot(g.dx, g.dy) < DRAG_START) return;
        if (!moved) {
          moved = true;
          latest.get().onDragStart();
        }
        pan.setValue({ x: g.dx, y: g.dy });
        latest.get().onDragMove(g.dx, g.dy);
      },
      onPanResponderRelease: (_, g) => finish(g.dx, g.dy, false),
      onPanResponderTerminate: (_, g) => finish(g.dx, g.dy, true),
    });
  });

  return (
    <Animated.View
      {...responder.panHandlers}
      onLayout={(e) => onLayout(e.nativeEvent.layout)}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint="Chạm để gỡ ra, giữ và kéo để đổi vị trí"
      style={{
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderBottomWidth: pressed && !dragging ? 1.5 : 3.5,
        borderColor: dragging ? c.primary : c.line,
        backgroundColor: c.card,
        zIndex: dragging ? 10 : 0,
        elevation: dragging ? 6 : 0,
        opacity: dragging ? 0.92 : 1,
        transform: [{ translateX: pan.x }, { translateY: pan.y }, { scale: dragging ? 1.06 : 1 }],
        // Web: không bôi đen chữ khi kéo bằng chuột
        userSelect: 'none',
      }}
    >
      <T style={{ fontSize: 17, fontWeight: '600' }}>{label}</T>
    </Animated.View>
  );
}
