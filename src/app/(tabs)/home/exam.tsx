import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { Icon } from '@/components/Icon';
import { Button, Card, Pill, Progress, Screen, SectionTitle, T } from '@/components/ui';
import { MOCK_TESTS, mockTest, questionsOf } from '@/data/mock';
import { ask } from '@/lib/confirm';
import { answeredCount, clearExam, estimateTotal, examLeft, loadExam, mmss, newExam, sumParts, type ExamSession } from '@/lib/exam';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

export default function ExamHome() {
  const c = useColors();
  const { state } = useStore();
  const [open, setOpen] = useState<ExamSession | null>(null);

  // Quay lại từ phòng thi thì đọc lại bài đang dở
  useFocusEffect(
    useCallback(() => {
      let on = true;
      loadExam().then((s) => on && setOpen(s));
      return () => {
        on = false;
      };
    }, []),
  );

  const doing = mockTest(open?.test);
  const start = (id: string) => {
    const go = () => clearExam().then(() => router.push(`/learn/exam?test=${id}`));
    if (open && doing) ask('Bắt đầu đề mới?', `Bài "${doing.title}" đang làm dở sẽ bị xoá.`, 'Bắt đầu', go, 'Thôi');
    else go();
  };
  const history = [...state.exams].reverse();

  return (
    <>
      <Stack.Screen options={{ title: 'Thi thử TOEIC', headerLargeTitleEnabled: false }} />
      <Screen>
        {open && doing ? (
          <Card ring style={{ gap: space.md }}>
            <Pill label="ĐANG LÀM DỞ" color={c.fire} bg={c.warnSoft} />
            <T kind="h2">{doing.title}</T>
            <Progress value={answeredCount(doing, open) / questionsOf(doing).length} />
            <T kind="sub">{`Đã làm ${answeredCount(doing, open)}/${questionsOf(doing).length} câu · còn ${mmss(examLeft(doing, open))}`}</T>
            <Button title="Làm tiếp" icon="play" onPress={() => router.push(`/learn/exam?test=${doing.id}`)} />
          </Card>
        ) : null}

        <SectionTitle>Chọn đề</SectionTitle>
        {MOCK_TESTS.map((t) => {
          const last = history.find((r) => r.test === t.id);
          return (
            <Card key={t.id} style={{ gap: space.md }}>
              <View style={{ gap: 4 }}>
                <T kind="h2">{t.title}</T>
                <T kind="sub">{`${questionsOf(t).length} câu · khoảng ${Math.round(examLeft(t, newExam(t)) / 60)} phút · đủ 7 phần`}</T>
                {last ? <T kind="sub">{`Lần gần nhất đúng ${sumParts(last, [1, 2, 3, 4, 5, 6, 7]).join('/')} câu`}</T> : null}
              </View>
              <Button title={last ? 'Thi lại' : 'Vào thi'} icon="timer" variant={open ? 'soft' : 'solid'} onPress={() => start(t.id)} />
            </Card>
          );
        })}

        {history.length ? <SectionTitle>Lịch sử điểm</SectionTitle> : null}
        {history.map((r) => {
          const { total } = estimateTotal(r);
          const [ok, n] = sumParts(r, [1, 2, 3, 4, 5, 6, 7]);
          return (
            <Card key={r.at} onPress={() => router.push(`/learn/exam-result?at=${r.at}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md }}>
              <View style={{ flex: 1, gap: 4 }}>
                <T kind="h2">{`${total[0]}–${total[1]} điểm`}</T>
                <T kind="sub">{`${mockTest(r.test)?.title ?? 'Đề đã gỡ'} · đúng ${ok}/${n} · ${new Date(r.at).toLocaleDateString('vi-VN')}`}</T>
              </View>
              <Icon name="chevron" size={14} color={c.sub} />
            </Card>
          );
        })}
        <T kind="sub">Điểm là ước lượng của app, không phải điểm chính thức của ETS.</T>
      </Screen>
    </>
  );
}
