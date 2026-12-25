import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import { LETTERS } from '@/data/grammar';
import { listeningAudio } from '@/data/listening';
import { pictureOf, type MockGroup } from '@/data/mock';
import { haptic } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';
import { Button, Card, T } from './ui';
import { TappableText } from './WordLookup';

/**
 * Phát một đoạn nghe của đề, đúng một lần, bắt đầu từ giây `from`. Không có nút tua.
 * Tạm dừng = gỡ component; làm tiếp = gắn lại với `from` mới. Phải có `key` theo đoạn.
 */
export function ClipPlayer({ id, from, onTick, onEnd }: { id: string; from: number; onTick: (at: number) => void; onEnd: () => void }) {
  const { src, dur } = listeningAudio(id);
  const [start] = useState(from);
  const player = useAudioPlayer(src, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const begun = useRef(false);
  const ended = useRef(false);
  const [late, setLate] = useState(false);
  const { isLoaded, playing, currentTime, didJustFinish } = status;

  useEffect(() => {
    if (!isLoaded || begun.current) return;
    begun.current = true;
    (start > 0 ? player.seekTo(start) : Promise.resolve()).then(() => player.play()).catch(() => {});
  }, [player, isLoaded, start]);

  const report = useEffectEvent((t: number, finished: boolean) => {
    if (!begun.current || ended.current) return;
    if (finished || t >= dur - 0.15) {
      ended.current = true;
      onEnd();
    } else if (t > start) onTick(t);
  });
  useEffect(() => report(currentTime, didJustFinish), [currentTime, didJustFinish]);

  // Cuộc gọi tới, trình duyệt chặn tự phát, lỗi tải… → không để người thi ngồi chờ trong im lặng
  useEffect(() => {
    if (playing) return;
    const t = setTimeout(() => setLate(true), 3000);
    return () => clearTimeout(t);
  }, [playing]);

  if (!late || playing) return null;
  return (
    <Card tone="warn" style={{ gap: space.sm, marginHorizontal: space.lg, marginBottom: space.sm }}>
      <T>Âm thanh đang dừng. Đồng hồ phần nghe cũng đang dừng.</T>
      <Button small title="Phát tiếp" icon="play" onPress={() => player.play()} />
    </Card>
  );
}

export function ExamPicture({ group }: { group: MockGroup }) {
  const source = pictureOf(group);
  if (!source) return null;
  return (
    // Khung giữ tỉ lệ: trên web, Image tự lấy chiều cao gốc của file nên không đặt aspectRatio thẳng vào nó
    <View style={{ width: '100%', maxWidth: 560, aspectRatio: 4 / 3, borderRadius: radius.lg, overflow: 'hidden', alignSelf: 'center' }}>
      <Image source={source} accessibilityLabel={`Tranh câu ${group.questions[0].num}`} style={{ width: '100%', height: '100%' }} />
    </View>
  );
}

/** Part 1–2: chỉ có chữ cái, vì câu nói không hiện trên màn hình. */
export function LetterRow({ count, picked, onPick }: { count: number; picked?: number; onPick: (k: number) => void }) {
  const c = useColors();
  return (
    <View style={{ flexDirection: 'row', gap: space.md }}>
      {Array.from({ length: count }, (_, k) => {
        const on = picked === k;
        return (
          <Pressable
            key={k}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`Chọn ${LETTERS[k]}`}
            onPress={() => {
              haptic.tap();
              onPick(k);
            }}
            style={({ pressed }) => [
              {
                flex: 1,
                height: 68,
                borderRadius: radius.md,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: on ? c.primary : c.card,
                borderWidth: 1.5,
                borderBottomWidth: 3.5,
                borderColor: on ? c.primary : c.line,
              },
              pressed && { transform: [{ translateY: 2 }] },
            ]}
          >
            <T kind="title" color={on ? c.onPrimary : c.text}>
              {LETTERS[k]}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Bài đọc Part 6–7. Khi thi: chỗ trống hiện chữ đã chọn. Khi xem lại (`review`): hiện đáp án đúng, chạm từ để tra. */
export function ExamDocs({ group, answers, current, review, onWord }: { group: MockGroup; answers: Record<number, number>; current?: number; review?: boolean; onWord?: (w: string) => void }) {
  const c = useColors();
  const blank = (n: number, i: number) => {
    const q = group.part === 6 ? group.questions.find((x) => x.num === n) : undefined;
    // Vị trí chèn câu của Part 7
    if (!q) return <T key={i} style={{ fontSize: 16, fontWeight: '800' }} color={c.fire}>{` [${n}] `}</T>;
    const picked = answers[n];
    const on = n === current;
    const text = review ? ` ${q.options[q.answer]} ` : picked !== undefined ? ` (${n}) ${q.options[picked]} ` : ` (${n}) _______ `;
    const color = review ? (picked === q.answer ? c.good : c.bad) : on || picked !== undefined ? c.primary : c.sub;
    return (
      <T key={i} color={color} style={{ fontSize: 16, fontWeight: '800', backgroundColor: on ? c.primarySoft : undefined }}>
        {text}
      </T>
    );
  };
  return (group.docs ?? []).map((doc, d) => (
    <Card key={d} style={{ gap: space.sm }}>
      {doc.map((p, k) => (
        <T key={k} style={{ fontSize: 16, lineHeight: 25 }}>
          {p.split(/\[(\d+)\]/).map((x, i) => (i % 2 ? blank(Number(x), i) : onWord ? <TappableText key={i} text={x} onWord={onWord} /> : x))}
        </T>
      ))}
    </Card>
  ));
}
