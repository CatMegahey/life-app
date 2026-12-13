import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F, shadow } from '../theme';
import { Avatar, H1, H2, Mu, Row, Secondary, TabScreen, TextButton } from '../ui/kit';
import { fmtInt, nextUp, records, sortedWorkouts, TODAY, volume } from '../engine';
import { fmtLong, WEEKDAYS, weekday } from '../dates';

export default function Train() {
  const { state, actions } = useStore();
  const nav = useNav();
  const next = nextUp(state);
  const recs = records(state);
  const history = sortedWorkouts(state).slice(0, 8);
  const start = (id: string) => {
    if (!state.active) actions.startWorkout(id);
    nav.push({ name: 'workout' });
  };
  const routines = state.routines.filter((r) => !r.floorOf || r.id === 'push10');

  return (
    <TabScreen>
      <Row style={{ justifyContent: 'space-between' }}>
        <H1>Train</H1>
        <Avatar onPress={() => nav.push({ name: 'settings' })} />
      </Row>

      {state.active ? (
        <Pressable accessibilityRole="button" onPress={() => nav.push({ name: 'workout' })} style={nextCard}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk }}>In progress</Text>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: '#FFFFFF' }}>{state.active.name}</Text>
          </View>
          <View style={pill}><Text style={{ fontFamily: F.bold, color: C.ink }}>Resume</Text></View>
        </Pressable>
      ) : next ? (
        <Pressable accessibilityRole="button" onPress={() => start(next.routine.id)} style={nextCard}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.greenInk }}>Next up · {next.date === TODAY ? 'today' : WEEKDAYS[weekday(next.date)]}</Text>
            <Text style={{ fontFamily: F.display, fontSize: 22, color: '#FFFFFF' }}>{next.routine.name}</Text>
          </View>
          <View style={pill}><Text style={{ fontFamily: F.bold, color: C.ink }}>Start</Text></View>
        </Pressable>
      ) : null}

      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Routines</H2>
        <TextButton label="Edit schedule" onPress={() => nav.push({ name: 'trainingSetup', params: { editing: true } })} />
      </Row>
      <View style={{ gap: 10 }}>
        {routines.map((r) => (
          <View key={r.id} style={[{ backgroundColor: C.surface, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
            <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: r.floorOf ? C.cream : C.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.displayBold, color: C.green }}>{r.short}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{r.name}</Text>
              <Mu>{r.floorOf ? 'Floor version · counts as partial' : `${r.exercises.length} exercises · about ${r.minutes} min`}</Mu>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={`Start ${r.name}`} disabled={!!state.active} onPress={() => start(r.id)}
              style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 12, backgroundColor: C.bg, justifyContent: 'center', opacity: state.active ? 0.4 : 1 }}>
              <Text style={{ fontFamily: F.semi, color: C.green }}>Start</Text>
            </Pressable>
          </View>
        ))}
      </View>

      <Row gap={10}>
        <Secondary label="Exercise library" onPress={() => nav.push({ name: 'exercises' })} style={{ flex: 1 }} />
        <Secondary label="Programs" onPress={() => nav.setTab('discover')} style={{ flex: 1 }} />
      </Row>

      <H2>History</H2>
      {history.length ? (
        <View style={{ gap: 10 }}>
          {history.map((w) => {
            const pr = recs.filter((r) => r.date === w.date).length;
            return (
              <Pressable key={w.id} accessibilityRole="link" onPress={() => nav.push({ name: 'workoutDetail', params: { id: w.id } })}
                style={[{ backgroundColor: C.surface, borderRadius: 20, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{w.name}</Text>
                  <Mu>{fmtLong(w.date)}</Mu>
                </View>
                <Text style={{ fontFamily: F.medium, fontSize: 13, color: C.muted, textAlign: 'right' }}>
                  {w.durationMin} min{'\n'}{w.partial ? 'partial' : pr ? `${pr} record${pr > 1 ? 's' : ''}` : `${fmtInt(volume(w))} kg`}
                </Text>
              </Pressable>
            );
          })}
          <Mu style={{ textAlign: 'center' }}>{state.workouts.length} workouts in total</Mu>
        </View>
      ) : <Mu>No workouts yet. Your first one shows up here.</Mu>}
    </TabScreen>
  );
}

const nextCard = { backgroundColor: C.green, borderRadius: 22, padding: 18, flexDirection: 'row' as const, alignItems: 'center' as const, gap: 12 };
const pill = { backgroundColor: C.amber, borderRadius: 12, paddingHorizontal: 16, minHeight: 44, justifyContent: 'center' as const };
