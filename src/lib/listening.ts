import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useEffect, useRef } from 'react';
import { listeningAudio, PART2, PART3, PART4, type ListeningQA, type ListeningTalk } from '@/data/listening';
import { stopSpeaking } from './speech';
import type { State } from './store';

export const PART2_PER_SESSION = 10;
export const RATES = [1, 1.25, 0.75] as const;

type Done = State['listening'];

export const talksOf = (part: 3 | 4) => (part === 3 ? PART3 : PART4);

/** Thứ tự ưu tiên: chưa làm → làm sai → làm lâu nhất. Cùng hạng thì giữ thứ tự trong dữ liệu (hoặc xáo với `mix`). */
function byNeed<X extends { id: string }>(items: X[], done: Done, mix = false): X[] {
  const rank = (x: X) => {
    const r = done[x.id];
    return !r ? 0 : r.correct < r.total ? 1 : 2;
  };
  return items
    .map((x, i) => ({ x, r: rank(x), at: done[x.id]?.at ?? 0, k: mix ? Math.random() : i }))
    .sort((a, b) => a.r - b.r || a.at - b.at || a.k - b.k)
    .map((e) => e.x);
}

/** Câu cho một lượt Part 2: theo một dạng câu hỏi, hoặc trộn mọi dạng. */
export function pickPart2(done: Done, group?: string): ListeningQA[] {
  const pool = group ? PART2.filter((x) => x.group === group) : PART2;
  return byNeed(pool, done, true).slice(0, PART2_PER_SESSION);
}

/** Bài Part 3/4 kế tiếp. */
export function nextTalk(part: 3 | 4, done: Done, exclude?: string): ListeningTalk | undefined {
  return byNeed(talksOf(part).filter((x) => x.id !== exclude), done)[0];
}

/** Trình phát một bài nghe: phát/dừng, lùi 5 giây, nghe lại một đoạn. Component dùng hook này phải có `key={id}`. */
export function useListeningPlayer(id: string, rate: number, autoPlay: boolean) {
  const { src, dur, starts } = listeningAudio(id);
  const player = useAudioPlayer(src, { updateInterval: 150 });
  const status = useAudioPlayerStatus(player);
  const stopAt = useRef<number | null>(null);
  const pending = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const time = Math.min(status.currentTime, dur);

  useEffect(() => {
    player.setPlaybackRate(rate, 'high');
  }, [player, rate]);

  useEffect(() => {
    stopSpeaking();
    if (!autoPlay) return;
    pending.current = setTimeout(() => player.play(), 700);
    return () => clearTimeout(pending.current);
  }, [player, autoPlay]);

  // Nghe lại một đoạn: tự dừng khi tới cuối đoạn
  useEffect(() => {
    if (stopAt.current === null || !status.playing || status.currentTime < stopAt.current) return;
    stopAt.current = null;
    player.pause();
  }, [player, status.currentTime, status.playing]);

  const playFrom = async (from: number, to: number | null) => {
    clearTimeout(pending.current);
    stopSpeaking();
    stopAt.current = null;
    await player.seekTo(from);
    stopAt.current = to;
    player.play();
  };

  return {
    playing: status.playing,
    time,
    dur,
    /** Đoạn đang đọc (−1 khi chưa phát) */
    segment: status.playing || time > 0 ? starts.findLastIndex((s) => s <= time + 0.05) : -1,
    /** Dừng, kể cả lượt tự phát đang chờ (trả lời quá nhanh) */
    pause: () => {
      clearTimeout(pending.current);
      player.pause();
    },
    toggle: () => {
      if (status.playing) return player.pause();
      stopAt.current = null;
      if (time >= dur - 0.3) return void playFrom(0, null);
      stopSpeaking();
      player.play();
    },
    back: () => {
      stopAt.current = null;
      player.seekTo(Math.max(0, time - 5));
    },
    /** Nghe lại riêng đoạn thứ i */
    playSegment: (i: number) => playFrom(starts[i], i + 1 < starts.length ? starts[i + 1] - 0.25 : null),
  };
}
export type ListeningPlayer = ReturnType<typeof useListeningPlayer>;
