export const HOLIDAYS = new Set([
  '2026-01-26',
  '2026-03-25',
  '2026-08-15',
  '2026-10-02',
  '2026-11-08',
  '2026-12-25'
]);

export function pad(n: number) {
  return String(n).padStart(2, '0');
}

export function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO() {
  return isoDate(new Date());
}

export function parseLocal(iso: string) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(iso: string, days: number) {
  const d = parseLocal(iso);
  d.setDate(d.getDate() + days);
  return isoDate(d);
}

export function workingDays(start: string, end: string) {
  if (!start || !end || end < start) return 0;
  let count = 0;
  const cur = parseLocal(start);
  const last = parseLocal(end);
  while (cur <= last) {
    const day = cur.getDay();
    const iso = isoDate(cur);
    if (day !== 0 && day !== 6 && !HOLIDAYS.has(iso)) count += 1;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

export function leaveDayCount(start: string, end: string, halfDay?: boolean) {
  if (halfDay) return 0.5;
  return workingDays(start, end);
}

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string) {
  return aStart <= bEnd && bStart <= aEnd;
}

export function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function formatShort(iso: string) {
  return parseLocal(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}
