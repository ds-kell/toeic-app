import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { Icon, type IconName } from '@/components/Icon';
import { PhraseTopics } from '@/components/PhraseTopics';
import { Card, Pill, Progress, Screen, SectionTitle, T } from '@/components/ui';
import { SENTENCE_COUNT, SENTENCE_SETS } from '@/data/sentences';
import { CUSTOM_TOPIC, PHRASE_TOPICS, TOPICS, WORDS, type Topic } from '@/data/vocab';
import { isMature } from '@/lib/srs';
import { dueIds, topicProgress, VOCAB_MODES, type VocabMode } from '@/lib/session';
import { sentenceProgress } from '@/lib/sentences';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

const MODE_ICON: Record<VocabMode, IconName> = { meaning: 'translate', reverse: 'cards', listen: 'headphones', letters: 'pencil', spell: 'keyboard' };

export default function VocabHome() {
  const c = useColors();
  const { state } = useStore();
  const [q, setQ] = useState('');
  const hasCustom = Object.keys(state.customWords).length > 0;
  const topics: Topic[] = (hasCustom ? [CUSTOM_TOPIC, ...TOPICS] : TOPICS).filter(
    (t) => !q || `${t.vi} ${t.en}`.toLowerCase().includes(q.trim().toLowerCase()),
  );
  const cards = Object.values(state.cards);
  const seenWords = WORDS.filter((w) => state.cards[w.id]).length;
  const sentencesSeen = SENTENCE_SETS.reduce((n, s) => n + sentenceProgress(state, s).seen, 0);
  const mature = cards.filter(isMature).length;
  const modeColor: Record<VocabMode, string> = { meaning: c.primary, reverse: c.purple, listen: c.good, letters: c.warn, spell: c.fire };

  return (
    <>
      <Stack.Screen options={{ title: 'Từ vựng' }} />
      <Screen>
        <Card style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <View>
              <T kind="sub">Từ vựng TOEIC</T>
              <T kind="title">
                {seenWords}
                <T kind="h2" color={c.sub}>
                  {' '}
                  / {WORDS.length} đã gặp
                </T>
              </T>
            </View>
            <Pill label={`${mature} đã thuộc`} color={c.good} bg={c.goodSoft} />
          </View>
          <Progress value={seenWords / WORDS.length} color={c.good} />
        </Card>

        <SectionTitle>Chế độ luyện</SectionTitle>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }} style={{ marginHorizontal: -space.lg }}>
          <View style={{ width: space.lg - space.md }} />
          {VOCAB_MODES.map((m) => (
            <Card key={m.id} onPress={() => router.push(`/learn/vocab?mode=${m.id}`)} style={{ width: 150, gap: 6 }}>
              <View style={{ width: 38, height: 38, borderRadius: radius.sm, backgroundColor: modeColor[m.id] + '22', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={MODE_ICON[m.id]} size={20} color={modeColor[m.id]} />
              </View>
              <T kind="h2" style={{ fontSize: 15 }}>
                {m.title}
              </T>
              <T kind="sub" numberOfLines={2}>
                {m.desc}
              </T>
            </Card>
          ))}
          <View style={{ width: space.lg - space.md }} />
        </ScrollView>

        <SectionTitle>Bộ câu</SectionTitle>
        <Card onPress={() => router.push('/vocab/sentences')} style={{ gap: space.sm }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <T kind="h2">Học từ theo câu</T>
              <T kind="sub">{`${SENTENCE_SETS.length} bộ · ${SENTENCE_COUNT} câu ghép từ các từ hay đi cùng nhau`}</T>
            </View>
            <T kind="sub">{`${sentencesSeen}/${SENTENCE_COUNT}`}</T>
            <Icon name="chevron" size={16} color={c.sub} />
          </View>
          <Progress value={sentencesSeen / SENTENCE_COUNT} height={5} />
        </Card>

        <SectionTitle>Cụm từ TOEIC</SectionTitle>
        <PhraseTopics topics={PHRASE_TOPICS} href={(id) => `/vocab/${id}`} />

        <SectionTitle>Chủ đề từ vựng</SectionTitle>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: c.card, borderRadius: radius.md, paddingHorizontal: space.md }}>
          <Icon name="search" size={16} color={c.sub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Tìm chủ đề…"
            placeholderTextColor={c.sub}
            style={{ flex: 1, paddingVertical: 11, fontSize: 15, color: c.text }}
          />
        </View>
        {topics.map((t) => {
          const p = topicProgress(state, t.id);
          const due = dueIds(state, t.id).length;
          const done = p.total > 0 && p.seen === p.total;
          return (
            <Card key={t.id} onPress={() => router.push(`/vocab/${t.id}`)} style={{ gap: space.sm, paddingVertical: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <View style={{ flex: 1 }}>
                  <T kind="h2">{t.vi}</T>
                  <T kind="sub">{t.en}</T>
                </View>
                {due ? <Pill label={`${due} cần ôn`} color={c.warn} bg={c.warnSoft} /> : null}
                {done ? <Icon name="check" size={20} color={c.good} /> : <T kind="sub">{`${p.seen}/${p.total}`}</T>}
              </View>
              <Progress value={p.total ? p.seen / p.total : 0} color={done ? c.good : c.primary} height={5} />
            </Card>
          );
        })}
        {!topics.length ? (
          <T kind="sub" center>
            Không có chủ đề phù hợp
          </T>
        ) : null}
      </Screen>
    </>
  );
}
