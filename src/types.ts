export type HabitType = 'training' | 'quit' | 'build' | 'target';
export type Result = 'success' | 'partial' | 'slip' | 'skipped';
export type Mood = 'Drained' | 'OK' | 'Strong';

export interface Baseline {
  /** quit habits: units per week before starting (e.g. 12 drinks) */
  perWeek?: number;
  /** quit habits: cost per unit in euros */
  costPerUnit?: number;
  /** quit habits: kcal per unit */
  kcalPerUnit?: number;
  /** target habits: most reps in one set at the start */
  maxSet?: number;
  /** custom habits: money value of a successful day */
  valuePerDay?: number;
}

export interface Habit {
  id: string;
  templateId?: string;
  name: string;
  type: HabitType;
  kind: 'habit' | 'challenge';
  unit: string;
  /** training: sessions per week. quit: allowed per day. build: times per day. target: daily number. */
  goal: number;
  /** Mon..Sun flags for when the habit is due */
  schedule: number[];
  startDate: string;
  lengthDays?: number;
  baseline: Baseline;
  tint: string;
  meta?: string;
  /** what the slip button calls one unit, e.g. "drink" */
  slipNoun?: string;
  cleanLabel?: string;
  status: 'active' | 'paused' | 'completed';
}

export interface Log {
  habitId: string;
  date: string;
  result: Result;
  value?: number;
  note?: string;
  mood?: Mood;
  source: 'workout' | 'manual';
}

export interface WorkoutSet {
  exerciseId: string;
  kg: number;
  reps: number;
}

export interface Workout {
  id: string;
  date: string;
  routineId: string;
  name: string;
  durationMin: number;
  partial: boolean;
  sets: WorkoutSet[];
  mood?: Mood;
  source: 'freeweight' | 'steady' | 'import';
}

export interface RoutineExercise {
  exerciseId: string;
  sets: { kg: number; reps: number }[];
}

export interface Routine {
  id: string;
  name: string;
  short: string;
  /** the 10-minute floor version of another routine */
  floorOf?: string;
  minutes: number;
  exercises: RoutineExercise[];
}

export interface Exercise {
  id: string;
  name: string;
  muscle: 'Chest' | 'Back' | 'Shoulders' | 'Legs' | 'Arms' | 'Core' | 'Other';
  equipment: 'Barbell' | 'Dumbbell' | 'Bodyweight' | 'Cable' | 'Machine';
  init: string;
  howTo?: string;
}

export interface ActiveSet {
  kg: string;
  reps: string;
  prev: string;
  done: boolean;
}

export interface ActiveWorkout {
  routineId: string;
  name: string;
  floor: boolean;
  startedAt: number;
  exercises: { exerciseId: string; sets: ActiveSet[] }[];
  restEndsAt?: number;
}

export interface Settings {
  allowFloor: boolean;
  restSec: number;
  messageTime: string;
  /** Mon..Sun training days */
  trainDays: number[];
  split: 'ppl' | 'ul' | 'fb';
}

export interface AppState {
  version: number;
  onboarded: boolean;
  demo: boolean;
  why: string;
  habits: Habit[];
  logs: Log[];
  workouts: Workout[];
  routines: Routine[];
  customExercises?: Exercise[];
  settings: Settings;
  active?: ActiveWorkout;
  /** the workout just finished, for the summary screen */
  lastFinishedId?: string;
}
