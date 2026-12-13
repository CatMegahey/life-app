import { Exercise, HabitType, Routine } from '../types';
import { C } from '../theme';

export const EXERCISES: Exercise[] = [
  { id: 'bp', name: 'Bench Press (Barbell)', muscle: 'Chest', equipment: 'Barbell', init: 'BP', howTo: 'Lower the bar to your mid-chest with elbows slightly tucked, then press up. Keep your feet planted.' },
  { id: 'ohp', name: 'Overhead Press (Barbell)', muscle: 'Shoulders', equipment: 'Barbell', init: 'OH', howTo: 'Brace your core and squeeze your glutes, press the bar straight up past your face, finish with it over your mid-foot.' },
  { id: 'inc', name: 'Incline Press (Dumbbell)', muscle: 'Chest', equipment: 'Dumbbell', init: 'ID', howTo: 'Set the bench to about 30 degrees. Lower the dumbbells to the sides of your upper chest and press them together over your shoulders.' },
  { id: 'lr', name: 'Lateral Raise (Dumbbell)', muscle: 'Shoulders', equipment: 'Dumbbell', init: 'LR', howTo: 'Raise the dumbbells out to your sides to shoulder height with a soft bend in the elbows. Lower slowly.' },
  { id: 'tp', name: 'Triceps Pushdown (Cable)', muscle: 'Arms', equipment: 'Cable', init: 'TP', howTo: 'Keep your elbows pinned to your sides and push the bar down until your arms are straight.' },
  { id: 'pu', name: 'Pull Up', muscle: 'Back', equipment: 'Bodyweight', init: 'PU', howTo: 'Start from a dead hang, pull your chest towards the bar, then lower all the way down.' },
  { id: 'row', name: 'Bent Over Row (Barbell)', muscle: 'Back', equipment: 'Barbell', init: 'RW', howTo: 'Hinge at the hips with a flat back and row the bar to your lower ribs.' },
  { id: 'lpd', name: 'Lat Pulldown (Cable)', muscle: 'Back', equipment: 'Cable', init: 'LP', howTo: 'Pull the bar to your upper chest, leading with your elbows, and control it back up.' },
  { id: 'curl', name: 'Biceps Curl (Dumbbell)', muscle: 'Arms', equipment: 'Dumbbell', init: 'BC', howTo: 'Curl the dumbbells up without swinging, then lower them slowly.' },
  { id: 'sq', name: 'Squat (Barbell)', muscle: 'Legs', equipment: 'Barbell', init: 'SQ', howTo: 'Sit down and back between your heels until your hips are below your knees, then drive up.' },
  { id: 'rdl', name: 'Romanian Deadlift (Barbell)', muscle: 'Legs', equipment: 'Barbell', init: 'RD', howTo: 'Push your hips back with soft knees, slide the bar down your thighs until you feel your hamstrings, then stand tall.' },
  { id: 'lp', name: 'Leg Press (Machine)', muscle: 'Legs', equipment: 'Machine', init: 'LG', howTo: 'Lower the sled until your knees reach about 90 degrees, then press through your whole foot.' },
  { id: 'calf', name: 'Calf Raise (Machine)', muscle: 'Legs', equipment: 'Machine', init: 'CR', howTo: 'Rise onto your toes as high as you can, pause, and lower into a full stretch.' },
  { id: 'plank', name: 'Plank', muscle: 'Core', equipment: 'Bodyweight', init: 'PL', howTo: 'Hold a straight line from head to heels with your elbows under your shoulders.' },
  { id: 'ps', name: 'Push Up', muscle: 'Chest', equipment: 'Bodyweight', init: 'PS', howTo: 'Hands just wider than your shoulders, lower your chest to the floor in one straight line, then press up.' },
  { id: 'pike', name: 'Pike Push Up', muscle: 'Shoulders', equipment: 'Bodyweight', init: 'PK', howTo: 'Hips high, lower the top of your head towards the floor between your hands, then press back up.' },
];

// Exercises that came in with an imported workout history and aren't in the built-in list.
let CUSTOM: Exercise[] = [];
export const setCustomExercises = (list: Exercise[]) => { CUSTOM = list; };
export const allExercises = () => [...EXERCISES, ...CUSTOM];
export const exerciseById = (id: string): Exercise =>
  allExercises().find((e) => e.id === id) ?? { id, name: id, muscle: 'Other', equipment: 'Machine', init: id.slice(0, 2).toUpperCase() };
export const isBodyweight = (id: string) => exerciseById(id).equipment === 'Bodyweight';

const s = (n: number, kg: number, reps: number) => Array.from({ length: n }, () => ({ kg, reps }));

export const ROUTINES: Routine[] = [
  {
    id: 'push', name: 'Push day', short: 'Pu', minutes: 55,
    exercises: [
      { exerciseId: 'bp', sets: [{ kg: 62.5, reps: 8 }, { kg: 62.5, reps: 8 }, { kg: 62.5, reps: 7 }] },
      { exerciseId: 'ohp', sets: [{ kg: 40, reps: 6 }, { kg: 40, reps: 6 }, { kg: 37.5, reps: 8 }] },
      { exerciseId: 'inc', sets: [{ kg: 22, reps: 9 }, { kg: 22, reps: 8 }] },
      { exerciseId: 'lr', sets: s(3, 10, 12) },
      { exerciseId: 'tp', sets: s(3, 25, 12) },
    ],
  },
  {
    id: 'pull', name: 'Pull day', short: 'Pl', minutes: 50,
    exercises: [
      { exerciseId: 'pu', sets: s(3, 0, 7) },
      { exerciseId: 'row', sets: s(3, 52.5, 8) },
      { exerciseId: 'lpd', sets: s(3, 50, 10) },
      { exerciseId: 'curl', sets: s(3, 12, 10) },
      { exerciseId: 'plank', sets: s(2, 0, 45) },
    ],
  },
  {
    id: 'legs', name: 'Legs day', short: 'Lg', minutes: 58,
    exercises: [
      { exerciseId: 'sq', sets: s(3, 95, 5) },
      { exerciseId: 'rdl', sets: s(3, 70, 8) },
      { exerciseId: 'lp', sets: s(3, 140, 10) },
      { exerciseId: 'calf', sets: s(3, 60, 12) },
      { exerciseId: 'plank', sets: s(2, 0, 45) },
    ],
  },
  {
    id: 'push10', name: 'Push, 10 min', short: '½', minutes: 10, floorOf: 'push',
    exercises: [
      { exerciseId: 'ps', sets: s(2, 0, 12) },
      { exerciseId: 'pike', sets: s(2, 0, 8) },
    ],
  },
  {
    id: 'pull10', name: 'Pull, 10 min', short: '½', minutes: 10, floorOf: 'pull',
    exercises: [
      { exerciseId: 'pu', sets: s(2, 0, 6) },
      { exerciseId: 'plank', sets: s(2, 0, 45) },
    ],
  },
  {
    id: 'legs10', name: 'Legs, 10 min', short: '½', minutes: 10, floorOf: 'legs',
    exercises: [
      { exerciseId: 'sq', sets: s(2, 0, 20) },
      { exerciseId: 'plank', sets: s(2, 0, 45) },
    ],
  },
];

export interface Milestone {
  day: number;
  label: string;
  text: string;
}

export interface Template {
  id: string;
  name: string;
  category: 'Training' | 'Challenges' | 'Quit' | 'Build';
  type: HabitType;
  kind: 'habit' | 'challenge';
  unit: string;
  goal: number;
  lengthDays?: number;
  meta: string;
  badge: string;
  blurb: string;
  sees: { big: string; text: string }[];
  milestones: Milestone[];
  baselineQ?: { key: 'maxSet' | 'perWeek' | 'costPerUnit'; label: string; value: string }[];
  slipNoun?: string;
  cleanLabel?: string;
  tint: string;
  /** honest flag for things the prototype can't do yet */
  later?: string;
}

export const ALCOHOL_TIMELINE: Milestone[] = [
  { day: 3, label: 'Day 3', text: 'Sleep usually starts to settle' },
  { day: 7, label: 'Week 1', text: 'Hydration and morning energy improve' },
  { day: 14, label: 'Week 2', text: 'Deeper sleep, often noticed in recovery between sessions' },
  { day: 30, label: 'Month 1', text: 'Liver fat and skin start to change' },
  { day: 90, label: 'Month 3', text: 'Blood pressure and weight often shift' },
  { day: 365, label: 'Year 1', text: 'Long-term risk keeps going down' },
];

export const TEMPLATES: Template[] = [
  {
    id: 'no-alcohol', name: 'No alcohol', category: 'Quit', type: 'quit', kind: 'habit', unit: 'drinks', goal: 0,
    meta: 'Money and calories saved', badge: 'Quit', tint: C.greenSoft, slipNoun: 'drink', cleanLabel: 'Alcohol-free',
    blurb: 'An open-ended quit habit. A slip is logged honestly and never wipes the clean days you have built.',
    sees: [{ big: '€', text: 'money kept, from what you used to spend' }, { big: 'kcal', text: 'calories not drunk' }, { big: 'days', text: 'clean days since you started, next to your streak' }],
    milestones: ALCOHOL_TIMELINE,
    baselineQ: [{ key: 'perWeek', label: 'Drinks a week', value: '12' }, { key: 'costPerUnit', label: 'Cost per drink (€)', value: '5.50' }],
  },
  {
    id: 'pushups-100', name: '100 push-ups a day', category: 'Challenges', type: 'target', kind: 'challenge', unit: 'push-ups', goal: 100, lengthDays: 30,
    meta: '30 days · logs from your workouts', badge: '100', tint: C.cream,
    blurb: 'Spread them over the day in as many sets as you need. Push-ups you log in a workout count automatically.',
    sees: [{ big: '3,000', text: 'push-ups by day 30, with your running total every day' }, { big: '7 → 5', text: 'sets needed for 100, tracked week by week' }, { big: '62/100', text: 'a short day logs as partial, never a failure' }],
    milestones: [
      { day: 7, label: 'Week 1', text: 'Soreness fades, form improves' },
      { day: 14, label: 'Week 2', text: 'Fewer sets needed' },
      { day: 28, label: 'Week 4', text: 'Re-test your max set' },
    ],
    baselineQ: [{ key: 'maxSet', label: 'Most push-ups you can do in one set', value: '20' }],
  },
  {
    id: 'steps-10k', name: '10,000 steps', category: 'Challenges', type: 'target', kind: 'challenge', unit: 'steps', goal: 10000, lengthDays: 30,
    meta: '30 days · from Apple Health later', badge: '10k', tint: C.lilac, later: 'Step counts will come from Apple Health in a later version. For now you type them in.',
    blurb: 'Walk 10,000 steps a day for 30 days. A lower day logs as partial.',
    sees: [{ big: '300k', text: 'steps by day 30' }, { big: '≈ 210 km', text: 'walked over the challenge' }, { big: '7,400', text: 'a lower day logs as partial, never a failure' }],
    milestones: [{ day: 7, label: 'Week 1', text: 'Walking becomes part of the day' }, { day: 30, label: 'Month 1', text: 'Resting heart rate often drops a little' }],
  },
  {
    id: 'no-sugar', name: 'No added sugar', category: 'Quit', type: 'quit', kind: 'habit', unit: 'times', goal: 0,
    meta: 'Days clean, cravings timeline', badge: 'Quit', tint: C.slipSoft, slipNoun: 'time', cleanLabel: 'Sugar-free',
    blurb: 'Cut added sugar. Fruit and dairy are fine. Slips are logged, never hidden.',
    sees: [{ big: 'days', text: 'clean days next to your current run' }, { big: 'timeline', text: 'what usually happens to cravings week by week' }],
    milestones: [{ day: 3, label: 'Day 3', text: 'Cravings usually peak' }, { day: 14, label: 'Week 2', text: 'Taste starts to recalibrate' }, { day: 30, label: 'Month 1', text: 'Energy dips after meals become rarer' }],
  },
  {
    id: 'quit-smoking', name: 'Quit smoking', category: 'Quit', type: 'quit', kind: 'habit', unit: 'cigarettes', goal: 0,
    meta: 'Money saved, body timeline', badge: 'Quit', tint: C.rest, slipNoun: 'cigarette', cleanLabel: 'Smoke-free',
    blurb: 'Stop smoking, with money kept and a body timeline backed by sources.',
    sees: [{ big: '€', text: 'money kept from packs not bought' }, { big: 'timeline', text: 'what changes in your body, and when' }],
    milestones: [{ day: 1, label: 'Day 1', text: 'Carbon monoxide levels drop' }, { day: 14, label: 'Week 2', text: 'Circulation improves' }, { day: 90, label: 'Month 3', text: 'Lung function improves' }],
    baselineQ: [{ key: 'perWeek', label: 'Cigarettes a week', value: '70' }, { key: 'costPerUnit', label: 'Cost per cigarette (€)', value: '0.45' }],
  },
  {
    id: 'meditate-10', name: 'Meditate 10 minutes', category: 'Build', type: 'build', kind: 'habit', unit: 'minutes', goal: 10,
    meta: 'Minutes per year', badge: 'Build', tint: C.lilac,
    blurb: 'Ten minutes a day. The app counts your minutes and tells you what they add up to.',
    sees: [{ big: '3,650', text: 'minutes a year at this pace' }, { big: 'streak', text: 'with misses kept honest, not hidden' }],
    milestones: [{ day: 7, label: 'Week 1', text: 'Sitting still gets easier' }, { day: 56, label: 'Week 8', text: 'Where most studies start to see effects' }],
  },
  {
    id: 'read-20', name: 'Read 20 minutes', category: 'Build', type: 'build', kind: 'habit', unit: 'minutes', goal: 20,
    meta: 'Pages and books per year', badge: 'Build', tint: C.lilac,
    blurb: 'Twenty minutes of reading a day, usually after dinner.',
    sees: [{ big: '≈ 12', text: 'books a year at this pace' }],
    milestones: [{ day: 30, label: 'Month 1', text: 'About one book finished' }],
  },
  {
    id: 'phone-22', name: 'Phone away by 22:00', category: 'Build', type: 'build', kind: 'habit', unit: 'times', goal: 1,
    meta: 'Evening reminder', badge: 'Build', tint: C.slipSoft,
    blurb: 'Put your phone away by 22:00 for better sleep.',
    sees: [{ big: 'sleep', text: 'compared with your training and mood notes later' }],
    milestones: [{ day: 14, label: 'Week 2', text: 'Falling asleep usually gets quicker' }],
  },
];

export const templateById = (id?: string) => TEMPLATES.find((t) => t.id === id);

export const PROGRAMS = [
  { id: 'ppl', badge: '3×', name: 'Push, Pull, Legs', meta: '3 days a week · intermediate' },
  { id: 'ul', badge: '4×', name: 'Upper, Lower', meta: '4 days a week · strength' },
];
