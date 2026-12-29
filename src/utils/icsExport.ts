import { TournamentEntry } from '../types';
import { DayCode, WeeklySession } from '../v2/types';

const FRENCH_MONTHS: Record<string, number> = {
  janv: 0,
  janvier: 0,
  jan: 0,
  fév: 1,
  fev: 1,
  février: 1,
  fevrier: 1,
  feb: 1,
  mars: 2,
  mar: 2,
  avr: 3,
  avril: 3,
  apr: 3,
  mai: 4,
  may: 4,
  juin: 5,
  jun: 5,
  juil: 6,
  juillet: 6,
  jul: 6,
  août: 7,
  aout: 7,
  aug: 7,
  sept: 8,
  septembre: 8,
  sep: 8,
  oct: 9,
  octobre: 9,
  nov: 10,
  novembre: 10,
  déc: 11,
  dec: 11,
  décembre: 11,
  decembre: 11,
};

function escapeIcs(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function toIcsDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}00Z`
  );
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
}

function downloadIcsFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function buildIcsDocument(params: {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: Date;
  durationMinutes: number;
}): string {
  const end = new Date(params.start.getTime() + params.durationMinutes * 60_000);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//AfricaGolf//Mon Carnet & Agenda//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${params.uid}@africagolf.app`,
    `DTSTAMP:${toIcsDateTime(new Date())}`,
    `DTSTART:${toIcsDateTime(params.start)}`,
    `DTEND:${toIcsDateTime(end)}`,
    `SUMMARY:${escapeIcs(params.title)}`,
    `DESCRIPTION:${escapeIcs(params.description)}`,
    `LOCATION:${escapeIcs(params.location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return `${lines.join('\r\n')}\r\n`;
}

function resolveEventDate(event: TournamentEntry): Date {
  const day = Math.max(1, Math.min(31, Number.parseInt(event.dayNum, 10) || 15));
  const rawMonth = `${event.month} ${event.dateLabel}`
    .toLowerCase()
    .replace(/\./g, ' ');
  let monthIdx = new Date().getMonth();
  for (const [key, idx] of Object.entries(FRENCH_MONTHS)) {
    if (rawMonth.includes(key)) {
      monthIdx = idx;
      break;
    }
  }
  const yearMatch = event.dateLabel.match(/\b(20\d{2})\b/);
  const now = new Date();
  let year = yearMatch ? Number.parseInt(yearMatch[1], 10) : now.getFullYear();
  const candidate = new Date(Date.UTC(year, monthIdx, day, 8, 0, 0));
  if (!yearMatch && candidate.getTime() < now.getTime() - 1000 * 60 * 60 * 24 * 30) {
    year += 1;
  }
  return new Date(Date.UTC(year, monthIdx, day, 8, 0, 0));
}

export function exportTournamentToIcs(event: TournamentEntry): void {
  const start = resolveEventDate(event);
  const content = buildIcsDocument({
    uid: `event-${event.id}`,
    title: `${event.name} — AfricaGolf`,
    description: `${event.format} · ${event.category} · ${event.priceLabel}\n${event.description}`,
    location: `${event.club}, ${event.city}, ${event.country}`,
    start,
    durationMinutes: 240,
  });
  downloadIcsFile(`africagolf-${slugify(event.name)}.ics`, content);
}

const DAY_INDEX_FROM_MONDAY: Record<DayCode, number> = {
  LUN: 0,
  MAR: 1,
  MER: 2,
  JEU: 3,
  VEN: 4,
  SAM: 5,
  DIM: 6,
};

export function exportSessionToIcs(session: WeeklySession): void {
  const now = new Date();
  const currentDay = (now.getDay() + 6) % 7; // Monday = 0
  const targetOffset = DAY_INDEX_FROM_MONDAY[session.day] - currentDay;
  const daysAhead = targetOffset < 0 ? targetOffset + 7 : targetOffset;
  const start = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate() + daysAhead, 8, 30, 0)
  );
  const content = buildIcsDocument({
    uid: `session-${session.id}`,
    title: `[Mon carnet] ${session.title}`,
    description: `${session.type} (${session.durationMin} min)\nObjectif : ${session.focus}`,
    location: session.location,
    start,
    durationMinutes: session.durationMin,
  });
  downloadIcsFile(`mon-carnet-${slugify(session.title)}.ics`, content);
}
