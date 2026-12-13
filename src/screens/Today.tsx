import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F, shadow } from '../theme';
import { Avatar, Eyebrow, H1, Mu, Row, T, TabScreen, TextButton } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { dailyMessage, dayStreak, logOn, nextUp, quitNumbers, rate30, sessionsThisWeek, targetNumbers, TODAY, todaysRoutine, weekStreak, fmtInt } from '../engine';
import { fmtLongComma, WEEKDAYS, weekday } from '../dates';
import { Habit } from '../types';

export default function Today() {
  const { state, actions } = useStore();
  const nav = useNav();
  const train = state.habits.find((h) => h.type === 'training');
  const others = state.habits.filter((h) => h.type !== 'training' && h.status === 'active');

  return (
    <TabScreen>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View>
          <Mu style={{ fontFamily: F.medium }}>{fmtLongComma(TODAY)}</Mu>
          <H1 style={{ fontSize: 32, marginTop: 2 }}>Today</H1>
        </View>
        <Avatar onPress={() => nav.push({ name: 'settings' })} />
      </Row>

      {state.demo ? (
        <Pressable accessibilityRole="button" onPress={async () => { await actions.exitDemo(); nav.resetTo([]); }}
          style={{ backgroundColor: C.cream, borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ flex: 1, fontFamily: F.medium, fontSize: 13, color: C.eyebrow }}>You're looking at demo data, set on 14 December.</Text>
          <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.green }}>Back to my data</Text>
        </Pressable>
      ) : null}

      <View style={{ backgroundColor: C.surface, borderRadius: 22, padding: 18, gap: 8, ...shadow }}>
        <Eyebrow>Today's why</Eyebrow>
        <T style={{ fontSize: 17, fontFamily: F.semi, lineHeight: 23 }}>{dailyMessage(state)}</T>
      </View>

      {train ? <TrainingCard habit={train} /> : null}

      {others.length ? <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 20, color: C.ink, marginTop: 4 }}>{train ? 'Your other habits' : 'Your habits'}</Text> : null}
      <View style={{ gap: 10 }}>
        {others.map((h) => <HabitRow key={h.id} h={h} />)}
      </View>
      {!state.habits.length ? (
        <View style={{ backgroundColor: C.surface, borderRadius: 18, padding: 16, gap: 6 }}>
          <T style={{ fontFamily: F.semi }}>No habits yet</T>
          <Mu>Pick one from Discover or make your own.</Mu>
        </View>
      ) : null}
      <TextButton label="+ Add a habit or challenge" onPress={() => nav.setTab('discover')} style={{ alignSelf: 'flex-start' }} />

      <Pressable accessibilityRole="button" onPress={() => nav.push({ name: 'week' })}
        style={({ pressed }) => ({ minHeight: 48, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: C.dashed, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
        <Text style={{ fontFamily: F.semi, fontSize: 14, color: C.green }}>See this week's summary</Text>
      </Pressable>
    </TabScreen>
  );
}

function TrainingCard({ habit }: { habit: Habit }) {
  const { state, actions } = useStore();
  const nav = useNav();
  const routine = todaysRoutine(state);
  const todays = state.workouts.filter((w) => w.date === TODAY);
  const trained = todays.length > 0;
  const partialOnly = trained && todays.every((w) => w.partial);
  const wk = sessionsThisWeek(state);
  const streak = weekStreak(state, habit.goal);
  const next = nextUp(state);
  const active = state.active;

  let title = routine?.name ?? 'Rest day';
  let meta = routine ? `${routine.exercises.length} exercises · about ${routine.minutes} min` : next ? `Next: ${next.routine.name} on ${WEEKDAYS[weekday(next.date)]}` : 'No training days set';
  if (trained) {
    title = todays[todays.length - 1].name.replace(', 10 min', ' day');
    meta = partialOnly ? '10-min version logged' : 'Logged from your workout';
  }
  const last = todays[todays.length - 1];
  const doneLine = partialOnly
    ? `Partial · streak kept · ${wk.count} of ${habit.goal} this week`
    : last ? `Done · ${last.durationMin} min · ${wk.count} of ${habit.goal} this week` : '';

  const start = (id: string) => { actions.startWorkout(id); nav.push({ name: 'workout' }); };
  const startFloor = (id: string) => { actions.startFloor(id); nav.push({ name: 'workout' }); };

  return (
    <View style={{ backgroundColor: C.green, borderRadius: 22, padding: 20, gap: 14 }}>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk }}>{habit.name} · {wk.count} of {habit.goal}</Text>
          <Text style={{ fontFamily: F.display, fontSize: 26, color: '#FFFFFF', marginTop: 4 }}>{title}</Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, color: C.greenInk2, marginTop: 4 }}>{meta}</Text>
        </View>
        <View accessible accessibilityLabel={`${streak} week streak`} style={{ backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.displayBold, fontSize: 20, color: '#FFFFFF', lineHeight: 22 }}>{streak}</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 10, color: C.greenInk2 }}>wk streak</Text>
        </View>
      </Row>

      {active ? (
        <GreenButton amber label={`Resume ${active.name}`} onPress={() => nav.push({ name: 'workout' })} />
      ) : trained ? (
        <Row gap={10} style={{ backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14 }}>
          <Icon name="check" color={C.amber} stroke={2.6} />
          <Text style={{ color: '#FFFFFF', fontFamily: F.semi, fontSize: 14, flex: 1 }}>{doneLine}</Text>
        </Row>
      ) : routine ? (
        <View style={{ gap: 8 }}>
          <GreenButton amber label={`Start ${routine.name}`} onPress={() => start(routine.id)} />
          {state.settings.allowFloor ? <GreenButton label="Short on time? Do the 10-min version" onPress={() => startFloor(routine.id)} /> : null}
        </View>
      ) : next ? (
        <GreenButton label={`Train anyway: ${next.routine.name}`} onPress={() => start(next.routine.id)} />
      ) : null}

      <Pressable accessibilityRole="link" onPress={() => nav.push({ name: 'training' })} hitSlop={8} style={{ alignSelf: 'flex-start', paddingVertical: 4 }}>
        <Text style={{ color: C.amber, fontFamily: F.semi, fontSize: 14 }}>Training details</Text>
      </Pressable>
    </View>
  );
}

function GreenButton({ label, onPress, amber }: { label: string; onPress: () => void; amber?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={({ pressed }) => ({ minHeight: amber ? 50 : 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, backgroundColor: amber ? C.amber : 'rgba(255,255,255,0.12)', opacity: pressed ? 0.85 : 1 })}>
      <Text style={{ fontFamily: amber ? F.bold : F.semi, fontSize: amber ? 16 : 14, color: amber ? C.ink : '#FFFFFF' }}>{label}</Text>
    </Pressable>
  );
}

function HabitRow({ h }: { h: Habit }) {
  const { state, actions } = useStore();
  const nav = useNav();
  const log = logOn(state, h.id, TODAY);
  const notStarted = h.startDate > TODAY;
  const done = log && (log.result === 'success' || log.result === 'partial');
  const slip = log?.result === 'slip';

  let big = String(dayStreak(state, h));
  let small = 'days';
  let meta = h.meta ?? '';
  if (h.type === 'quit') {
    const q = quitNumbers(state, h);
    const label = (h.cleanLabel ?? 'clean').toLowerCase();
    meta = slip ? `Slip logged today · ${q.clean} ${label} days kept` : `${q.clean} ${label} days${h.startDate.slice(0, 4) === TODAY.slice(0, 4) ? ' this year' : ''}`;
  } else if (h.type === 'target') {
    const t = targetNumbers(state, h);
    big = fmtInt(t.today);
    small = `of ${fmtInt(h.goal)}`;
    meta = notStarted ? 'Starts tomorrow' : `Day ${t.day} of ${t.len} · ${fmtInt(t.total)} ${h.unit} so far`;
  } else if (!meta) {
    meta = h.startDate === TODAY ? 'Day 1' : `${rate30(state, h).pct}% of the last 30 days`;
  }
  if (notStarted) meta = 'Starts tomorrow';

  const tap = () => {
    if (notStarted) return;
    if (h.type === 'target' || slip) nav.openSheet({ name: 'log', params: { habitId: h.id } });
    else actions.toggleToday(h.id);
  };
  const a11y = notStarted ? `${h.name} starts tomorrow` : slip ? `${h.name}: slip logged, edit` : h.type === 'target' ? `Log ${h.unit} for ${h.name}` : (done ? 'Mark not done: ' : 'Mark done: ') + h.name;

  return (
    <View style={{ backgroundColor: C.surface, borderRadius: 18, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, ...shadow }}>
      <View style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: h.tint, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.displayBold, fontSize: big.length > 3 ? 14 : 18, color: C.ink, lineHeight: 20 }} numberOfLines={1}>{big}</Text>
        <Text style={{ fontFamily: F.semi, fontSize: 10, color: C.ink2 }}>{small}</Text>
      </View>
      <Pressable accessibilityRole="link" accessibilityHint="Opens the habit" style={{ flex: 1 }} onPress={() => nav.push({ name: 'habit', params: { id: h.id } })}>
        <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{h.name}</Text>
        <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 3 }}>{meta}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={a11y} disabled={notStarted} onPress={tap} onLongPress={() => !notStarted && nav.openSheet({ name: 'log', params: { habitId: h.id } })}
        style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 2, alignItems: 'center', justifyContent: 'center', opacity: notStarted ? 0.35 : 1,
          borderColor: slip ? C.slip : done ? C.green : C.lineStrong, backgroundColor: slip ? C.slipSoft : done ? (log?.result === 'partial' ? C.greenMid : C.green) : C.surface }}>
        {slip ? <Text style={{ fontFamily: F.bold, color: C.slip }}>R</Text> : done ? <Icon name="check" color="#FFFFFF" stroke={2.6} /> : h.type === 'target' ? <Icon name="plus" color={C.muted} /> : null}
      </Pressable>
    </View>
  );
}
