import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState as RNAppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActiveWorkout, AppState, Baseline, Exercise, Habit, HabitType, Log, Mood, Settings, Workout } from './types';
import { demoState, emptyState, HABIT_TRAIN, STATE_VERSION } from './data/seed';
import { setCustomExercises, templateById } from './data/catalog';
import { floorOf, localToday, previousFor, routineById, setToday, TODAY } from './engine';
import { DEMO_TODAY } from './dates';
import { addDays } from './dates';
import { C } from './theme';

// Your own data and the demo story live under separate keys, so looking at the demo never touches your log.
const KEY_REAL = 'steady-state';
const KEY_DEMO = 'steady-demo';
const KEY_MODE = 'steady-mode';
const keyFor = (s: AppState) => (s.demo ? KEY_DEMO : KEY_REAL);

export const BACKUP_KIND = 'steady-backup';

/** A full routine counts as a success once two thirds of its sets are ticked. The 10-minute version is always partial. */
export const SUCCESS_SHARE = 2 / 3;

export interface OnboardingChoices {
  picks: string[];
  imported: Workout[];
  importedExercises: Exercise[];
  trainDays: number[];
  split: Settings['split'];
  allowFloor: boolean;
  why: string;
  messageTime: string;
  drinksPerWeek: number;
  costPerDrink: number;
}

export interface CustomHabitInput {
  name: string;
  type: Exclude<HabitType, 'training'>;
  unit: string;
  goal: number;
  schedule: number[];
  valuePerDay?: number;
}

const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : String(n));

function makeActive(s: AppState, routineId: string): ActiveWorkout {
  const r = routineById(s, routineId);
  return {
    routineId,
    name: r.name,
    floor: !!r.floorOf,
    startedAt: Date.now(),
    exercises: r.exercises.map((ex) => {
      const prev = previousFor(s, ex.exerciseId);
      return {
        exerciseId: ex.exerciseId,
        // Start from what you lifted last time, falling back to the routine's plan.
        sets: ex.sets.map((set, i) => ({
          kg: (prev[i]?.kg ?? set.kg) ? fmtNum(prev[i]?.kg ?? set.kg) : '',
          reps: String(prev[i]?.reps ?? set.reps),
          prev: prev[i] ? (prev[i].kg ? `${fmtNum(prev[i].kg)} kg × ${prev[i].reps}` : `${prev[i].reps} reps`) : '–',
          done: false,
        })),
      };
    }),
  };
}

function upsertLog(logs: Log[], log: Log) {
  return [...logs.filter((l) => !(l.habitId === log.habitId && l.date === log.date)), log];
}

function useStoreValue() {
  const [state, setState] = useState<AppState | null>(null);
  const loaded = useRef(false);

  useEffect(() => {
    (async () => {
      const read = async (k: string) => {
        const raw = await AsyncStorage.getItem(k);
        const p = raw ? (JSON.parse(raw) as AppState) : null;
        return p && p.version === STATE_VERSION ? p : null;
      };
      let mode = await AsyncStorage.getItem(KEY_MODE);
      let real = await read(KEY_REAL);
      // Earlier builds kept the demo under the main key: move it aside so your own data starts clean.
      if (real?.demo) {
        await AsyncStorage.setItem(KEY_DEMO, JSON.stringify(real));
        await AsyncStorage.removeItem(KEY_REAL);
        real = null;
        mode = 'demo';
      }
      if (mode === 'demo') setState((await read(KEY_DEMO)) ?? demoState());
      else setState(real ?? emptyState());
    })()
      .catch(() => setState(emptyState()))
      .finally(() => { loaded.current = true; });
  }, []);

  useEffect(() => {
    if (!state || !loaded.current) return;
    const t = setTimeout(() => {
      AsyncStorage.setItem(keyFor(state), JSON.stringify(state)).catch(() => {});
      AsyncStorage.setItem(KEY_MODE, state.demo ? 'demo' : 'real').catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [state]);

  // Follow the real calendar: re-render when the date changes or the app comes back to the front.
  const [, setDay] = useState(localToday());
  useEffect(() => {
    const check = () => setDay(localToday());
    const t = setInterval(check, 30000);
    const sub = RNAppState.addEventListener('change', (st) => { if (st === 'active') check(); });
    return () => { clearInterval(t); sub.remove(); };
  }, []);
  if (state) {
    setToday(state.demo ? DEMO_TODAY : localToday());
    setCustomExercises(state.customExercises ?? []);
  }

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => (s ? fn(s) : s)), []);

  const actions = useMemo(() => ({
    /** Look at the demo story. Your own data is saved first and stays untouched. */
    loadDemo: async () => {
      setState((s) => {
        if (s && !s.demo) AsyncStorage.setItem(KEY_REAL, JSON.stringify(s)).catch(() => {});
        return s;
      });
      const raw = await AsyncStorage.getItem(KEY_DEMO).catch(() => null);
      const saved = raw ? (JSON.parse(raw) as AppState) : null;
      setState(saved && saved.version === STATE_VERSION ? saved : demoState());
    },
    resetDemo: () => setState(demoState()),
    /** Leave the demo and come back to your own data. */
    exitDemo: async () => {
      setState((s) => {
        if (s?.demo) AsyncStorage.setItem(KEY_DEMO, JSON.stringify(s)).catch(() => {});
        return s;
      });
      const raw = await AsyncStorage.getItem(KEY_REAL).catch(() => null);
      const saved = raw ? (JSON.parse(raw) as AppState) : null;
      setState(saved && saved.version === STATE_VERSION ? saved : emptyState());
    },
    /** Wipe your own data and go back to the welcome screen. */
    startOver: () => { AsyncStorage.removeItem(KEY_REAL).catch(() => {}); setState(emptyState()); },

    backupJson: (s: AppState) => JSON.stringify({ kind: BACKUP_KIND, exportedAt: new Date().toISOString(), state: { ...s, active: undefined } }, null, 1),
    /** Replace your own data with a backup file's. Throws with a readable message if the file is wrong. */
    restoreBackup: (text: string) => {
      let parsed: any;
      try { parsed = JSON.parse(text); } catch { throw new Error("This file isn't a Steady backup."); }
      const st = parsed?.kind === BACKUP_KIND ? parsed.state : null;
      if (!st || !Array.isArray(st.habits) || !Array.isArray(st.logs) || !Array.isArray(st.workouts)) throw new Error("This file isn't a Steady backup.");
      const next: AppState = { ...emptyState(), ...st, version: STATE_VERSION, demo: false, onboarded: true, active: undefined, routines: st.routines?.length ? st.routines : emptyState().routines };
      AsyncStorage.setItem(KEY_REAL, JSON.stringify(next)).catch(() => {});
      setState(next);
      return { habits: next.habits.length, workouts: next.workouts.length };
    },
    /** Add workouts from a Freeweight, Hevy or Strong CSV. */
    addImportedWorkouts: (workouts: Workout[], exercises: Exercise[]) => update((s) => ({
      ...s,
      workouts: [...s.workouts, ...workouts],
      customExercises: [...(s.customExercises ?? []), ...exercises.filter((e) => !(s.customExercises ?? []).some((x) => x.id === e.id))],
    })),

    finishOnboarding: (c: OnboardingChoices) => update((s) => {
      const habits: Habit[] = [];
      const start = TODAY;
      if (c.picks.includes('train')) habits.push(HABIT_TRAIN(start, c.trainDays));
      c.picks.filter((p) => p !== 'train').forEach((id) => {
        const t = templateById(id);
        if (!t) return;
        const baseline: Baseline = id === 'no-alcohol' ? { perWeek: c.drinksPerWeek, costPerUnit: c.costPerDrink, kcalPerUnit: 200 } : id === 'pushups-100' ? { maxSet: 20 } : {};
        habits.push({
          id: id === 'no-alcohol' ? 'alc' : id, templateId: id, name: t.name, type: t.type, kind: t.kind, unit: t.unit, goal: t.goal,
          schedule: [1, 1, 1, 1, 1, 1, 1], startDate: start, lengthDays: t.lengthDays, baseline, tint: t.tint,
          slipNoun: t.slipNoun, cleanLabel: t.cleanLabel, status: 'active',
        });
      });
      return {
        ...s, onboarded: true, demo: false, why: c.why.trim() || s.why, habits, logs: [],
        workouts: c.imported,
        customExercises: c.importedExercises,
        settings: { ...s.settings, trainDays: c.trainDays, split: c.split, allowFloor: c.allowFloor, messageTime: c.messageTime },
      };
    }),

    /** One tap on Today: mark the day done, or undo it. */
    toggleToday: (habitId: string) => update((s) => {
      const h = s.habits.find((x) => x.id === habitId)!;
      const existing = s.logs.find((l) => l.habitId === habitId && l.date === TODAY);
      if (existing && existing.result !== 'slip') return { ...s, logs: s.logs.filter((l) => l !== existing) };
      return { ...s, logs: upsertLog(s.logs, { habitId, date: TODAY, result: 'success', value: h.type === 'quit' ? 0 : h.goal, source: 'manual' }) };
    }),

    saveLog: (log: Log) => update((s) => ({ ...s, logs: upsertLog(s.logs, log) })),
    clearLog: (habitId: string, date: string) => update((s) => ({ ...s, logs: s.logs.filter((l) => !(l.habitId === habitId && l.date === date)) })),

    startWorkout: (routineId: string) => update((s) => ({ ...s, active: makeActive(s, routineId) })),
    startFloor: (routineId: string) => update((s) => ({ ...s, active: makeActive(s, floorOf(s, routineId)?.id ?? routineId) })),

    editSet: (ex: number, set: number, patch: { kg?: string; reps?: string }) => update((s) => {
      if (!s.active) return s;
      const exercises = s.active.exercises.map((e, i) => i !== ex ? e : { ...e, sets: e.sets.map((x, j) => (j === set ? { ...x, ...patch } : x)) });
      return { ...s, active: { ...s.active, exercises } };
    }),

    toggleSet: (ex: number, set: number) => update((s) => {
      if (!s.active) return s;
      let nowDone = false;
      const exercises = s.active.exercises.map((e, i) => i !== ex ? e : {
        ...e, sets: e.sets.map((x, j) => { if (j !== set) return x; nowDone = !x.done; return { ...x, done: !x.done }; }),
      });
      return { ...s, active: { ...s.active, exercises, restEndsAt: nowDone ? Date.now() + s.settings.restSec * 1000 : s.active.restEndsAt } };
    }),

    skipRest: () => update((s) => (s.active ? { ...s, active: { ...s.active, restEndsAt: undefined } } : s)),

    discardWorkout: () => update((s) => ({ ...s, active: undefined })),

    /** The core loop: a finished workout logs the training habit (and any push-up challenge) by itself. */
    finishWorkout: () => update((s) => {
      const a = s.active;
      if (!a) return s;
      const all = a.exercises.flatMap((e) => e.sets.map((x) => ({ ...x, exerciseId: e.exerciseId })));
      const done = all.filter((x) => x.done);
      const partial = a.floor || done.length < all.length * SUCCESS_SHARE;
      const id = 'w' + Date.now();
      const w: Workout = {
        id, date: TODAY, routineId: a.routineId, name: a.name,
        durationMin: Math.max(1, Math.round((Date.now() - a.startedAt) / 60000)),
        partial, source: 'steady',
        sets: done.map((x) => ({ exerciseId: x.exerciseId, kg: parseFloat(x.kg.replace(',', '.')) || 0, reps: parseInt(x.reps, 10) || 0 })),
      };
      let logs = s.logs;
      const train = s.habits.find((h) => h.type === 'training');
      if (train) {
        const prev = logs.find((l) => l.habitId === train.id && l.date === TODAY);
        // Two sessions on one day: a success wins over a partial.
        const result = prev?.result === 'success' || !partial ? 'success' : 'partial';
        logs = upsertLog(logs, { habitId: train.id, date: TODAY, result, source: 'workout' });
      }
      const pushHabit = s.habits.find((h) => h.templateId === 'pushups-100' && h.startDate <= TODAY);
      const pushReps = w.sets.filter((x) => x.exerciseId === 'ps').reduce((acc, x) => acc + x.reps, 0);
      if (pushHabit && pushReps) {
        const prev = logs.find((l) => l.habitId === pushHabit.id && l.date === TODAY);
        const value = (prev?.value ?? 0) + pushReps;
        logs = upsertLog(logs, { habitId: pushHabit.id, date: TODAY, value, result: value >= pushHabit.goal ? 'success' : 'partial', source: 'workout' });
      }
      return { ...s, workouts: [...s.workouts, w], logs, active: undefined, lastFinishedId: id };
    }),

    setWorkoutMood: (id: string, mood: Mood) => update((s) => ({
      ...s,
      workouts: s.workouts.map((w) => (w.id === id ? { ...w, mood } : w)),
      logs: s.logs.map((l) => (l.source === 'workout' && l.date === TODAY && s.habits.find((h) => h.id === l.habitId)?.type === 'training' ? { ...l, mood } : l)),
    })),

    addFromTemplate: (templateId: string, baseline: Baseline, startTomorrow: boolean) => update((s) => {
      const t = templateById(templateId)!;
      const h: Habit = {
        id: templateId + '-' + Date.now(), templateId, name: t.name, type: t.type, kind: t.kind, unit: t.unit, goal: t.goal,
        schedule: [1, 1, 1, 1, 1, 1, 1], startDate: startTomorrow ? addDays(TODAY, 1) : TODAY, lengthDays: t.lengthDays,
        baseline: t.id === 'no-alcohol' ? { kcalPerUnit: 200, ...baseline } : baseline, tint: t.tint,
        slipNoun: t.slipNoun, cleanLabel: t.cleanLabel, status: 'active',
      };
      return { ...s, habits: [...s.habits, h] };
    }),

    createHabit: (c: CustomHabitInput) => update((s) => {
      const h: Habit = {
        id: 'custom-' + Date.now(), name: c.name.trim() || 'My habit', type: c.type, kind: 'habit', unit: c.unit, goal: c.goal,
        schedule: c.schedule, startDate: TODAY, baseline: c.valuePerDay ? { valuePerDay: c.valuePerDay } : {},
        tint: c.type === 'quit' ? C.slipSoft : c.type === 'target' ? C.cream : C.lilac,
        slipNoun: c.type === 'quit' ? c.unit.replace(/s$/, '') : undefined, cleanLabel: c.type === 'quit' ? 'Kept to it' : undefined,
        status: 'active',
      };
      return { ...s, habits: [...s.habits, h] };
    }),

    updateSettings: (patch: Partial<Settings>) => update((s) => {
      const settings = { ...s.settings, ...patch };
      const habits = patch.trainDays
        ? s.habits.map((h) => (h.type === 'training' ? { ...h, schedule: patch.trainDays!, goal: patch.trainDays!.filter(Boolean).length, name: `Train ${patch.trainDays!.filter(Boolean).length}× a week` } : h))
        : s.habits;
      return { ...s, settings, habits };
    }),
    setWhy: (why: string) => update((s) => ({ ...s, why })),
    setBaseline: (habitId: string, baseline: Baseline) => update((s) => ({ ...s, habits: s.habits.map((h) => (h.id === habitId ? { ...h, baseline: { ...h.baseline, ...baseline } } : h)) })),
  }), [update]);

  return { state, actions };
}

type Store = { state: AppState; actions: ReturnType<typeof useStoreValue>['actions'] };
const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, fallback }: { children: React.ReactNode; fallback: React.ReactNode }) {
  const { state, actions } = useStoreValue();
  const value = useMemo(() => (state ? { state, actions } : null), [state, actions]);
  if (!value) return <>{fallback}</>;
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore outside StoreProvider');
  return v;
}
