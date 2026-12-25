import { router, Stack } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { Glow } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Pill, Segmented, T } from '@/components/ui';
import { cleanDef, searchDict, TOEIC_BY_WORD, type Entry } from '@/lib/dictionary';
import { haptic } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';

export default function DictionarySearch() {
  const c = useColors();
  const db = useSQLiteContext();
  const [q, setQ] = useState('');
  const [mode, setMode] = useState<'en' | 'vi'>('en');
  const [hits, setHits] = useState<Entry[]>([]);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      searchDict(db, q, mode)
        .then((r) => !cancelled && setHits(r))
        .catch(() => !cancelled && setHits([]));
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q, mode, db]);

  return (
    <>
      <Stack.Screen options={{ title: 'Từ điển' }} />
      <FlatList
        data={hits}
        keyExtractor={(h) => String(h.id)}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        style={{ backgroundColor: c.bg }}
        contentContainerStyle={{ padding: space.lg, gap: space.sm }}
        ListHeaderComponent={
          <View style={{ gap: space.sm, marginBottom: space.sm }}>
            <Glow bleed={space.lg} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: c.card, borderRadius: radius.md, paddingHorizontal: space.md }}>
              <Icon name="search" size={18} color={c.sub} />
              <TextInput
                value={q}
                onChangeText={setQ}
                placeholder={mode === 'en' ? 'Nhập từ tiếng Anh…' : 'Nhập nghĩa tiếng Việt…'}
                placeholderTextColor={c.sub}
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="search"
                clearButtonMode="while-editing"
                style={{ flex: 1, paddingVertical: 12, fontSize: 16, color: c.text }}
              />
            </View>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: 'en', label: 'Anh → Việt' },
                { value: 'vi', label: 'Việt → Anh' },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: space.sm, marginTop: space.xxl }}>
            <Icon name="book" size={40} color={c.line} />
            <T kind="sub" center>
              {q.trim() ? 'Không tìm thấy từ phù hợp' : '106.000+ mục từ Anh – Việt\nTra hoàn toàn offline'}
            </T>
          </View>
        }
        renderItem={({ item }) => {
          const toeic = TOEIC_BY_WORD.has(item.word.toLowerCase());
          return (
            <Pressable
              onPress={() => {
                haptic.tap();
                router.push(`/dictionary/${item.id}`);
              }}
              style={({ pressed }) => [
                { backgroundColor: c.card, borderRadius: radius.md, padding: space.md, gap: 2 },
                pressed && { opacity: 0.7 },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <T kind="h2" style={{ flexShrink: 1 }}>
                  {item.word}
                </T>
                {item.ipa ? (
                  <T kind="sub" numberOfLines={1} style={{ flexShrink: 1 }}>
                    {item.ipa}
                  </T>
                ) : null}
                {toeic ? <Pill label="TOEIC" color={c.good} bg={c.goodSoft} /> : null}
              </View>
              {item.preview ? (
                <T kind="sub" numberOfLines={1}>
                  {cleanDef(item.preview)}
                </T>
              ) : null}
            </Pressable>
          );
        }}
      />
    </>
  );
}
