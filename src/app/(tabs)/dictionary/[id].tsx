import { Stack, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Loading, Screen, SpeakButton, T } from '@/components/ui';
import { WordPicture } from '@/components/WordPicture';
import { cleanDef, getEntry, POS_VI, TOEIC_BY_WORD, TOPIC_VI, type Entry, type Sense } from '@/lib/dictionary';
import { haptic } from '@/lib/feedback';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function EntryScreen() {
  const c = useColors();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, addCustomWord, removeCustomWord } = useStore();
  const [data, setData] = useState<{ entry: Entry | null; senses: Sense[] } | null>(null);

  useEffect(() => {
    getEntry(db, Number(id)).then(setData).catch(() => setData({ entry: null, senses: [] }));
  }, [db, id]);

  if (!data) return <Loading />;
  const { entry, senses } = data;
  if (!entry) {
    return (
      <Screen>
        <T center>Không tìm thấy mục từ.</T>
      </Screen>
    );
  }

  const toeic = TOEIC_BY_WORD.get(entry.word.toLowerCase());
  const customId = `custom:${entry.word.toLowerCase()}`;
  const saved = !!state.customWords[customId];
  const groups = new Map<string, Sense[]>();
  for (const s of senses) groups.set(s.pos ?? '', [...(groups.get(s.pos ?? '') ?? []), s]);

  const toggleSave = () => {
    if (saved) {
      removeCustomWord(customId);
      return;
    }
    haptic.success();
    const first = senses[0];
    addCustomWord({
      id: customId,
      word: entry.word,
      pos: first?.pos ?? '',
      ipa: entry.ipa ?? '',
      vi: senses
        .slice(0, 3)
        .map((s) => cleanDef(s.def).replace(/\.$/, ''))
        .join('; '),
      ex: first?.ex ?? undefined,
      topic: 'custom',
    });
  };

  return (
    <>
      <Stack.Screen options={{ title: entry.word, headerLargeTitleEnabled: false }} />
      <Screen>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ flex: 1 }}>
            <T kind="hero">{entry.word}</T>
            {entry.ipa ? <T kind="sub" style={{ fontSize: 16 }}>{entry.ipa}</T> : null}
          </View>
          <SpeakButton text={entry.word} size={24} />
        </View>

        {toeic ? (
          <Card tone="good" style={{ gap: 4 }}>
            <T kind="h2" color={c.good}>
              Từ vựng TOEIC · {TOPIC_VI[toeic.topic]}
            </T>
            <WordPicture word={toeic} size={120} />
            <T>{toeic.vi}</T>
            {toeic.ex ? <T kind="sub" style={{ fontStyle: 'italic' }}>{toeic.ex}</T> : null}
          </Card>
        ) : (
          <Button
            title={saved ? 'Đã lưu vào sổ tay' : 'Thêm vào sổ tay để ôn'}
            icon={saved ? 'bookmarkFill' : 'bookmark'}
            variant={saved ? 'soft' : 'solid'}
            color={saved ? c.good : undefined}
            onPress={toggleSave}
            disabled={!senses.length}
          />
        )}

        {[...groups.entries()].map(([pos, list]) => (
          <Card key={pos} style={{ gap: space.md }}>
            <T kind="caption" color={c.primary}>
              {(POS_VI[pos] ?? (pos || 'Khác')).toUpperCase()}
            </T>
            {list.map((s, i) => (
              <View key={i} style={{ gap: 4 }}>
                <T>
                  {i + 1}. {cleanDef(s.def)}
                </T>
                {s.ex ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                    <T kind="sub" style={{ flex: 1, fontStyle: 'italic' }}>
                      {s.ex}
                    </T>
                    <SpeakButton text={s.ex} size={14} />
                  </View>
                ) : null}
              </View>
            ))}
          </Card>
        ))}
        <T kind="sub" center style={{ fontSize: 11 }}>
          Nguồn: english-vietnamese-dictionary · CC BY-SA 4.0
        </T>
      </Screen>
    </>
  );
}
