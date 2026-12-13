import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { useStore } from '../store';
import { C, F } from '../theme';
import { Card, H2, Mu, Row, Screen, Stat, T } from '../ui/kit';
import { exerciseById, isBodyweight } from '../data/catalog';
import { exerciseHistory, fmtKg, TODAY } from '../engine';
import { fmtLong, fmtShort } from '../dates';

export default function ExerciseDetail({ id }: { id: string }) {
  const { state } = useStore();
  const [k, setK] = useState<'e1' | 'kg' | 'vol' | 'reps'>(isBodyweight(id) ? 'reps' : 'e1');
  const ex = exerciseById(id);
  const hist = exerciseHistory(state, id);
  const bw = isBodyweight(id);
  const timed = id === 'plank';
  const recent = hist.slice(-8);

  const best = (f: (h: (typeof hist)[number]) => number) => Math.max(0, ...hist.map(f));
  const bestE1 = best((h) => h.e1rm);
  const lastBestDate = hist.find((h) => h.e1rm === bestE1)?.w.date;

  const series = recent.map((h) => (k === 'e1' ? h.e1rm : k === 'kg' ? h.heaviest : k === 'vol' ? h.volume : h.mostReps));
  const unit = { e1: ' kg est. 1RM', kg: ' kg heaviest', vol: ' kg volume', reps: timed ? ' sec best' : ' reps best' }[k];
  const lo = Math.min(...series), hi = Math.max(...series);
  const y = (n: number) => Math.round(112 - ((n - lo) / (hi - lo || 1)) * 96);
  const pts = series.map((n, i) => [Math.round(8 + (i * 304) / Math.max(1, series.length - 1)), y(n)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  const segs: [typeof k, string][] = bw ? [['reps', timed ? 'Longest' : 'Most reps']] : [['e1', 'Est. 1RM'], ['kg', 'Heaviest'], ['vol', 'Volume']];

  return (
    <Screen over={`${ex.muscle} · ${ex.equipment} · ${hist.length} sessions`} title={ex.name}>
      {hist.length ? (
        <>
          {bw ? (
            <Row gap={10}>
              <Stat big={String(best((h) => h.mostReps))} label={timed ? 'Longest hold (sec)' : 'Most reps in a set'} />
              <Stat big={String(hist.length)} label="Sessions" />
            </Row>
          ) : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              <Stat style={{ minWidth: '45%' }} big={`${Math.round(bestE1)} kg`} label={`Best est. 1 rep max${lastBestDate === TODAY ? ' · new' : ''}`} />
              <Stat style={{ minWidth: '45%' }} big={`${fmtKg(best((h) => h.heaviest))} kg`} label="Heaviest weight" />
              <Stat style={{ minWidth: '45%' }} big={`${fmtKg(Math.max(0, ...hist.flatMap((h) => h.sets.map((s) => s.kg * s.reps))))} kg`} label="Best set volume" />
              <Stat style={{ minWidth: '45%' }} big={String(best((h) => h.mostReps))} label="Most reps in a set" />
            </View>
          )}

          {series.length > 1 ? (
            <Card style={{ gap: 10 }}>
              {segs.length > 1 ? (
                <View style={{ flexDirection: 'row', backgroundColor: C.bg, borderRadius: 12, padding: 3 }}>
                  {segs.map(([key, name]) => (
                    <Pressable key={key} accessibilityRole="button" accessibilityState={{ selected: k === key }} onPress={() => setK(key)}
                      style={{ flex: 1, minHeight: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: k === key ? C.surface : 'transparent' }}>
                      <Text style={{ fontFamily: F.semi, fontSize: 13, color: C.ink }}>{name}</Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}
              <View accessible accessibilityRole="image" accessibilityLabel={`${ex.name} trend, ${fmtKg(series[0])} to ${fmtKg(series[series.length - 1])}${unit}`}>
                <Svg viewBox="0 0 320 130" width="100%" height={130}>
                  <Line x1={0} y1={124} x2={320} y2={124} stroke={C.line} />
                  <Path d={line + ' L312 124 L8 124 Z'} fill={C.green} opacity={0.1} />
                  <Path d={line} fill="none" stroke={C.green} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                  <Circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={5} fill={C.amber} stroke={C.green} strokeWidth={2} />
                </Svg>
              </View>
              <Row style={{ justifyContent: 'space-between' }}>
                <Mu>{fmtShort(recent[0].w.date)}</Mu>
                <T style={{ fontFamily: F.semi }}>{fmtKg(Math.round(series[series.length - 1] * 10) / 10)}{unit}</T>
                <Mu>{fmtShort(recent[recent.length - 1].w.date)}</Mu>
              </Row>
            </Card>
          ) : null}
        </>
      ) : <Card><T>You haven't done this one yet.</T></Card>}

      {ex.howTo ? (
        <View style={{ backgroundColor: C.greenSoft, borderRadius: 20, padding: 16 }}>
          <T style={{ fontSize: 14, lineHeight: 21 }}><Text style={{ fontFamily: F.bold }}>How to: </Text>{ex.howTo}</T>
        </View>
      ) : null}

      {hist.length ? <H2>History</H2> : null}
      {hist.slice(-5).reverse().map((h) => (
        <Card key={h.w.id} style={{ gap: 4 }}>
          <T style={{ fontFamily: F.semi }}>{fmtLong(h.w.date)} <Text style={{ fontFamily: F.body, color: C.muted }}>· {h.w.name}</Text></T>
          <Mu>{h.sets.map((s) => (s.kg ? `${fmtKg(s.kg)} kg × ${s.reps}` : `${s.reps}${timed ? ' sec' : ' reps'}`)).join(' · ')}</Mu>
        </Card>
      ))}
    </Screen>
  );
}
