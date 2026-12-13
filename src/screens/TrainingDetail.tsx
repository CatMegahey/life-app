import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Card, H2, Mu, Pill, Row, Screen, T, TextButton } from '../ui/kit';
import { Bars } from '../ui/Bars';
import { fmtKg, records, sessionsThisWeek, TODAY, trainingWeeks, weekPlan, weekStreak } from '../engine';
import { exerciseById } from '../data/catalog';
import { fmtDayMonth, fmtShort, WEEKDAYS } from '../dates';

export default function TrainingDetail() {
  const { state, actions } = useStore();
  const nav = useNav();
  const h = state.habits.find((x) => x.type === 'training');
  const goal = h?.goal ?? 3;
  const wk = sessionsThisWeek(state);
  const weeks = trainingWeeks(state, 7).reverse();
  const plan = weekPlan(state);
  const recs = records(state).slice(0, 3);
  const splitName = { ppl: 'Push, Pull, Legs', ul: 'Upper, Lower', fb: 'Full body' }[state.settings.split];

  return (
    <Screen over={`Build habit · ${splitName}`} title={h?.name ?? 'Training'}>
      <View style={{ backgroundColor: C.green, borderRadius: 22, padding: 18, flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.displayBold, fontSize: 34, color: '#FFFFFF' }}>{weekStreak(state, goal)}</Text>
          <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk2 }}>week streak</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.displayBold, fontSize: 34, color: '#FFFFFF' }}>{wk.count}/{goal}</Text>
          <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk2 }}>sessions this week</Text>
        </View>
      </View>

      <Card style={{ gap: 12 }}>
        <H2>This week</H2>
        {plan.map((p) => (
          <Row key={p.date} style={{ justifyContent: 'space-between' }}>
            <View>
              <T style={{ fontFamily: F.semi }}>{p.routine.name}</T>
              <Mu>{WEEKDAYS[p.day]}</Mu>
            </View>
            {p.done ? (
              <Pill label={p.done.partial ? 'Partial' : 'Done'} bg={p.done.partial ? C.cream : C.greenSoft} ink={p.done.partial ? C.eyebrow : C.green} />
            ) : p.date < TODAY ? (
              <Pill label="Missed" bg={C.rest} ink={C.muted} />
            ) : (
              <Pressable accessibilityRole="button" onPress={() => { actions.startWorkout(p.routine.id); nav.push({ name: 'workout' }); }} disabled={!!state.active}
                style={{ minHeight: 40, paddingHorizontal: 16, borderRadius: 12, backgroundColor: C.green, justifyContent: 'center', opacity: state.active ? 0.4 : 1 }}>
                <Text style={{ color: '#FFFFFF', fontFamily: F.bold }}>Start</Text>
              </Pressable>
            )}
          </Row>
        ))}
        <TextButton label="Edit routines and schedule" onPress={() => nav.push({ name: 'trainingSetup', params: { editing: true } })} />
      </Card>

      <Card style={{ gap: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}><H2>Sessions per week</H2><Mu>goal {goal}</Mu></Row>
        <Bars a11y={`Sessions per week for the last 7 weeks: ${weeks.map((w) => w.count).join(', ')}`} goal={goal} max={goal + 1}
          data={weeks.map((w, i) => ({ label: i === 0 || w.start.slice(8) <= '07' ? fmtShort(w.start) : String(Number(w.start.slice(8))), value: w.count, light: w.partial > 0, valueLabel: String(w.count) }))} />
        <Mu>Lighter bars are weeks with a 10-minute session. They still count toward the streak.</Mu>
      </Card>

      {recs.length ? (
        <Card style={{ gap: 12 }}>
          <H2>Recent records</H2>
          {recs.map((r) => (
            <Pressable key={r.exerciseId + r.date} accessibilityRole="link" onPress={() => nav.push({ name: 'exercise', params: { id: r.exerciseId } })}>
              <Row style={{ justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <T style={{ fontFamily: F.semi }}>{exerciseById(r.exerciseId).name}</T>
                  <Mu>Est. 1 rep max · {r.date === TODAY ? 'today' : fmtDayMonth(r.date)}</Mu>
                </View>
                <Text style={{ fontFamily: F.displayBold, fontSize: 18, color: C.ink }}>{fmtKg(Math.round(r.value))} kg</Text>
              </Row>
            </Pressable>
          ))}
        </Card>
      ) : null}
    </Screen>
  );
}
