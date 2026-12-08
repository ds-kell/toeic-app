import { router, Stack } from 'expo-router';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { PhraseTopics } from '@/components/PhraseTopics';
import { Button, Card, Progress, Screen, SectionTitle, T } from '@/components/ui';
import { ALL_QUESTIONS, EXAM_COUNT, GRAMMAR } from '@/data/grammar';
import { questionCount, setsOfPart } from '@/data/reading';
import { STRUCTURE_TOPICS } from '@/data/vocab';
import { useStore } from '@/lib/store';
import { radius, space, useColors } from '@/theme';

export default function GrammarHome() {
  const c = useColors();
  const { state } = useStore();
  const all = Object.values(state.grammar).reduce((a, g) => ({ answered: a.answered + g.answered, correct: a.correct + g.correct }), { answered: 0, correct: 0 });
  const last = state.tests[state.tests.length - 1];
  const best = state.tests.reduce((m, t) => Math.max(m, t.correct / t.total), 0);
  const accColor = (a: number) => (a >= 0.8 ? c.good : a >= 0.5 ? c.warn : c.bad);

  return (
    <>
      <Stack.Screen options={{ title: 'Reading Part 5–7' }} />
      <Screen>
        <Card tone="warn" style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
            <View style={{ width: 48, height: 48, borderRadius: radius.md, backgroundColor: c.fire, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="timer" size={24} color={c.onPrimary} />
            </View>
            <View style={{ flex: 1 }}>
              <T kind="h2">Thi thử Part 5</T>
              <T kind="sub">30 câu · 15 phút · giống format đề thật</T>
            </View>
          </View>
          {last ? (
            <T kind="sub">
              Lần gần nhất: {last.correct}/{last.total} · Cao nhất: {Math.round(best * 100)}%
            </T>
          ) : null}
          <Button title="Bắt đầu thi" icon="play" color={c.fire} onPress={() => router.push('/learn/test')} />
        </Card>

        <Card onPress={() => router.push('/learn/quiz?src=exam')} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="star" size={22} color={c.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <T kind="h2">Câu từ đề thật</T>
            <T kind="sub">{`10 câu ngẫu nhiên trong ${EXAM_COUNT} câu ETS 2026 & đề luyện, có dịch nghĩa`}</T>
          </View>
          <Icon name="chevron" size={14} color={c.sub} />
        </Card>

        <View style={{ flexDirection: 'row', gap: space.md }}>
          <Button title="10 câu nhanh" icon="bolt" variant="soft" style={{ flex: 1 }} onPress={() => router.push('/learn/quiz?src=mix')} />
          <Button
            title={`Câu sai (${state.wrong.length})`}
            icon="refresh"
            variant="soft"
            color={c.bad}
            style={{ flex: 1 }}
            disabled={!state.wrong.length}
            onPress={() => router.push('/learn/quiz?src=wrong')}
          />
        </View>

        <SectionTitle>Cấu trúc ngữ pháp · học bằng thẻ</SectionTitle>
        <PhraseTopics topics={STRUCTURE_TOPICS} href={(id) => `/grammar/cards/${id}`} />

        <SectionTitle>Đọc hiểu từ đề thật</SectionTitle>
        {([6, 7] as const).map((part) => {
          const sets = setsOfPart(part);
          if (!sets.length) return null;
          const done = sets.filter((s) => state.reading[s.id]).length;
          return (
            <Card key={part} onPress={() => router.push(`/grammar/reading?part=${part}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
              <View style={{ width: 44, height: 44, borderRadius: radius.md, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name={part === 6 ? 'pencil' : 'book'} size={22} color={c.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <T kind="h2">{part === 6 ? 'Part 6 · Điền đoạn văn' : 'Part 7 · Đọc hiểu'}</T>
                <T kind="sub">{`${sets.length} bài · ${questionCount(sets)} câu${done ? ` · đã làm ${done}` : ''}`}</T>
              </View>
              <Icon name="chevron" size={14} color={c.sub} />
            </Card>
          );
        })}

        <SectionTitle>{`${GRAMMAR.length} chủ điểm · ${ALL_QUESTIONS.length} câu${all.answered ? ` · đúng ${Math.round((all.correct / all.answered) * 100)}%` : ''}`}</SectionTitle>
        {GRAMMAR.map((t) => {
          const g = state.grammar[t.id];
          const acc = g?.answered ? g.correct / g.answered : null;
          return (
            <Card key={t.id} onPress={() => router.push(`/grammar/${t.id}`)} style={{ gap: space.sm, paddingVertical: space.md }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <T kind="h2" style={{ flex: 1 }}>
                  {t.name}
                </T>
                <T kind="sub" color={acc === null ? c.sub : accColor(acc)} style={{ fontWeight: '700' }}>
                  {acc === null ? `${t.questions.length} câu` : `${Math.round(acc * 100)}%`}
                </T>
                <Icon name="chevron" size={14} color={c.sub} />
              </View>
              {acc !== null ? <Progress value={acc} height={5} color={accColor(acc)} /> : null}
            </Card>
          );
        })}
      </Screen>
    </>
  );
}
