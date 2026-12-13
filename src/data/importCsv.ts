// Reads a workout CSV in the Hevy layout, which Freeweight also exports ("Download CSV" in its settings).
// Strong exports work too. Warm-up sets are left out so they don't count toward volume or records.
import { Exercise, Workout } from '../types';
import { allExercises } from './catalog';

function parseCSV(text: string): string[][] {
  text = text.replace(/^﻿/, '');
  const first = text.split('\n')[0];
  const dl = first.split(';').length > first.split(',').length ? ';' : ',';
  const out: string[][] = [];
  let row: string[] = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === dl) { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); out.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f.replace(/\r$/, '')); out.push(row); }
  return out.filter((r) => r.some((x) => x.trim()));
}

const MON: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
function parseDate(s: string): Date | null {
  s = (s || '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\s+(\d{4}),?\s+(\d{1,2}):(\d{2})/);
  if (m) return new Date(+m[3], MON[m[2].toLowerCase()] ?? 0, +m[1], +m[4], +m[5]);
  const t = Date.parse(s);
  return isNaN(t) ? null : new Date(t);
}
const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const num = (s?: string) => { const n = parseFloat(String(s ?? '').replace(',', '.')); return isNaN(n) ? 0 : n; };
const slug = (s: string) => 'x-' + s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export interface CsvImport { workouts: Workout[]; exercises: Exercise[]; skipped: number }

export function importWorkoutCsv(text: string, existing: Workout[], known: Exercise[] = []): CsvImport {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('The file has no rows.');
  const H = rows[0].map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ''));
  const ix = (...n: string[]) => { for (const k of n) { const i = H.indexOf(k); if (i >= 0) return i; } return -1; };
  const iT = ix('title', 'workout name'), iS = ix('start_time', 'date'), iE = ix('end_time'), iD = ix('duration'), iX = ix('exercise_title', 'exercise name');
  const iTy = ix('set_type'), iKg = ix('weight_kg'), iLb = ix('weight_lbs', 'weight_lb'), iW = ix('weight'), iR = ix('reps'), iSec = ix('duration_seconds', 'seconds');
  if (iX < 0 || iS < 0) throw new Error("This doesn't look like a Freeweight, Hevy or Strong export.");

  const byName = new Map<string, Exercise>();
  [...allExercises(), ...known].forEach((x) => byName.set(key(x.name), x));
  const newEx: Exercise[] = [];
  const have = new Set(existing.map((w) => w.date + '|' + w.name));
  const groups = new Map<string, { title: string; start: Date; end: Date | null; dur: number; sets: Workout['sets'] }>();

  rows.slice(1).forEach((r) => {
    const name = (r[iX] || '').trim();
    if (!name) return;
    if (iTy >= 0 && /warm/i.test(r[iTy] || '')) return;
    const start = parseDate(r[iS]);
    if (!start) return;
    let ex = byName.get(key(name));
    if (!ex) {
      ex = { id: slug(name), name, muscle: 'Other', equipment: iSec >= 0 && num(r[iSec]) && !num(r[iR]) ? 'Bodyweight' : 'Machine', init: name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?' };
      byName.set(key(name), ex);
      newEx.push(ex);
    }
    const kg = iKg >= 0 ? num(r[iKg]) : iLb >= 0 ? num(r[iLb]) * 0.4536 : iW >= 0 ? num(r[iW]) : 0;
    const reps = num(r[iR]) || (iSec >= 0 ? num(r[iSec]) : 0);
    const title = (iT >= 0 ? r[iT] : '') || 'Workout';
    const g = title + '|' + r[iS];
    if (!groups.has(g)) {
      const end = iE >= 0 ? parseDate(r[iE]) : null;
      const durS = iD >= 0 ? String(r[iD] || '') : '';
      let dur = 0; const mh = durS.match(/(\d+)\s*h/), mm = durS.match(/(\d+)\s*m(?!s)/);
      if (mh) dur += +mh[1] * 60; if (mm) dur += +mm[1]; if (!dur && /^\d+$/.test(durS.trim())) dur = Math.round(+durS / 60);
      groups.set(g, { title, start, end, dur, sets: [] });
    }
    groups.get(g)!.sets.push({ exerciseId: ex.id, kg: Math.round(kg * 10) / 10, reps: Math.round(reps) });
  });

  let skipped = 0;
  const workouts: Workout[] = [];
  let n = 0;
  groups.forEach((g) => {
    const date = ymd(g.start);
    if (have.has(date + '|' + g.title)) { skipped++; return; }
    const mins = g.end ? Math.max(1, Math.round((g.end.getTime() - g.start.getTime()) / 60000)) : g.dur || 45;
    const lower = g.title.toLowerCase();
    const routineId = lower.includes('push') ? 'push' : lower.includes('pull') ? 'pull' : lower.includes('leg') ? 'legs' : 'import';
    workouts.push({ id: `imp-${g.start.getTime()}-${n++}`, date, routineId, name: g.title, durationMin: mins, partial: false, sets: g.sets, source: 'import' });
  });
  return { workouts, exercises: newEx, skipped };
}
