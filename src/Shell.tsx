import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Route, Tab, useNav } from './nav';
import { useStore } from './store';
import { C, F } from './theme';
import { Icon } from './ui/Icon';
import Today from './screens/Today';
import Train from './screens/Train';
import Discover from './screens/Discover';
import Progress from './screens/Progress';
import HabitDetail from './screens/HabitDetail';
import TrainingDetail from './screens/TrainingDetail';
import Workout from './screens/Workout';
import WorkoutDone from './screens/WorkoutDone';
import WorkoutDetail from './screens/WorkoutDetail';
import WeekSummary from './screens/WeekSummary';
import Exercises from './screens/Exercises';
import ExerciseDetail from './screens/ExerciseDetail';
import TemplatePreview from './screens/TemplatePreview';
import CreateHabit from './screens/CreateHabit';
import Settings from './screens/Settings';
import LogSheet from './screens/LogSheet';
import { PickHabits, TrainingSetup, Welcome, Why } from './screens/Onboarding';

const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'train', label: 'Train' },
  { id: 'discover', label: 'Discover' },
  { id: 'progress', label: 'Progress' },
];

function renderRoute(r: Route) {
  switch (r.name) {
    case 'welcome': return <Welcome />;
    case 'pickHabits': return <PickHabits />;
    case 'trainingSetup': return <TrainingSetup editing={r.params?.editing} />;
    case 'why': return <Why editing={r.params?.editing} />;
    case 'habit': return <HabitDetail id={r.params.id} />;
    case 'training': return <TrainingDetail />;
    case 'workout': return <Workout />;
    case 'workoutDone': return <WorkoutDone id={r.params?.id} />;
    case 'workoutDetail': return <WorkoutDetail id={r.params.id} />;
    case 'week': return <WeekSummary />;
    case 'exercises': return <Exercises />;
    case 'exercise': return <ExerciseDetail id={r.params.id} />;
    case 'template': return <TemplatePreview id={r.params.id} />;
    case 'create': return <CreateHabit />;
    case 'settings': return <Settings />;
  }
}

/** Each pushed screen slides in from the right over the one below, which stays mounted. */
function Layer({ children, animate }: { children: React.ReactNode; animate: boolean }) {
  const x = useRef(new Animated.Value(animate ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: 0, duration: 220, useNativeDriver: true }).start();
  }, [x]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: C.bg, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, 400] }) }] }]}>
      {children}
    </Animated.View>
  );
}

export default function Shell() {
  const nav = useNav();
  const { state } = useStore();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {state.onboarded ? (
        <View style={{ flex: 1 }}>
          <View style={{ flex: 1 }}>
            {nav.tab === 'today' && <Today />}
            {nav.tab === 'train' && <Train />}
            {nav.tab === 'discover' && <Discover />}
            {nav.tab === 'progress' && <Progress />}
          </View>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.line, backgroundColor: C.surface, paddingTop: 4, paddingHorizontal: 8, paddingBottom: Math.max(insets.bottom, 12) }}>
            {TABS.map((t) => {
              const on = nav.tab === t.id;
              const color = on ? C.green : C.muted;
              return (
                <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => nav.setTab(t.id)}
                  style={{ flex: 1, alignItems: 'center', gap: 3, paddingTop: 8, paddingBottom: 6 }}>
                  <Icon name={t.id} color={color} />
                  <Text style={{ fontFamily: F.semi, fontSize: 11, color }}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
      {(!state.onboarded && !nav.stack.length ? [{ name: 'welcome' } as Route] : nav.stack).map((r, i) => (
        <Layer key={i + r.name} animate={i > 0 || state.onboarded}>{renderRoute(r)}</Layer>
      ))}
      <LogSheet />
    </View>
  );
}
