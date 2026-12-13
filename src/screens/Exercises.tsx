import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F, shadow } from '../theme';
import { Mu, Row, Screen, Secondary, s as ks } from '../ui/kit';
import { useToast } from '../ui/Toast';
import { allExercises } from '../data/catalog';

const MUSCLES = ['All', 'Chest', 'Back', 'Shoulders', 'Legs', 'Arms', 'Core', 'Other'];

export default function Exercises() {
  const { state } = useStore();
  const nav = useNav();
  const toast = useToast();
  const [m, setM] = useState('All');
  const [q, setQ] = useState('');
  const sessions = (id: string) => state.workouts.filter((w) => w.sets.some((x) => x.exerciseId === id)).length;
  const EXERCISES = allExercises();
  const items = EXERCISES.filter((x) => (m === 'All' || x.muscle === m) && x.name.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sessions(b.id) - sessions(a.id));

  return (
    <Screen title="Exercise library" footer={<Secondary label="Create a custom exercise" onPress={() => toast('Custom exercises are not in this prototype yet')} />}>
      <TextInput value={q} onChangeText={setQ} placeholder={`Search ${EXERCISES.length} exercises`} placeholderTextColor={C.muted} style={ks.input} accessibilityLabel="Search exercises" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {MUSCLES.map((n) => (
          <Pressable key={n} accessibilityRole="button" accessibilityState={{ selected: n === m }} onPress={() => setM(n)}
            style={{ paddingHorizontal: 14, minHeight: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: n === m ? C.ink : C.surface }}>
            <Text style={{ fontFamily: F.semi, fontSize: 13, color: n === m ? '#FFFFFF' : C.ink }}>{n}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={{ gap: 8 }}>
        {items.map((x) => (
          <Pressable key={x.id} accessibilityRole="link" onPress={() => nav.push({ name: 'exercise', params: { id: x.id } })}
            style={[{ backgroundColor: C.surface, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }, shadow]}>
            <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: C.greenSoft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.displayBold, fontSize: 13, color: C.green }}>{x.init}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: C.ink }}>{x.name}</Text>
              <Mu>{x.muscle} · {x.equipment} · {sessions(x.id)} sessions</Mu>
            </View>
          </Pressable>
        ))}
        {!items.length ? <Mu>No exercises match.</Mu> : null}
      </View>
    </Screen>
  );
}
