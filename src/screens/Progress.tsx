import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Bar, Card, Eyebrow, H1, H2, Mu, Row, Secondary, Stat, T, TabScreen } from '../ui/kit';
import { Bars } from '../ui/Bars';
import { useToast } from '../ui/Toast';
import { mostMissedWeekday, rate30, records, slips, trainingWeeks, weekStreak, TODAY } from '../engine';
import { addDays, diffDays, fmtShort } from '../dates';

export default function Progress() {
  const { state } = useStore();
  const nav = useNav();
  const toast = useToast();
  const train = state.habits.find((h) => h.type === 'training');
  const weeks = trainingWeeks(state, 7).reverse();
  const vv = (() => {
    const alc = state.habits.find((h) => h.templateId === 'no-alcohol');
    if (!alc) return undefined;
    const ws = trainingWeeks(state, 12).slice(1).filter((w) => w.start >= alc.startDate);
    const slipWeeks = ws.filter((w) => slips(state, alc).some((l) => l.date >= w.start && l.date <= addDays(w.start, 6)));
    const clean = ws.filter((w) => !slipWeeks.includes(w));
    if (!slipWeeks.length || !clean.length) return undefined;
    const avg = (xs: typeof ws) => xs.reduce((a, w) => a + w.volume, 0) / xs.length / 1000;
    return { clean: avg(clean), slip: avg(slipWeeks) };
  })();

  return (
    <TabScreen>
      <H1>Progress</H1>
      <Row gap={10}>
        <Stat big={String(train ? weekStreak(state, train.goal) : 0)} label="week streak" />
        <Stat big={String(state.workouts.length)} label="workouts" />
        <Stat big={String(records(state).filter((r) => !train || r.date >= train.startDate).length)} label={train && train.startDate < TODAY ? `records since ${fmtShort(train.startDate).split(' ')[1]}` : 'records'} />
      </Row>

      {state.workouts.length ? (
        <Card style={{ gap: 12 }}>
          <Row style={{ justifyContent: 'space-between' }}><H2>Volume per week</H2><Mu>tonnes</Mu></Row>
          <Bars a11y={`Training volume per week, last 7 weeks: ${weeks.map((w) => (w.volume / 1000).toFixed(1)).join(', ')} tonnes`}
            data={weeks.map((w, i) => ({ label: i === 0 || Number(w.start.slice(8)) <= 7 ? fmtShort(w.start) : String(Number(w.start.slice(8))), value: w.volume, light: w.partial > 0, valueLabel: (w.volume / 1000).toFixed(1) }))} />
          <Mu>This week so far on the right. Lighter bars had a 10-minute session.</Mu>
        </Card>
      ) : null}

      <Card style={{ gap: 14 }}>
        <H2>Habits, last 30 days</H2>
        {state.habits.map((h) => {
          const r = rate30(state, h);
          const days = diffDays(TODAY, h.startDate);
          let note = '';
          if (h.type === 'training') {
            const partials = state.workouts.filter((w) => w.partial && w.date > addDays(TODAY, -30)).length;
            note = partials ? `Includes ${partials} partial session${partials === 1 ? '' : 's'}` : 'Sessions against your weekly goal';
          } else if (h.type === 'quit') {
            const n = slips(state, h).filter((l) => l.date > addDays(TODAY, -30)).length;
            note = `${r.done} of ${r.due} days${n ? ` · ${n} slip${n === 1 ? '' : 's'}` : ''}`;
          } else if (days < 30) note = days <= 0 ? 'Started today' : `Started ${days} day${days === 1 ? '' : 's'} ago`;
          else { const m = mostMissedWeekday(state, h); note = m ? `Most misses on ${m}` : `${r.done} of ${r.due} days`; }
          return (
            <Pressable key={h.id} accessibilityRole="link" onPress={() => nav.push(h.type === 'training' ? { name: 'training' } : { name: 'habit', params: { id: h.id } })} style={{ gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <T style={{ fontFamily: F.semi, fontSize: 14 }}>{h.name}</T>
                <T style={{ fontFamily: F.bold, fontSize: 14 }}>{days < 1 && h.type !== 'training' ? '–' : `${r.pct}%`}</T>
              </Row>
              <Bar pct={r.pct} />
              <Mu>{note}</Mu>
            </Pressable>
          );
        })}
        {!state.habits.length ? <Mu>No habits yet.</Mu> : null}
      </Card>

      {vv ? (
        <View style={{ backgroundColor: C.cream, borderRadius: 20, padding: 16, gap: 6 }}>
          <Eyebrow>Across your habits</Eyebrow>
          <T style={{ fontFamily: F.semi, fontSize: 16, lineHeight: 22 }}>Weeks with zero drinks averaged {vv.clean.toFixed(1)} t of volume. Weeks with a slip averaged {vv.slip.toFixed(1)} t.</T>
          <Mu>A pattern in your own logs, not a medical claim.</Mu>
        </View>
      ) : null}

      <Row gap={10}>
        <Secondary label="Exercises" onPress={() => nav.push({ name: 'exercises' })} style={{ flex: 1 }} />
        <Secondary label="Weekly reviews" onPress={() => nav.push({ name: 'week' })} style={{ flex: 1 }} />
      </Row>

      <Card style={{ gap: 8 }}>
        <H2>Body measurements</H2>
        <Mu>Optional. Add weight or measurements to see them next to your training.</Mu>
        <Secondary label="Add a measurement" onPress={() => toast('Measurements are not in this prototype yet')} style={{ minHeight: 44, backgroundColor: C.bg, borderWidth: 0 }} />
      </Card>
    </TabScreen>
  );
}
