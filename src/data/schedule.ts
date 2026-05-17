import type { Schedule, Stop } from '../types';

export async function getSchedule(): Promise<Schedule> {
  const res = await fetch(`${import.meta.env.BASE_URL}schedule.json`);
  if (!res.ok) throw new Error(`Failed to load schedule: ${res.status}`);
  return res.json();
}

function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function findTodayStop(schedule: Schedule, today: Date = new Date()): Stop | null {
  const todayISO = toISODate(today);
  const entry = schedule.schedule.find(e => todayISO >= e.start && todayISO <= e.end);
  if (!entry) return null;
  return { entry, location: schedule.locations[entry.locationId] };
}

export function findUpcoming(schedule: Schedule, count = 3, today: Date = new Date()): Stop[] {
  const todayISO = toISODate(today);
  return schedule.schedule
    .filter(e => e.start > todayISO)
    .slice(0, count)
    .map(entry => ({ entry, location: schedule.locations[entry.locationId] }));
}

export function findWeekStops(schedule: Schedule, today: Date = new Date()): Stop[] {
  const todayISO = toISODate(today);
  const weekISO = toISODate(new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000));
  return schedule.schedule
    .filter(e => e.end >= todayISO && e.start <= weekISO)
    .map(entry => ({ entry, location: schedule.locations[entry.locationId] }));
}
