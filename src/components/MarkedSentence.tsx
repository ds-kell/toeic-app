import { Fragment, useState } from 'react';
import { Text, View } from 'react-native';
import { markedWord, type Sentence, type SentenceMark, shownForm } from '@/data/sentences';
import { haptic } from '@/lib/feedback';
import { radius, space, useColors } from '@/theme';
import { SpeakButton, T } from './ui';
import { WordPicture } from './WordPicture';

/** Câu có các từ của bộ được tô màu. Chạm vào từ → hiện nghĩa của từ trong câu ngay bên dưới. */
export function MarkedSentence({ sentence, size = 16 }: { sentence: Sentence; size?: number }) {
  const c = useColors();
  const [open, setOpen] = useState<SentenceMark | null>(null);
  const word = open ? markedWord(open) : null;
  return (
    <View style={{ gap: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: space.sm }}>
        <T style={{ flex: 1, fontSize: size, lineHeight: Math.round(size * 1.55) }}>
          {sentence.words.map((m, i) => {
            const prev = sentence.words[i - 1];
            return (
              <Fragment key={m.at}>
                {sentence.en.slice(prev ? prev.at + prev.len : 0, m.at)}
                <Text
                  accessibilityRole="button"
                  onPress={() => {
                    haptic.tap();
                    setOpen(open?.at === m.at ? null : m);
                  }}
                  style={{ fontWeight: '700', color: c.primary, backgroundColor: open?.at === m.at ? c.primarySoft : undefined }}
                >
                  {shownForm(sentence, m)}
                </Text>
              </Fragment>
            );
          })}
          {sentence.en.slice(Math.max(...sentence.words.map((m) => m.at + m.len)))}
        </T>
        <SpeakButton text={sentence.en} size={16} />
      </View>
      {word ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: c.primarySoft, borderRadius: radius.md, padding: space.md }}>
          <WordPicture word={word} size={48} />
          <View style={{ flex: 1 }}>
            <T style={{ fontWeight: '700' }}>{word.word}</T>
            <T kind="sub">{[word.ipa, word.pos].filter(Boolean).join(' · ')}</T>
            <T>{word.vi}</T>
          </View>
          <SpeakButton text={word.word} size={16} />
        </View>
      ) : null}
    </View>
  );
}
