import { AppState, Habit, Log, Workout, WorkoutSet } from '../types';
import { C } from '../theme';
import { addDays, DEMO_TODAY, range, weekday } from '../dates';
import { ROUTINES } from './catalog';

export const STATE_VERSION = 3;

export const DEFAULT_WHY = 'I want to feel strong again and sleep properly.';

const sets = (exerciseId: string, list: [number, number][]): WorkoutSet[] => list.map(([kg, reps]) => ({ exerciseId, kg, reps }));

let wid = 0;
const w = (date: string, routineId: string, durationMin: number, s: WorkoutSet[], source: Workout['source'] = 'freeweight', mood?: Workout['mood']): Workout => {
  const r = ROUTINES.find((x) => x.id === routineId)!;
  return { id: 'w' + ++wid, date, routineId, name: r.name, durationMin, partial: !!r.floorOf, sets: s, source, mood };
};

const push = (date: string, bp: number, ohp: number, inc: number, lr: number, tp: number, min: number, last?: boolean) =>
  w(date, 'push', min, [
    ...sets('bp', [[bp, 8], [bp, 8], [bp, 7]]),
    ...(last ? sets('ohp', [[ohp, 6], [ohp, 6], [ohp - 2.5, 8]]) : sets('ohp', [[ohp, 6], [ohp, 6], [ohp, 5]])),
    ...(last ? sets('inc', [[inc, 10], [inc, 9]]) : sets('inc', [[inc, 9], [inc, 8]])),
    ...sets('lr', [[lr, 12], [lr, 12], [lr, 10]]),
    ...sets('tp', [[tp, 12], [tp, 12], [tp, 11]]),
  ]);

const pull = (date: string, row: number, lpd: number, curl: number, puReps: number, min: number) =>
  w(date, 'pull', min, [
    ...sets('pu', [[0, puReps], [0, puReps], [0, puReps - 1]]),
    ...sets('row', [[row, 8], [row, 8], [row, 7]]),
    ...sets('lpd', [[lpd, 10], [lpd, 10], [lpd, 9]]),
    ...sets('curl', [[curl, 10], [curl, 10], [curl, 8]]),
    ...sets('plank', [[0, 45], [0, 40]]),
  ]);

const legs = (date: string, sq: number, rdl: number, lp: number, calf: number, min: number) =>
  w(date, 'legs', min, [
    ...sets('sq', [[sq, 5], [sq, 5], [sq, 5]]),
    ...sets('rdl', [[rdl, 8], [rdl, 8], [rdl, 8]]),
    ...sets('lp', [[lp, 10], [lp, 10], [lp, 10]]),
    ...sets('calf', [[calf, 12], [calf, 12], [calf, 12]]),
    ...sets('plank', [[0, 45], [0, 45]]),
  ]);

/** 41 workouts imported from Freeweight: an irregular 2-a-week stretch, then 6 straight weeks of 3. */
export function seedWorkouts(): Workout[] {
  wid = 0;
  const out: Workout[] = [];
  // 14 Aug, then Tuesdays and Thursdays from 18 Aug to 29 Oct: 23 sessions, never 3 in a week.
  out.push(push('2026-08-14', 45, 30, 14, 6, 17.5, 47));
  let i = 0;
  for (let mon = '2026-08-17'; mon <= '2026-10-26'; mon = addDays(mon, 7), i++) {
    const p = Math.min(i, 10) / 10;
    const r = (a: number, b: number, step = 2.5) => Math.round((a + (b - a) * p) / step) * step;
    out.push(push(addDays(mon, 1), r(45, 55), r(30, 35), r(14, 18, 2), r(6, 8, 1), r(17.5, 22.5), 50 + (i % 4)));
    out.push(legs(addDays(mon, 3), r(65, 85), r(50, 62.5), r(100, 125, 5), r(40, 55, 5), 52 + (i % 3)));
  }
  // Six full weeks of Push Monday, Pull Wednesday, Legs Friday, with three 10-minute days.
  const block: [string, number, number, number, number, number][] = [
    // monday, bench, ohp, incline, lateral, pushdown
    ['2026-11-02', 55, 35, 18, 8, 22.5],
    ['2026-11-09', 57.5, 35, 18, 8, 22.5],
    ['2026-11-16', 57.5, 37.5, 20, 8, 22.5],
    ['2026-11-23', 60, 37.5, 20, 10, 25],
    ['2026-11-30', 60, 37.5, 20, 10, 25],
    ['2026-12-07', 60, 37.5, 20, 10, 25],
  ];
  const legsKg = [85, 87.5, 90, 92.5, 95, 92.5];
  block.forEach(([mon, bp, ohp, inc, lr, tp], k) => {
    out.push(push(mon, bp, ohp, inc, lr, tp, [54, 51, 53, 52, 55, 51][k], k === 5));
    const wed = addDays(mon, 2);
    if (wed === '2026-11-18') out.push(w(wed, 'pull10', 8, [...sets('pu', [[0, 6], [0, 5]]), ...sets('plank', [[0, 45], [0, 40]])]));
    else if (wed === '2026-11-25') out.push(w(wed, 'pull10', 9, [...sets('pu', [[0, 7], [0, 6]]), ...sets('plank', [[0, 45], [0, 45]])]));
    else if (wed === '2026-12-09') out.push(w(wed, 'push10', 6, [...sets('ps', [[0, 12], [0, 10]]), ...sets('pike', [[0, 8], [0, 8]])], 'freeweight', 'Drained'));
    else out.push(pull(wed, 45 + k * 1.5, 42.5 + k * 1.5, 10 + (k > 2 ? 2 : 0), 6 + (k > 3 ? 1 : 0), 48 + (k % 3)));
    const fri = addDays(mon, 4);
    out.push(legs(fri, legsKg[k], 62.5 + k * 1.5, 130 + k * 2, 55 + k, 56 + (k % 3)));
  });
  return out.map((x) => ({ ...x, sets: x.sets.map((s) => ({ ...s, kg: Math.round(s.kg * 2) / 2 })) }));
}

export const HABIT_TRAIN = (startDate: string, trainDays: number[]): Habit => ({
  id: 'train', name: `Train ${trainDays.filter(Boolean).length}× a week`, type: 'training', kind: 'habit', unit: 'sessions',
  goal: trainDays.filter(Boolean).length, schedule: trainDays, startDate, baseline: {}, tint: C.greenSoft, status: 'active',
});

export function demoHabits(): Habit[] {
  return [
    HABIT_TRAIN('2026-11-02', [1, 0, 1, 0, 1, 0, 0]),
    {
      id: 'alc', templateId: 'no-alcohol', name: 'No alcohol', type: 'quit', kind: 'habit', unit: 'drinks', goal: 0,
      schedule: [1, 1, 1, 1, 1, 1, 1], startDate: '2026-11-03', baseline: { perWeek: 12, costPerUnit: 5.5, kcalPerUnit: 200 },
      tint: C.greenSoft, slipNoun: 'drink', cleanLabel: 'Alcohol-free', status: 'active',
    },
    {
      id: 'read', templateId: 'read-20', name: 'Read 20 minutes', type: 'build', kind: 'habit', unit: 'minutes', goal: 20,
      schedule: [1, 1, 1, 1, 1, 1, 1], startDate: '2026-10-19', baseline: {}, tint: C.lilac, meta: 'Usually after dinner', status: 'active',
    },
    {
      id: 'phone', templateId: 'phone-22', name: 'Phone away by 22:00', type: 'build', kind: 'habit', unit: 'times', goal: 1,
      schedule: [1, 1, 1, 1, 1, 1, 1], startDate: '2026-12-02', baseline: {}, tint: C.slipSoft, meta: 'Reminder at 21:45', status: 'active',
    },
  ];
}

export function demoLogs(workouts: Workout[]): Log[] {
  const yesterday = addDays(DEMO_TODAY, -1);
  const logs: Log[] = [];
  // Training: every workout since the habit started logged itself.
  workouts.filter((x) => x.date >= '2026-11-02').forEach((x) =>
    logs.push({ habitId: 'train', date: x.date, result: x.partial ? 'partial' : 'success', source: 'workout', mood: x.mood }));
  // No alcohol: clean every evening except a slip on Tuesday 8 December.
  range('2026-11-03', yesterday).forEach((d) => {
    if (d === '2026-12-08') logs.push({ habitId: 'alc', date: d, result: 'slip', value: 3, note: 'Leaving drinks after work', source: 'manual' });
    else logs.push({ habitId: 'alc', date: d, result: 'success', value: 0, source: 'manual' });
  });
  // Reading: misses mostly on Fridays.
  const readMiss = new Set(['2026-10-23', '2026-10-30', '2026-11-06', '2026-11-14', '2026-11-18', '2026-11-20', '2026-11-22', '2026-11-27', '2026-12-01', '2026-12-04']);
  range('2026-10-19', yesterday).forEach((d) => {
    if (!readMiss.has(d)) logs.push({ habitId: 'read', date: d, result: 'success', value: 20, source: 'manual' });
  });
  // Phone away: new and still wobbly.
  ['2026-12-02', '2026-12-04', '2026-12-07', '2026-12-10', '2026-12-12', '2026-12-13'].forEach((d) =>
    logs.push({ habitId: 'phone', date: d, result: 'success', value: 1, source: 'manual' }));
  return logs;
}

export const DEFAULT_SETTINGS = { allowFloor: true, restSec: 90, messageTime: '08:00', trainDays: [1, 0, 1, 0, 1, 0, 0], split: 'ppl' as const };

export function demoState(): AppState {
  const workouts = seedWorkouts();
  return {
    version: STATE_VERSION, onboarded: true, demo: true, why: DEFAULT_WHY,
    habits: demoHabits(), logs: demoLogs(workouts), workouts, routines: ROUTINES,
    settings: { ...DEFAULT_SETTINGS },
  };
}

/** Before onboarding: nothing yet. */
export function emptyState(): AppState {
  return {
    version: STATE_VERSION, onboarded: false, demo: false, why: DEFAULT_WHY,
    habits: [], logs: [], workouts: [], routines: ROUTINES, settings: { ...DEFAULT_SETTINGS },
  };
}

export const isWeekday = (d: string, flags: number[]) => !!flags[weekday(d)];
