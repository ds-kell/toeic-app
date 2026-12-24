import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Button, Card, Divider, Pill, Screen, SectionTitle, SpeakButton, T } from '@/components/ui';
import { MemoryTip } from '@/components/MemoryTip';
import { WordPicture } from '@/components/WordPicture';
import { findTopic, isStructureTopic } from '@/data/vocab';
import { haptic } from '@/lib/feedback';
import { isMature } from '@/lib/srs';
import { allWords, dueIds, topicProgress } from '@/lib/session';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function TopicScreen() {
  const c = useColors();
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const { state, removeCustomWord } = useStore();
  const [open, setOpen] = useState<string | null>(null);
  const t = findTopic(topic);
  if (!t) return null;
  const unit = t.id.startsWith('phr-') ? 'cụm từ' : isStructureTopic(t.id) ? 'cấu trúc' : 'từ';
  const structure = isStructureTopic(t.id);

  const words = allWords(state, t.id);
  const p = topicProgress(state, t.id);
  const due = dueIds(state, t.id).length;
  const status = (id: string) => {
    const card = state.cards[id];
    if (!card) return { label: 'Mới', color: c.sub, bg: c.cardAlt };
    if (isMature(card)) return { label: 'Đã thuộc', color: c.good, bg: c.goodSoft };
    return { label: 'Đang học', color: c.primary, bg: c.primarySoft };
  };

  return (
    <>
      <Stack.Screen options={{ title: t.emoji ? `${t.emoji} ${t.vi}` : t.vi, headerLargeTitleEnabled: false }} />
      <Screen>
        <Card style={{ gap: space.md }}>
          <T kind="sub">
            {t.en} · {p.seen}/{p.total} {unit} đã gặp{due ? ` · ${due} thẻ cần ôn` : ''}
          </T>
          <Button
            title={due || p.seen < p.total ? 'Bài học' : 'Luyện lại chủ đề'}
            icon="school"
            onPress={() => router.push(`/learn/lesson?topic=${t.id}`)}
            disabled={words.length < 4}
          />
          <View style={{ flexDirection: 'row', gap: space.sm }}>
            <Button title="Flashcard" icon="cards" variant="soft" color={c.gold} style={{ flex: 1 }} small onPress={() => router.push(`/learn/flashcards?src=topic&topic=${t.id}`)} disabled={!words.length} />
            <Button title="Trắc nghiệm" icon="bolt" variant="soft" style={{ flex: 1 }} small onPress={() => router.push(`/learn/vocab?mode=mix&topic=${t.id}`)} disabled={words.length < 4} />
            {structure ? null : (
              <Button title="Nghe" icon="headphones" variant="soft" color={c.good} style={{ flex: 1 }} small onPress={() => router.push(`/learn/vocab?mode=listen&topic=${t.id}`)} disabled={words.length < 4} />
            )}
          </View>
        </Card>

        <SectionTitle>{`${words.length} ${unit}`}</SectionTitle>
        <Card style={{ paddingVertical: 0 }}>
          {words.length === 0 ? (
            <T kind="sub" style={{ paddingVertical: space.lg }} center>
              Chưa có từ nào. Tra từ điển và bấm “Thêm vào sổ tay”.
            </T>
          ) : null}
          {words.map((w, i) => {
            const st = status(w.id);
            const expanded = open === w.id;
            return (
              <View key={w.id}>
                {i > 0 ? <Divider /> : null}
                <Pressable
                  onPress={() => {
                    haptic.tap();
                    setOpen(expanded ? null : w.id);
                  }}
                  style={{ paddingVertical: space.md, gap: 6 }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                    <WordPicture word={w} size={expanded ? 96 : 48} />
                    <View style={{ flex: 1 }}>
                      <T kind="h2">
                        {w.word}
                        {w.pos !== 'phr' ? (
                          <T kind="sub" style={{ fontStyle: 'italic' }}>
                            {' '}
                            {w.pos}
                          </T>
                        ) : null}
                      </T>
                      <T kind="sub" numberOfLines={expanded ? undefined : 1}>
                        {w.vi}
                      </T>
                    </View>
                    <Pill label={st.label} color={st.color} bg={st.bg} />
                    <SpeakButton text={w.word} size={16} />
                  </View>
                  {expanded ? (
                    <View style={{ gap: 4 }}>
                      {w.ipa ? <T kind="sub">{w.ipa}</T> : null}
                      {w.ex ? <T style={{ fontStyle: 'italic' }}>{w.ex}</T> : null}
                      {w.exVi ? <T kind="sub">{w.exVi}</T> : null}
                      <MemoryTip word={w} compact />
                      {t.id === 'custom' ? (
                        <Button title="Xoá khỏi sổ tay" icon="trash" variant="ghost" color={c.bad} small onPress={() => removeCustomWord(w.id)} style={{ alignSelf: 'flex-start' }} />
                      ) : null}
                    </View>
                  ) : null}
                </Pressable>
              </View>
            );
          })}
        </Card>
      </Screen>
    </>
  );
}
