import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Card, H2, Mu, Row, Screen, Secondary, T } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { logOn, routinesForDays, routineById, TODAY, volumeVsDrinks, weekPattern, weekStreak } from '../engine';
import { addDays, dayNum, monthName, weekStart, WEEKDAYS } from '../dates';
import { AppState, Habit } from '../types';

type Cell = 'f' | 'h' | 'r' | 'o' | 'e';
const CELL: Record<Cell, [string, string, string, string]> = {
  f: [C.green, '#FFFFFF', '', 'Done'],
  h: [C.greenMid, C.ink, '½', 'Partial'],
  r: [C.slipSoft, C.slip, 'R', 'Slip'],
  o: [C.rest, C.muted, '', 'Rest or not due'],
  e: ['transparent', C.muted, '', 'Missed or not logged'],
};

function cellFor(s: AppState, h: Habit, d: string): Cell {
  if (d < h.startDate || d > TODAY) return 'o';
  if (h.type === 'training') {
    const ws = s.workouts.filter((w) => w.date === d);
    if (!ws.length) return 'o';
    return ws.some((w) => !w.partial) ? 'f' : 'h';
  }
  const l = logOn(s, h.id, d);
  if (!l) return h.schedule[(new Date(Date.parse(d + 'T00:00:00Z')).getUTCDay() + 6) % 7] ? 'e' : 'o';
  return l.result === 'success' ? 'f' : l.result === 'partial' ? 'h' : l.result === 'slip' ? 'r' : 'o';
}

export default function WeekSummary() {
  const { state } = useStore();
  const nav = useNav();
  const lastWeek = addDays(weekStart(TODAY), -7);
  const [start, setStart] = useState(lastWeek);
  const end = addDays(start, 6);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const habits = state.habits.filter((h) => h.startDate <= end);
  const pattern = weekPattern(state, start);
  const vv = volumeVsDrinks(state);
  const train = state.habits.find((h) => h.type === 'training');
  const streak = train ? weekStreak(state, train.goal) : 0;
  const plan = routinesForDays(state);
  const nextWeek = Object.keys(plan).map(Number).sort().map((d) => `${routineById(state, plan[d]).name.replace(' day', '')} ${WEEKDAYS[d].slice(0, 3)}`).join(' · ');
  const retest = (streak + 1) % 7 === 0;
  const range = `${dayNum(start)}${monthName(start) !== monthName(end) ? ' ' + monthName(start) : ''} to ${dayNum(end)} ${monthName(end)}`;
  const earliest = state.habits.reduce((a, h) => (h.startDate < a ? h.startDate : a), TODAY);

  return (
    <Screen over={`Week of ${range}`} title="Your week"
      right={
        <Row gap={0}>
          <Pressable accessibilityRole="button" accessibilityLabel="Previous week" disabled={start <= weekStart(earliest)} onPress={() => setStart(addDays(start, -7))} style={{ padding: 10, opacity: start <= weekStart(earliest) ? 0.25 : 1 }}><Icon name="back" size={18} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Next week" disabled={start >= weekStart(TODAY)} onPress={() => setStart(addDays(start, 7))} style={{ padding: 10, opacity: start >= weekStart(TODAY) ? 0.25 : 1 }}><Icon name="chevron" size={18} /></Pressable>
        </Row>
      }>
      {pattern || vv ? (
        <View style={{ backgroundColor: C.green, borderRadius: 22, padding: 18, gap: 6 }}>
          <Text style={{ fontFamily: F.bold, fontSize: 11, letterSpacing: 1, textTransform: 'uppercase', color: C.amber }}>Pattern spotted</Text>
          <Text style={{ fontFamily: F.semi, fontSize: 17, lineHeight: 23, color: '#FFFFFF' }}>
            {pattern ?? `Weeks with zero drinks averaged ${vv!.clean.toFixed(1)} t of training volume. Weeks with a slip averaged ${vv!.slip.toFixed(1)} t.`}
          </Text>
          <Text style={{ fontFamily: F.body, fontSize: 13, color: C.greenInk2 }}>Based on {Math.max(1, streak)} weeks of training and habit logs</Text>
        </View>
      ) : (
        <Card><T>Not enough logs yet to spot a pattern. Give it a couple of weeks.</T></Card>
      )}

      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <View style={{ width: 100 }} />
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <Text key={i} style={{ flex: 1, textAlign: 'center', fontFamily: F.bold, fontSize: 12, color: C.muted }}>{d}</Text>)}
        </View>
        {habits.map((h) => (
          <View key={h.id} style={{ flexDirection: 'row', gap: 4, alignItems: 'center' }}>
            <Text style={{ width: 100, fontFamily: F.semi, fontSize: 13, color: C.ink }} numberOfLines={1}>{h.type === 'training' ? 'Training' : h.name}</Text>
            {days.map((d) => {
              const c = CELL[cellFor(state, h, d)];
              return (
                <View key={d} accessible accessibilityRole="image" accessibilityLabel={`${h.name}, ${WEEKDAYS[(days.indexOf(d))]}: ${c[3]}`}
                  style={{ flex: 1, height: 26, borderRadius: 8, backgroundColor: c[0], alignItems: 'center', justifyContent: 'center', borderWidth: c[0] === 'transparent' ? 1 : 0, borderColor: C.line }}>
                  <Text style={{ fontFamily: F.bold, fontSize: 11, color: c[1] }}>{c[2]}</Text>
                </View>
              );
            })}
          </View>
        ))}
        <Mu style={{ fontSize: 12 }}>Filled: done · Half: 10-min version or partial · Grey: rest or not due · Outline: not logged · R: slip</Mu>
      </Card>

      {train ? (
        <Card style={{ gap: 10 }}>
          <H2>Next week</H2>
          <T style={{ fontSize: 14, lineHeight: 21 }}>{nextWeek}.{retest ? ` Week ${streak + 1} is a re-test week: try a new bench max on ${WEEKDAYS[Number(Object.keys(plan)[0])]}.` : ''}</T>
          <Secondary label="Adjust plan" onPress={() => nav.push({ name: 'trainingSetup', params: { editing: true } })} style={{ minHeight: 44, backgroundColor: C.bg, borderWidth: 0 }} />
        </Card>
      ) : null}
    </Screen>
  );
}
