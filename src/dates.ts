// All dates are ISO day strings (YYYY-MM-DD) handled in UTC so time zones never shift a day.

// The prototype is set on one fixed demo day so every screen tells the same story.
export const DEMO_TODAY = '2026-12-14'; // Monday

const DAY = 86400000;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const toMs = (d: string) => Date.parse(d + 'T00:00:00Z');
export const fromMs = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (d: string, n: number) => fromMs(toMs(d) + n * DAY);
export const diffDays = (a: string, b: string) => Math.round((toMs(a) - toMs(b)) / DAY);

/** 0 = Monday … 6 = Sunday */
export const weekday = (d: string) => (new Date(toMs(d)).getUTCDay() + 6) % 7;
export const weekStart = (d: string) => addDays(d, -weekday(d));

export const range = (from: string, to: string) => {
  const out: string[] = [];
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d);
  return out;
};

const dt = (d: string) => new Date(toMs(d));
export const dayNum = (d: string) => dt(d).getUTCDate();
export const monthName = (d: string) => MONTHS[dt(d).getUTCMonth()];
export const fmtLong = (d: string) => `${WEEKDAYS[weekday(d)]} ${dayNum(d)} ${monthName(d)}`;
export const fmtLongComma = (d: string) => `${WEEKDAYS[weekday(d)]}, ${dayNum(d)} ${monthName(d)}`;
export const fmtDayMonth = (d: string) => `${dayNum(d)} ${monthName(d)}`;
export const fmtShort = (d: string) => `${dayNum(d)} ${MONTHS_SHORT[dt(d).getUTCMonth()]}`;
export const monthStart = (d: string) => d.slice(0, 8) + '01';
export const daysInMonth = (d: string) => {
  const x = dt(d);
  return new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0)).getUTCDate();
};
