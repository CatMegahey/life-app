// Derived numbers. Nothing here is stored: every screen reads the same logs and workouts.
import { AppState, Habit, Log, Workout } from './types';
import { addDays, DEMO_TODAY, diffDays, range, weekStart, weekday, fmtShort } from './dates';
import { ALCOHOL_TIMELINE, isBodyweight, templateById, ROUTINES } from './data/catalog';

/** The day the app is on. Your own data follows the real calendar; the demo stays on Monday 14 December. */
export let TODAY = DEMO_TODAY;
export function setToday(d: string) { TODAY = d; }
export function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------- formatting ----------
export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-GB');
export const fmtKg = (n: number) => (Math.round(n * 10) / 10).toLocaleString('en-GB');
export const fmtEuro = (n: number) => '€' + fmtInt(n);
export const fmtK = (n: number) => (n >= 10000 ? Math.round(n / 1000) + 'k' : fmtInt(n));

// ---------- logs ----------
export const logsFor = (s: AppState, habitId: string) => s.logs.filter((l) => l.habitId === habitId);
export const logOn = (s: AppState, habitId: string, date: string): Log | undefined =>
  s.logs.find((l) => l.habitId === habitId && l.date === date);

const isDue = (h: Habit, d: string) => !!h.schedule[weekday(d)];
const counts = (l?: Log) => !!l && (l.result === 'success' || l.result === 'partial');

/** Streak for daily habits. Today only extends it, it never breaks it, because the day isn't over. */
export function dayStreak(s: AppState, h: Habit): number {
  let n = 0;
  const today = logOn(s, h.id, TODAY);
  if (counts(today)) n++;
  if (today?.result === 'slip') return 0;
  for (let d = addDays(TODAY, -1); d >= h.startDate; d = addDays(d, -1)) {
    if (!isDue(h, d)) continue;
    const l = logOn(s, h.id, d);
    if (l?.result === 'skipped') continue;
    if (!counts(l)) break;
    n++;
  }
  return n;
}

export function successDays(s: AppState, h: Habit) {
  return logsFor(s, h.id).filter((l) => l.result === 'success' || l.result === 'partial').length;
}

export function slips(s: AppState, h: Habit) {
  return logsFor(s, h.id).filter((l) => l.result === 'slip');
}

/** Share of due days in the last 30 that counted. Partial days count. */
export function rate30(s: AppState, h: Habit) {
  if (h.type === 'training') {
    const weeks = trainingWeeks(s, 5).slice(0, 4);
    const hit = weeks.reduce((a, w) => a + Math.min(w.count, h.goal), 0);
    return { pct: Math.round((hit / (h.goal * weeks.length || 1)) * 100), due: 0, done: 0 };
  }
  const from = [addDays(TODAY, -30), h.startDate].sort()[1];
  const days = range(from, addDays(TODAY, -1)).filter((d) => isDue(h, d));
  const done = days.filter((d) => counts(logOn(s, h.id, d))).length;
  return { pct: days.length ? Math.round((done / days.length) * 100) : 0, due: days.length, done };
}

export function mostMissedWeekday(s: AppState, h: Habit) {
  const from = [addDays(TODAY, -42), h.startDate].sort()[1];
  const miss = [0, 0, 0, 0, 0, 0, 0];
  range(from, addDays(TODAY, -1)).forEach((d) => { if (isDue(h, d) && !counts(logOn(s, h.id, d))) miss[weekday(d)]++; });
  const max = Math.max(...miss);
  if (max < 2) return undefined;
  return ['Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays', 'Sundays'][miss.indexOf(max)];
}

// ---------- quit habits ----------
export function quitNumbers(s: AppState, h: Habit) {
  const clean = logsFor(s, h.id).filter((l) => l.result === 'success').length;
  const b = h.baseline;
  const perDay = (b.perWeek ?? 0) / 7;
  return {
    clean,
    streak: dayStreak(s, h),
    slips: slips(s, h),
    money: perDay * (b.costPerUnit ?? 0) * clean + (b.valuePerDay ?? 0) * clean,
    avoided: Math.round(perDay * clean),
    kcal: perDay * (b.kcalPerUnit ?? 0) * clean,
    daysSinceStart: diffDays(TODAY, h.startDate) + 1,
  };
}

export function timelineFor(h: Habit) {
  return templateById(h.templateId)?.milestones ?? (h.templateId === 'no-alcohol' ? ALCOHOL_TIMELINE : []);
}

/** Milestones are keyed to clean days, so a slip pauses the timeline instead of restarting it. */
export function nextMilestone(s: AppState, h: Habit) {
  const n = h.type === 'quit' ? quitNumbers(s, h).clean : successDays(s, h);
  const m = timelineFor(h).find((x) => x.day > n);
  return m ? { ...m, inDays: m.day - n } : undefined;
}

// ---------- target habits ----------
export function targetNumbers(s: AppState, h: Habit) {
  const logs = logsFor(s, h.id);
  const total = logs.reduce((a, l) => a + (l.value ?? 0), 0);
  const day = diffDays(TODAY, h.startDate) + 1;
  const len = h.lengthDays ?? 30;
  const avg = day > 0 ? total / Math.max(1, Math.min(day, logs.length || 1)) : 0;
  return {
    today: logOn(s, h.id, TODAY)?.value ?? 0,
    total,
    day,
    len,
    partials: logs.filter((l) => l.result === 'partial').length,
    projection: Math.round(total + avg * Math.max(0, len - day)),
    started: day >= 1,
  };
}

// ---------- training ----------
export const volume = (w: Workout) => w.sets.reduce((a, x) => a + (isBodyweight(x.exerciseId) ? 0 : x.kg * x.reps), 0);
export const repsOf = (w: Workout) => w.sets.reduce((a, x) => a + x.reps, 0);
/** Brzycki estimate, only trusted up to 10 reps. */
export const e1rm = (kg: number, reps: number) => (reps > 10 || kg <= 0 ? 0 : (kg * 36) / (37 - reps));
export const bestE1rm = (w: Workout, exerciseId: string) => Math.max(0, ...w.sets.filter((x) => x.exerciseId === exerciseId).map((x) => e1rm(x.kg, x.reps)));

export const sortedWorkouts = (s: AppState) => [...s.workouts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id, 'en', { numeric: true })));

export function trainingWeeks(s: AppState, n: number) {
  const out: { start: string; count: number; partial: number; volume: number }[] = [];
  for (let i = 0; i < n; i++) {
    const start = addDays(weekStart(TODAY), -7 * i);
    const end = addDays(start, 6);
    const ws = s.workouts.filter((w) => w.date >= start && w.date <= end);
    out.push({ start, count: ws.length, partial: ws.filter((w) => w.partial).length, volume: ws.reduce((a, w) => a + volume(w), 0) });
  }
  return out; // newest first
}

/** Weeks in a row that hit the goal. The current week only adds, it can't break the streak. */
export function weekStreak(s: AppState, goal: number) {
  const weeks = trainingWeeks(s, 60);
  let n = weeks[0].count >= goal ? 1 : 0;
  for (let i = 1; i < weeks.length; i++) {
    if (weeks[i].count >= goal) n++;
    else break;
  }
  return n;
}

export function sessionsThisWeek(s: AppState) {
  return trainingWeeks(s, 1)[0];
}

export function routinesForDays(s: AppState) {
  const ids = s.settings.split === 'fb' ? ['push'] : s.settings.split === 'ul' ? ['push', 'legs'] : ['push', 'pull', 'legs'];
  const map: Record<number, string> = {};
  let k = 0;
  s.settings.trainDays.forEach((on, day) => { if (on) map[day] = ids[k++ % ids.length]; });
  return map; // weekday -> routine id
}

export const routineById = (s: AppState, id: string) => s.routines.find((r) => r.id === id) ?? ROUTINES.find((r) => r.id === id)!;
export const floorOf = (s: AppState, routineId: string) => s.routines.find((r) => r.floorOf === routineId);

export function todaysRoutine(s: AppState) {
  const id = routinesForDays(s)[weekday(TODAY)];
  return id ? routineById(s, id) : undefined;
}

/** The plan for this week: each scheduled day, and the workout that covered it if any. */
export function weekPlan(s: AppState) {
  const map = routinesForDays(s);
  const start = weekStart(TODAY);
  const ws = s.workouts.filter((w) => w.date >= start && w.date <= addDays(start, 6));
  return Object.keys(map).map(Number).sort().map((day) => {
    const date = addDays(start, day);
    const r = routineById(s, map[day]);
    const done = ws.find((w) => w.date === date);
    return { day, date, routine: r, done };
  });
}

export function nextUp(s: AppState) {
  const plan = weekPlan(s);
  const open = plan.find((p) => !p.done && p.date >= TODAY);
  if (open) return open;
  const map = routinesForDays(s);
  const first = Object.keys(map).map(Number).sort()[0];
  if (first === undefined) return undefined;
  return { day: first, date: addDays(weekStart(TODAY), 7 + first), routine: routineById(s, map[first]), done: undefined };
}

export function previousFor(s: AppState, exerciseId: string) {
  const w = sortedWorkouts(s).find((x) => x.sets.some((y) => y.exerciseId === exerciseId));
  return w ? w.sets.filter((y) => y.exerciseId === exerciseId) : [];
}

/** A new estimated max only counts as a record when it beats the old one by a real margin, not by rounding. */
export const RECORD_STEP = 2;

/** Records: each time a lift's estimated max beat everything before it. */
export function records(s: AppState) {
  const best: Record<string, number> = {};
  const out: { exerciseId: string; date: string; value: number; kind: 'e1rm' }[] = [];
  [...s.workouts].sort((a, b) => (a.date < b.date ? -1 : 1)).forEach((w) => {
    const ids = Array.from(new Set(w.sets.map((x) => x.exerciseId)));
    ids.forEach((id) => {
      const v = bestE1rm(w, id);
      if (!v) return;
      if (best[id] !== undefined && v >= best[id] + RECORD_STEP) out.push({ exerciseId: id, date: w.date, value: v, kind: 'e1rm' });
      best[id] = Math.max(best[id] ?? 0, v);
    });
  });
  return out.reverse();
}

export function exerciseHistory(s: AppState, exerciseId: string) {
  return [...s.workouts]
    .filter((w) => w.sets.some((x) => x.exerciseId === exerciseId))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .map((w) => {
      const ss = w.sets.filter((x) => x.exerciseId === exerciseId);
      return {
        w,
        sets: ss,
        e1rm: bestE1rm(w, exerciseId),
        heaviest: Math.max(...ss.map((x) => x.kg)),
        volume: ss.reduce((a, x) => a + x.kg * x.reps, 0),
        mostReps: Math.max(...ss.map((x) => x.reps)),
      };
    });
}

// ---------- across habits ----------
const alcHabit = (s: AppState) => s.habits.find((h) => h.type === 'quit' && h.templateId === 'no-alcohol');

/** Was the evening before this date logged clean? undefined when we don't know. */
export function cleanEveningBefore(s: AppState, date: string) {
  const h = alcHabit(s);
  if (!h) return undefined;
  const l = logOn(s, h.id, addDays(date, -1));
  if (!l) return undefined;
  return l.result === 'success';
}

/** Weekly volume in weeks with zero drinks against weeks with a slip. */
export function volumeVsDrinks(s: AppState) {
  const h = alcHabit(s);
  if (!h) return undefined;
  const weeks = trainingWeeks(s, 12).slice(1).filter((w) => w.start >= weekStart(h.startDate) && w.start >= h.startDate);
  const withSlip = weeks.filter((w) => range(w.start, addDays(w.start, 6)).some((d) => logOn(s, h.id, d)?.result === 'slip'));
  const clean = weeks.filter((w) => !withSlip.includes(w));
  if (!withSlip.length || !clean.length) return undefined;
  const avg = (xs: typeof weeks) => xs.reduce((a, w) => a + w.volume, 0) / xs.length / 1000;
  return { clean: avg(clean), slip: avg(withSlip), weeks: weeks.length };
}

/** The pattern card on the weekly review, written from last week's logs. */
export function weekPattern(s: AppState, weekStartDate: string) {
  const ws = s.workouts.filter((w) => w.date >= weekStartDate && w.date <= addDays(weekStartDate, 6));
  const full = ws.filter((w) => !w.partial);
  const fullClean = full.filter((w) => cleanEveningBefore(s, w.date) === true);
  const partialAfterSlip = ws.filter((w) => w.partial && cleanEveningBefore(s, w.date) === false);
  const parts: string[] = [];
  if (full.length && fullClean.length === full.length) parts.push(`${full.length === 2 ? 'Both' : full.length === 1 ? 'Your' : 'All ' + full.length} full session${full.length === 1 ? '' : 's'} came after alcohol-free evenings.`);
  partialAfterSlip.forEach((w) => parts.push(`${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][weekday(w.date)]}, after a night out, became the 10-min version.`));
  if (!parts.length) return undefined;
  return parts.join(' ');
}

// ---------- the daily message ----------
export function dailyMessage(s: AppState) {
  const alc = alcHabit(s);
  const train = s.habits.find((h) => h.type === 'training');
  const r = todaysRoutine(s);
  const trainedToday = s.workouts.some((w) => w.date === TODAY);
  const wk = sessionsThisWeek(s);
  if (alc && train) {
    const q = quitNumbers(s, alc);
    const days = q.streak;
    if (trainedToday) {
      const bench = exerciseHistory(s, 'bp');
      const atStart = bench.find((x) => x.w.date >= train.startDate);
      const up = atStart ? Math.max(...bench.map((x) => x.heaviest)) - atStart.heaviest : 0;
      const nth = ['first', 'second', 'third', 'fourth', 'fifth'][Math.max(0, wk.count - 1)] ?? 'next';
      return `Day ${days} alcohol-free, and the ${nth} session of the week is in.${up > 0 ? ` Your bench is up ${fmtKg(up)} kg since you started.` : ''}`;
    }
    const v = volumeVsDrinks(s);
    if (r && v && v.clean > v.slip && days > 0) return `Your best lifts this month came after alcohol-free evenings. You go into ${r.name} ${days} day${days === 1 ? '' : 's'} clean.`;
    const m = nextMilestone(s, alc);
    if (m) return `${m.label} alcohol-free is ${m.inDays} day${m.inDays === 1 ? '' : 's'} away. ${m.text}.`;
  }
  if (alc) {
    const q = quitNumbers(s, alc);
    if (q.clean > 0) return `Day ${q.streak}. You've kept ${fmtEuro(q.money)} so far.`;
  }
  return s.why;
}

export const weekLabel = (start: string) => `${fmtShort(start)}`;
