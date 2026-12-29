import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { HeroCard } from '@/components/Holo';
import { Icon } from '@/components/Icon';
import { Card, Divider, Pill, Progress, Row, Screen, SectionTitle, Segmented, T } from '@/components/ui';
import { EXAM_DAY, PART_GUIDES, STUDY_RULES } from '@/data/guide';
import { PART_NAME } from '@/data/mock';
import { currentStage, dayPlan, GOAL_LISTENING, GOAL_READING, lastFullScore, MINUTES, nextTask, scoreOf, stagesOf, STARTS, TARGET, timeNeeded, type Task } from '@/lib/roadmap';
import { useStore } from '@/lib/store';
import { space, useColors } from '@/theme';

type Href = Parameters<typeof router.push>[0];
const span = ([a, b]: number[], unit: string) => (a === b ? `${a} ${unit}` : `${a}–${b} ${unit}`);

export default function Roadmap() {
  const c = useColors();
  const { state, setSettings } = useStore();
  const stages = stagesOf(state);
  const now = currentStage(stages, scoreOf(state));
  // null = đi theo chặng đang học, -1 = đóng hết
  const [picked, setPicked] = useState<number | null>(null);
  const open = picked ?? now;
  const { plan } = state.settings;
  const measured = lastFullScore(state.exams);
  const start = plan.start ?? measured ?? 400;
  const reached = start >= TARGET;
  const need = timeNeeded(start, plan.minutes);
  const next = nextTask(stages[now]);

  return (
    <>
      <Stack.Screen options={{ title: `Lộ trình ${TARGET}+`, headerLargeTitleEnabled: false }} />
      <Screen>
        {next ? (
          <HeroCard icon={next.icon} eyebrow={`CHẶNG ${now + 1} · NÊN LÀM TIẾP`} title={next.title} sub={`${next.have}/${next.need} ${next.unit}`} onPress={() => router.push(next.href as Href)} />
        ) : (
          <Card ring>
            <T kind="h2">Bạn đã xong cả 4 chặng</T>
            <T kind="sub">Giữ nhịp mỗi tuần một đề và ôn từ đến hạn cho tới ngày thi.</T>
          </Card>
        )}

        <SectionTitle>Cần học bao lâu</SectionTitle>
        <Card style={{ gap: space.md }}>
          <T kind="sub">Điểm hiện tại của bạn</T>
          <Segmented<number> value={start} options={[...STARTS].map((v) => ({ value: v, label: `~${v}` }))} onChange={(v) => setSettings({ plan: { ...plan, start: v } })} />
          {measured === null ? (
            <T kind="sub">Chưa biết thì chọn tạm, rồi thi thử cả bài để có con số sát hơn.</T>
          ) : plan.start === null ? (
            <T kind="sub">{`Đang tính theo bài thi thử gần nhất: khoảng ${measured} điểm.`}</T>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setSettings({ plan: { ...plan, start: null } })}>
              <T kind="sub" color={c.primary} style={{ fontWeight: '700' }}>{`Dùng điểm thi thử gần nhất (khoảng ${measured})`}</T>
            </Pressable>
          )}
          <T kind="sub">Mỗi ngày học được</T>
          <Segmented<number> value={plan.minutes} options={[...MINUTES].map((v) => ({ value: v, label: `${v} phút` }))} onChange={(v) => setSettings({ plan: { ...plan, minutes: v } })} />
          <Divider />
          {reached ? (
            <T>{`Bạn đang ở khoảng ${start} điểm. Vào thẳng Chặng 4 để giữ điểm ổn định.`}</T>
          ) : (
            <>
              <T kind="title">{`Khoảng ${span(need.months, 'tháng')}`}</T>
              <T kind="sub">{`${span(need.hours, 'giờ')} học, 6 ngày một tuần. Đây là mức trung bình các trung tâm luyện thi hay nêu (200–300 giờ cho mỗi 100 điểm), không phải số của ETS. Người có nền tốt hoặc chữa bài kỹ có thể nhanh hơn, học ngắt quãng thì lâu hơn.`}</T>
            </>
          )}
        </Card>

        <SectionTitle>{`Muốn ${TARGET} cần đúng bao nhiêu câu`}</SectionTitle>
        <Card style={{ gap: space.md }}>
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <Goal label="Nghe" value={GOAL_LISTENING} />
            <Goal label="Đọc" value={GOAL_READING} />
          </View>
          <T kind="sub">Bấm vào từng phần để xem cách làm, bẫy hay gặp và cách luyện.</T>
          <View>
            {PART_GUIDES.map((g, i) => (
              <View key={g.part}>
                {i ? <Divider /> : null}
                <Row
                  title={`Part ${g.part} · ${PART_NAME[g.part]}`}
                  subtitle={`Nên đúng ${g.goal}/${g.total} câu`}
                  icon={g.part <= 4 ? 'headphones' : g.part === 5 ? 'pencil' : 'book'}
                  onPress={() => router.push(`/home/guide?part=${g.part}`)}
                />
              </View>
            ))}
          </View>
          <T kind="sub">ETS không công bố bảng quy đổi và mỗi đề quy đổi một khác, nên đây là mục tiêu ước lượng của app, có chừa một ít dư.</T>
        </Card>

        <SectionTitle>4 chặng</SectionTitle>
        {stages.map((s, i) => (
          <Card key={s.title} ring={i === now} style={{ gap: space.md }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: open === i }} onPress={() => setPicked(open === i ? -1 : i)} style={{ gap: space.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
                <View style={{ flex: 1, gap: 2 }}>
                  <T kind="h2">{`Chặng ${i + 1}. ${s.title}`}</T>
                  <T kind="sub">{s.score}</T>
                </View>
                {s.done ? <Icon name="check" color={c.good} /> : i === now ? <Pill label="ĐANG HỌC" /> : <T kind="sub">{`${Math.floor(s.progress * 100)}%`}</T>}
              </View>
              <Progress value={s.progress} height={6} color={s.done ? c.good : undefined} />
            </Pressable>
            {open === i ? (
              <>
                <T>{s.aim}</T>
                <View>
                  {s.tasks.map((t, k) => (
                    <View key={t.title}>
                      {k ? <Divider /> : null}
                      <TaskRow task={t} />
                    </View>
                  ))}
                </View>
              </>
            ) : null}
          </Card>
        ))}
        <T kind="sub">Không bắt buộc xong hẳn chặng này mới được mở chặng sau. Phần nào đã giỏi thì đi trước, tiến độ tự cập nhật theo bài bạn làm.</T>

        <SectionTitle>{`Một buổi ${plan.minutes} phút ở chặng ${now + 1}`}</SectionTitle>
        <Card style={{ paddingVertical: space.xs }}>
          {dayPlan(now, plan.minutes).map((x, i) => (
            <View key={x.title}>
              {i ? <Divider /> : null}
              <Row
                icon={x.icon}
                title={x.title}
                right={
                  <T kind="h2" color={c.primary}>
                    {`${x.minutes}′`}
                  </T>
                }
              />
            </View>
          ))}
        </Card>
        {now === 3 ? <T kind="sub">Ngày thi đề thì làm trọn đề, chữa bài vào hôm sau.</T> : null}

        <SectionTitle>Cách học</SectionTitle>
        <Tips items={STUDY_RULES} />
        <SectionTitle>Trong phòng thi</SectionTitle>
        <Tips items={EXAM_DAY} />
        <T kind="sub">{`Lộ trình không bảo đảm điểm số: kết quả tuỳ điểm xuất phát, số giờ học thật và đề hôm đó. Cứ 4–6 tuần thi thử lại một lần, không lên điểm thì xem phần nào yếu nhất để đổi cách chia giờ.`}</T>
      </Screen>
    </>
  );
}

function Goal({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T kind="title">{`${value}/100`}</T>
      <T kind="sub">{label}</T>
    </View>
  );
}

function TaskRow({ task: t }: { task: Task }) {
  const c = useColors();
  const ok = t.have >= t.need;
  return (
    <Row
      icon={ok ? 'check' : t.icon}
      iconColor={ok ? c.good : undefined}
      title={t.title}
      subtitle={`${Math.min(t.have, t.need)}/${t.need} ${t.unit}`}
      onPress={() => router.push(t.href as Href)}
    />
  );
}

function Tips({ items }: { items: { title: string; text: string }[] }) {
  return (
    <Card style={{ gap: space.lg }}>
      {items.map((x) => (
        <View key={x.title} style={{ gap: 4 }}>
          <T kind="h2">{x.title}</T>
          <T>{x.text}</T>
        </View>
      ))}
    </Card>
  );
}
