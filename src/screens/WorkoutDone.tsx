import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F, shadow } from '../theme';
import { Bar, Eyebrow, Mu, Pill, Primary, Row, T } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { RECORD_STEP, bestE1rm, fmtInt, fmtKg, nextUp, repsOf, sessionsThisWeek, sortedWorkouts, volume, weekStreak } from '../engine';
import { exerciseById } from '../data/catalog';
import { WEEKDAYS, weekday } from '../dates';
import { Mood } from '../types';

export default function WorkoutDone({ id }: { id?: string }) {
  const { state, actions } = useStore();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const w = state.workouts.find((x) => x.id === (id ?? state.lastFinishedId));
  if (!w) return null;
  const train = state.habits.find((h) => h.type === 'training');
  const goal = train?.goal ?? 3;
  const wk = sessionsThisWeek(state);
  const streak = weekStreak(state, goal);
  const next = nextUp(state);
  const nextText = next ? `${next.routine.name} on ${WEEKDAYS[weekday(next.date)]}` : undefined;
  const before = state.workouts.filter((x) => x.id !== w.id && x.date <= w.date);

  // Insights: records first, then volume against the last time, then what's next.
  const insights: { big: string; text: string }[] = [];
  const isFloor = !!state.routines.find((r) => r.id === w.routineId)?.floorOf;
  if (isFloor) {
    const names = Array.from(new Set(w.sets.map((x) => exerciseById(x.exerciseId).name.toLowerCase().replace(/ \(.*\)/, '')))).join(' and ');
    insights.push({ big: `${fmtInt(repsOf(w))} reps`, text: `of ${names} in ${w.durationMin} min` });
    if (streak > 0) insights.push({ big: `${streak} week${streak === 1 ? '' : 's'}`, text: 'streak kept, because a short session still counts' });
    if (nextText) insights.push({ big: 'Next', text: `${nextText}, the full version if you can` });
  } else {
    const ids = Array.from(new Set(w.sets.map((x) => x.exerciseId)));
    ids.forEach((exId) => {
      const now = bestE1rm(w, exId);
      const prior = Math.max(0, ...before.map((b) => bestE1rm(b, exId)));
      if (now > 0 && prior > 0 && now >= prior + RECORD_STEP && insights.length < 1) {
        insights.push({ big: `${Math.round(now)} kg`, text: `new estimated ${exerciseById(exId).name.replace(/ \(.*\)/, '').toLowerCase()} max, a personal record` });
      }
    });
    const prev = sortedWorkouts({ ...state, workouts: before }).find((x) => x.routineId === w.routineId);
    const v = volume(w);
    if (v > 0) {
      const diff = prev && volume(prev) ? Math.round(((v - volume(prev)) / volume(prev)) * 100) : undefined;
      insights.push({ big: `${fmtInt(v)} kg`, text: diff === undefined ? 'moved today' : `moved today, ${Math.abs(diff)}% ${diff >= 0 ? 'more' : 'less'} than last ${w.name}` });
    }
    if (w.partial) insights.push({ big: `${w.sets.length} sets`, text: 'ticked, so it counts as partial and your streak is kept' });
    else if (nextText) insights.push({ big: 'Next', text: nextText });
  }
  const push = state.habits.find((h) => h.templateId === 'pushups-100');
  const pushReps = w.sets.filter((x) => x.exerciseId === 'ps').reduce((a, x) => a + x.reps, 0);
  if (push && pushReps) insights.push({ big: `+${pushReps}`, text: `push-ups added to ${push.name} for you` });

  const resultNote = w.partial
    ? `A short session${streak > 0 ? ` keeps your ${streak}-week streak alive` : ' still counts'}.${nextText ? ` ${nextText.replace(' on ', ' is on ')}.` : ''}`
    : `${wk.count} of ${goal} sessions this week.${nextText ? ` ${nextText.replace(' on ', ' is on ')}.` : ''}`;

  const moods: Mood[] = ['Drained', 'OK', 'Strong'];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingTop: insets.top + 32, paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 16 }}>
      <View style={{ alignItems: 'center', gap: 8 }}>
        <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="check" size={34} color="#FFFFFF" stroke={2.6} />
        </View>
        <Text accessibilityRole="header" style={{ fontFamily: F.display, fontSize: 28, color: C.ink, marginTop: 4, textAlign: 'center' }}>{w.partial ? 'Short session logged' : `${w.name} logged`}</Text>
        <Mu style={{ fontSize: 14, textAlign: 'center' }}>{w.partial ? 'Your habit counted it without you tapping anything' : `${w.durationMin} min · your habit was ticked off for you`}</Mu>
      </View>

      {train ? (
        <View style={{ backgroundColor: C.surface, borderRadius: 22, padding: 18, gap: 10, ...shadow }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T style={{ fontFamily: F.semi }}>{train.name}</T>
            <Pill label={w.partial ? 'Partial' : 'Success'} bg={w.partial ? C.cream : C.greenSoft} ink={w.partial ? C.eyebrow : C.green} />
          </Row>
          <Bar pct={(wk.count / goal) * 100} />
          <Mu style={{ lineHeight: 19 }}>{resultNote}</Mu>
        </View>
      ) : null}

      <View style={{ backgroundColor: C.cream, borderRadius: 22, padding: 18, gap: 10 }}>
        <Eyebrow>What this session did</Eyebrow>
        {insights.map((i) => (
          <View key={i.big + i.text} style={{ flexDirection: 'row', gap: 10, alignItems: 'baseline' }}>
            <Text style={{ minWidth: 92, fontFamily: F.displayBold, fontSize: 18, color: C.ink }}>{i.big}</Text>
            <T style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>{i.text}</T>
          </View>
        ))}
      </View>

      <View style={{ gap: 8 }}>
        <T style={{ fontFamily: F.semi, fontSize: 14 }}>How did it feel? <Text style={{ fontFamily: F.body, color: C.muted }}>(optional)</Text></T>
        <Row gap={8}>
          {moods.map((m) => (
            <Pressable key={m} accessibilityRole="button" accessibilityState={{ selected: w.mood === m }} onPress={() => actions.setWorkoutMood(w.id, m)}
              style={{ flex: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: w.mood === m ? C.green : C.surface }}>
              <Text style={{ fontFamily: F.semi, fontSize: 14, color: w.mood === m ? '#FFFFFF' : C.ink }}>{m}</Text>
            </Pressable>
          ))}
        </Row>
      </View>

      <Primary label="Back to Today" onPress={() => nav.home('today')} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}
