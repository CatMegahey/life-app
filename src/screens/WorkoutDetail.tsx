import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Card, Mu, Pill, Row, Screen, Stat, T } from '../ui/kit';
import { exerciseById } from '../data/catalog';
import { cleanEveningBefore, fmtInt, fmtKg, records, volume } from '../engine';
import { fmtLong } from '../dates';

export default function WorkoutDetail({ id }: { id: string }) {
  const { state } = useStore();
  const nav = useNav();
  const w = state.workouts.find((x) => x.id === id);
  if (!w) return null;
  const ids = Array.from(new Set(w.sets.map((s) => s.exerciseId)));
  const prs = records(state).filter((r) => r.date === w.date);
  const clean = cleanEveningBefore(state, w.date);

  return (
    <Screen over={fmtLong(w.date) + (w.source === 'freeweight' ? ' · from Freeweight' : '')} title={w.name}
      right={<Pill label={w.partial ? 'Partial' : 'Done'} bg={w.partial ? C.cream : C.greenSoft} ink={w.partial ? C.eyebrow : C.green} />}>
      <Row gap={10}>
        <Stat big={`${w.durationMin} min`} label="duration" />
        <Stat big={`${fmtInt(volume(w))} kg`} label="volume" />
        <Stat big={String(prs.length)} label={prs.length === 1 ? 'record' : 'records'} />
      </Row>
      {clean !== undefined ? <Mu>{clean ? 'The evening before was alcohol-free.' : 'The evening before had a slip logged.'}{w.mood ? ` You felt ${w.mood.toLowerCase()}.` : ''}</Mu> : null}
      {ids.map((exId) => {
        const sets = w.sets.filter((s) => s.exerciseId === exId);
        return (
          <Card key={exId} style={{ gap: 6 }}>
            <Pressable accessibilityRole="link" onPress={() => nav.push({ name: 'exercise', params: { id: exId } })}>
              <Text style={{ fontFamily: F.display, fontSize: 17, color: C.green }}>{exerciseById(exId).name}</Text>
            </Pressable>
            {sets.map((s, i) => (
              <Row key={i} style={{ justifyContent: 'space-between' }}>
                <Mu>Set {i + 1}</Mu>
                <T style={{ fontFamily: F.semi }}>{s.kg ? `${fmtKg(s.kg)} kg × ${s.reps}` : `${s.reps} ${exId === 'plank' ? 'sec' : 'reps'}`}</T>
              </Row>
            ))}
            {prs.some((p) => p.exerciseId === exId) ? <Text style={{ fontFamily: F.bold, fontSize: 13, color: C.eyebrow }}>Personal record</Text> : null}
          </Card>
        );
      })}
      <View />
    </Screen>
  );
}
