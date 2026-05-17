export function formatDateRange(start: string, end: string): string {
  if (start === end) return formatDayLabel(start);
  return `${formatDayLabel(start)}–${formatDayLabel(end)}`;
}

export function formatDayLabel(iso: string): string {
  const date = new Date(iso + 'T12:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatDayDate(iso: string): string {
  const date = new Date(iso + 'T12:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function buildMapsUrl(name: string, address: string): string {
  const q = encodeURIComponent(`${name}, ${address}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function isTodayInRange(start: string, end: string, today: Date = new Date()): boolean {
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const iso = `${y}-${m}-${d}`;
  return iso >= start && iso <= end;
}

export function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  if (totalSec >= 3600) {
    const hr = Math.floor(totalSec / 3600);
    const min = Math.floor((totalSec % 3600) / 60);
    return `${hr}h ${min.toString().padStart(2, '0')}m`;
  }
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export function formatClock(date: Date = new Date()): string {
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
}
