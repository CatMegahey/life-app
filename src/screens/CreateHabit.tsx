import React, { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { useStore } from '../store';
import { useNav } from '../nav';
import { C, F } from '../theme';
import { Card, DayPicker, Mu, Primary, Row, Screen, s as ks } from '../ui/kit';
import { fmtInt } from '../engine';

const TYPES = [['quit', 'Quit', 'avoid it'], ['build', 'Build', 'do it'], ['target', 'Target', 'reach a number']] as const;
const UNITS = ['times', 'reps', 'minutes', 'pages', 'euros'];
const GOAL = { quit: ['Allowed per day', '0'], build: ['Times per day', '1'], target: ['Daily target', '100'] } as const;

export default function CreateHabit() {
  const { actions } = useStore();
  const nav = useNav();
  const [name, setName] = useState('No takeaway on weekdays');
  const [type, setType] = useState<'quit' | 'build' | 'target'>('quit');
  const [unit, setUnit] = useState('times');
  const [goal, setGoal] = useState<string>(GOAL.quit[1]);
  const [days, setDays] = useState([1, 1, 1, 1, 1, 0, 0]);
  const [vpd, setVpd] = useState('15');
  const perWeek = days.filter(Boolean).length;
  const value = parseFloat(vpd.replace(',', '.')) || 0;

  const create = () => {
    actions.createHabit({ name, type, unit, goal: parseFloat(goal) || 0, schedule: days, valuePerDay: value || undefined });
    nav.home('today');
  };

  return (
    <Screen title="Create your own" footer={<Primary label="Create habit" onPress={create} disabled={!name.trim() || !perWeek} />}>
      <View>
        <Text style={ks.label}>Name</Text>
        <TextInput value={name} onChangeText={setName} style={ks.input} accessibilityLabel="Name" />
      </View>
      <View>
        <Text style={ks.label}>Type</Text>
        <Row gap={8}>
          {TYPES.map(([id, n, meta]) => (
            <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected: type === id }} onPress={() => { setType(id); setGoal(GOAL[id][1]); }}
              style={{ flex: 1, minHeight: 60, borderRadius: 14, padding: 10, justifyContent: 'center', backgroundColor: type === id ? C.green : C.surface, borderWidth: 1.5, borderColor: type === id ? C.green : C.line }}>
              <Text style={{ fontFamily: F.semi, fontSize: 15, color: type === id ? '#FFFFFF' : C.ink }}>{n}</Text>
              <Text style={{ fontFamily: F.body, fontSize: 12, color: type === id ? C.greenInk2 : C.muted }}>{meta}</Text>
            </Pressable>
          ))}
        </Row>
      </View>
      <View>
        <Text style={ks.label}>Unit</Text>
        <Row gap={6} style={{ flexWrap: 'wrap' }}>
          {UNITS.map((u) => (
            <Pressable key={u} accessibilityRole="button" accessibilityState={{ selected: unit === u }} onPress={() => setUnit(u)}
              style={{ paddingHorizontal: 14, minHeight: 36, borderRadius: 18, justifyContent: 'center', backgroundColor: unit === u ? C.ink : C.surface }}>
              <Text style={{ fontFamily: F.semi, fontSize: 13, color: unit === u ? '#FFFFFF' : C.ink }}>{u}</Text>
            </Pressable>
          ))}
        </Row>
      </View>
      <View>
        <Text style={ks.label}>{GOAL[type][0]}</Text>
        <TextInput value={goal} onChangeText={setGoal} keyboardType="decimal-pad" style={ks.input} accessibilityLabel={GOAL[type][0]} />
      </View>
      <View>
        <Text style={ks.label}>Schedule</Text>
        <DayPicker days={days} onToggle={(i) => setDays(days.map((d, j) => (j === i ? (d ? 0 : 1) : d)))} />
        <Mu style={{ marginTop: 6 }}>{perWeek} day{perWeek === 1 ? '' : 's'} a week</Mu>
      </View>
      <Card style={{ gap: 8 }}>
        <Text style={ks.label}>Value per day <Text style={{ fontFamily: F.body, color: C.muted }}>(optional, €)</Text></Text>
        <TextInput value={vpd} onChangeText={setVpd} keyboardType="decimal-pad" style={ks.input} accessibilityLabel="Value per day in euros" />
        <Mu>{value ? `Each successful day adds this to “money saved”. ${perWeek} days a week ≈ €${fmtInt(value * perWeek * 52)} a year.` : 'Leave empty if money isn\'t the point.'}</Mu>
      </Card>
    </Screen>
  );
}
