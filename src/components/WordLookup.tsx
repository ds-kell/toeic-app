import { SQLiteProvider, useSQLiteContext } from 'expo-sqlite';
import { Fragment, useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { cleanDef, DICT_DB_NAME, lookupInSentence, POS_VI, TOEIC_BY_WORD, TOPIC_VI, baseForms, type Lookup } from '@/lib/dictionary';
import { haptic } from '@/lib/feedback';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';
import { Button, Card, SpeakButton, T } from './ui';
import { WordPicture } from './WordPicture';

/** Chuỗi chữ, mỗi từ chạm được. Đặt bên trong một <T> để thừa hưởng cỡ chữ. */
export function TappableText({ text, onWord }: { text: string; onWord: (w: string) => void }) {
  const c = useColors();
  return (
    <>
      {text.split(/(\s+)/).map((tok, i) => {
        const m = /^([^A-Za-z]*)([A-Za-z][A-Za-z’'-]*[A-Za-z]|[A-Za-z])([^A-Za-z]*)$/.exec(tok);
        if (!m) return <Fragment key={i}>{tok}</Fragment>;
        const [, pre, word, post] = m;
        return (
          <Fragment key={i}>
            {pre}
            <Text
              onPress={() => {
                haptic.tap();
                onWord(word);
              }}
              suppressHighlighting={false}
              style={{ textDecorationLine: 'underline', textDecorationStyle: 'dotted', textDecorationColor: c.line }}
            >
              {word}
            </Text>
            {post}
          </Fragment>
        );
      })}
    </>
  );
}

function SheetBody({ word, onClose }: { word: string; onClose: () => void }) {
  const c = useColors();
  const db = useSQLiteContext();
  const { state, addCustomWord, removeCustomWord } = useStore();
  const [res, setRes] = useState<Lookup | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    lookupInSentence(db, word)
      .then((r) => alive && setRes(r))
      .catch(() => alive && setRes(null));
    return () => {
      alive = false;
    };
  }, [db, word]);

  const toeic = baseForms(word)
    .map((f) => TOEIC_BY_WORD.get(f))
    .find(Boolean);
  const head = res?.entry.word ?? toeic?.word ?? word;
  const customId = `custom:${head.toLowerCase()}`;
  const saved = !!state.customWords[customId];

  const toggleSave = () => {
    if (!res) return;
    if (saved) return removeCustomWord(customId);
    haptic.success();
    addCustomWord({
      id: customId,
      word: res.entry.word,
      pos: res.senses[0]?.pos ?? '',
      ipa: res.entry.ipa ?? '',
      vi: res.senses
        .slice(0, 3)
        .map((s) => cleanDef(s.def).replace(/\.$/, ''))
        .join('; '),
      ex: res.senses[0]?.ex ?? undefined,
      topic: 'custom',
    });
  };

  return (
    <ScrollView contentContainerStyle={{ gap: space.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
        <View style={{ flex: 1 }}>
          <T kind="title">{head}</T>
          {res?.entry.ipa || toeic?.ipa ? <T kind="sub">{res?.entry.ipa ?? toeic?.ipa}</T> : null}
        </View>
        <SpeakButton text={head} size={22} />
      </View>

      {toeic ? (
        <Card tone="good" style={{ gap: 4 }}>
          <T kind="caption" color={c.good}>
            {`TỪ TOEIC · ${TOPIC_VI[toeic.topic] ?? ''}`}
          </T>
          <WordPicture word={toeic} size={96} />
          <T>{toeic.vi}</T>
        </Card>
      ) : null}

      {res === undefined ? (
        <T kind="sub">Đang tra…</T>
      ) : res ? (
        res.senses.map((s, i) => (
          <View key={i} style={{ gap: 2 }}>
            <T>
              {s.pos ? (
                <T kind="caption" color={c.primary}>
                  {`${(POS_VI[s.pos] ?? s.pos).toUpperCase()}  `}
                </T>
              ) : null}
              {cleanDef(s.def)}
            </T>
            {s.ex ? (
              <T kind="sub" style={{ fontStyle: 'italic' }}>
                {s.ex}
              </T>
            ) : null}
          </View>
        ))
      ) : toeic ? null : (
        <T kind="sub">Không tìm thấy trong từ điển (có thể là tên riêng).</T>
      )}

      <View style={{ flexDirection: 'row', gap: space.sm }}>
        {res && !toeic ? (
          <Button
            title={saved ? 'Đã lưu sổ tay' : 'Lưu vào sổ tay'}
            icon={saved ? 'bookmarkFill' : 'bookmark'}
            variant="soft"
            color={saved ? c.good : undefined}
            style={{ flex: 1 }}
            onPress={toggleSave}
          />
        ) : null}
        <Button title="Đóng" variant="soft" style={{ flex: 1 }} onPress={onClose} />
      </View>
    </ScrollView>
  );
}

/** Bảng nghĩa hiện từ dưới lên khi chạm vào một từ. `word = null` → ẩn. */
export function WordSheet({ word, onClose }: { word: string | null; onClose: () => void }) {
  const c = useColors();
  return (
    <Modal visible={!!word} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={{ flex: 1, backgroundColor: '#0006' }} onPress={onClose} accessibilityLabel="Đóng" />
      <View style={{ maxHeight: '60%', backgroundColor: c.bg, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: space.lg, paddingBottom: space.xl }}>
        {word ? (
          <SQLiteProvider databaseName={DICT_DB_NAME} assetSource={{ assetId: require('@/assets/dict.db') }}>
            <SheetBody word={word} onClose={onClose} />
          </SQLiteProvider>
        ) : null}
      </View>
    </Modal>
  );
}
