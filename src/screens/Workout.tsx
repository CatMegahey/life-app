import React, { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { BackButton, Mu, TextButton } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { exerciseById, isBodyweight } from '../data/catalog';
import { sortedWorkouts } from '../engine';

const clock = (ms: number) => {
  const sec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
};

const COLS = { set: 36, kg: 64, reps: 52, ck: 44 };

export default function Workout() {
  const { state, actions } = useStore();
  const nav = useNav();
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const a = state.active;
  if (!a) return null;
  const all = a.exercises.flatMap((e) => e.sets);
  const done = all.filter((x) => x.done).length;
  const last = sortedWorkouts(state).find((w) => w.routineId === a.routineId);
  const resting = a.restEndsAt && a.restEndsAt > now;

  const finish = () => {
    if (done === 0) {
      Alert.alert('Nothing ticked yet', 'Tick the sets you did, or discard this workout.', [
        { text: 'Keep going', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => { actions.discardWorkout(); nav.pop(); } },
      ]);
      return;
    }
    actions.finishWorkout();
    nav.replace({ name: 'workoutDone' });
  };
  const discard = () => Alert.alert('Discard this workout?', 'Nothing gets logged, and your habit stays as it was.', [
    { text: 'Keep it', style: 'cancel' },
    { text: 'Discard', style: 'destructive', onPress: () => { actions.discardWorkout(); nav.pop(); } },
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: C.surface, paddingTop: insets.top }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderColor: C.line }}>
        <BackButton icon="down" label="Minimise workout" bg={C.bg} />
        <Text accessibilityLabel={`Elapsed ${clock(now - a.startedAt)}`} style={{ flex: 1, textAlign: 'center', fontFamily: F.display, fontSize: 20, color: C.ink }}>{clock(now - a.startedAt)}</Text>
        <Pressable accessibilityRole="button" onPress={finish} style={{ minHeight: 44, paddingHorizontal: 18, borderRadius: 12, backgroundColor: C.green, justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontFamily: F.bold, fontSize: 15 }}>Finish</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, gap: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View>
          <Text style={{ fontFamily: F.display, fontSize: 26, color: C.ink }}>{a.floor ? `${a.name.replace(', 10 min', ' day')} · 10-min version` : a.name}</Text>
          <Mu style={{ fontSize: 14, marginTop: 4 }}>{done} of {all.length} sets · {a.floor ? 'counts as partial' : last ? `last time: ${last.durationMin} min` : 'first time'}</Mu>
        </View>

        {a.exercises.map((ex, i) => {
          const info = exerciseById(ex.exerciseId);
          const bw = isBodyweight(ex.exerciseId);
          const timed = ex.exerciseId === 'plank';
          return (
            <View key={ex.exerciseId + i} style={{ gap: 6 }}>
              <Pressable onPress={() => nav.push({ name: 'exercise', params: { id: ex.exerciseId } })} accessibilityRole="link">
                <Text style={{ fontFamily: F.display, fontSize: 17, color: C.green }}>{info.name}</Text>
              </Pressable>
              <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 4 }}>
                <Text style={[hd, { width: COLS.set }]}>Set</Text>
                <Text style={[hd, { flex: 1 }]}>Previous</Text>
                <Text style={[hd, { width: COLS.kg, textAlign: 'center' }]}>{bw ? '+kg' : 'kg'}</Text>
                <Text style={[hd, { width: COLS.reps, textAlign: 'center' }]}>{timed ? 'Sec' : 'Reps'}</Text>
                <View style={{ width: COLS.ck }} />
              </View>
              {ex.sets.map((st, j) => (
                <View key={j} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', backgroundColor: st.done ? C.greenSoft : 'transparent', borderRadius: 12, paddingVertical: 3, paddingHorizontal: 4 }}>
                  <Text style={{ width: COLS.set, textAlign: 'center', fontFamily: F.bold, color: C.ink }}>{j + 1}</Text>
                  <Text style={{ flex: 1, fontFamily: F.body, fontSize: 14, color: C.muted }} numberOfLines={1}>{st.prev}</Text>
                  <TextInput accessibilityLabel={`Weight, set ${j + 1} of ${info.name}`} value={st.kg} placeholder="–" placeholderTextColor={C.muted}
                    onChangeText={(v) => actions.editSet(i, j, { kg: v })} keyboardType="decimal-pad" selectTextOnFocus
                    style={[cell, { width: COLS.kg, backgroundColor: st.done ? 'transparent' : C.bg }]} />
                  <TextInput accessibilityLabel={`Reps, set ${j + 1} of ${info.name}`} value={st.reps}
                    onChangeText={(v) => actions.editSet(i, j, { reps: v })} keyboardType="number-pad" selectTextOnFocus
                    style={[cell, { width: COLS.reps, backgroundColor: st.done ? 'transparent' : C.bg }]} />
                  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: st.done }} accessibilityLabel={`Set ${j + 1} of ${info.name}`}
                    onPress={() => actions.toggleSet(i, j)}
                    style={{ width: COLS.ck, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: st.done ? C.green : C.line }}>
                    <Icon name="check" color={st.done ? '#FFFFFF' : C.muted} stroke={3} />
                  </Pressable>
                </View>
              ))}
            </View>
          );
        })}
        <TextButton label="Discard workout" onPress={discard} textStyle={{ color: C.slip }} style={{ alignSelf: 'center' }} />
      </ScrollView>

      {resting ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.dark, paddingTop: 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 14 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.body, fontSize: 12, color: '#CFD4D1' }}>Rest</Text>
            <Text style={{ fontFamily: F.displayBold, fontSize: 26, color: '#FFFFFF' }}>{clock(a.restEndsAt! - now)}</Text>
          </View>
          <Pressable accessibilityRole="button" onPress={actions.skipRest} style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.12)', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontFamily: F.semi }}>Skip rest</Text>
          </Pressable>
        </View>
      ) : done > 0 && done < all.length ? (
        <View style={{ backgroundColor: C.dark, paddingTop: 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 14 }}>
          <Text style={{ fontFamily: F.body, fontSize: 13, color: '#CFD4D1' }}>Tick a set and the rest timer starts on its own</Text>
        </View>
      ) : null}
    </View>
  );
}

const hd = { fontFamily: F.bold, fontSize: 12, color: C.muted } as const;
const cell = { minHeight: 38, borderRadius: 10, textAlign: 'center', fontFamily: F.semi, fontSize: 15, color: C.ink, paddingVertical: 6 } as const;
