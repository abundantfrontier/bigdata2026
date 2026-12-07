import event from '../data/event.json';
import schedule from '../data/schedule.json';

const OFFSET = event.utcOffset; // Costa Rica: UTC-6, no daylight saving time

/** A Date for a local Costa Rica date ("2026-12-07") and time ("08:30"). */
export function atLocal(date, time) {
  return new Date(`${date}T${time}:00${OFFSET}`);
}

/**
 * The current time. For testing, add ?now=2026-12-07T10:15 to the URL
 * (read as Costa Rica local time).
 */
export function getNow() {
  const query = window.location.hash.split('?')[1] || window.location.search.slice(1);
  const override = new URLSearchParams(query).get('now');
  if (override) {
    const d = new Date(override.length <= 16 ? `${override}:00${OFFSET}` : override);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

/** "2026-12-07" for the given instant, in Costa Rica. */
export function localDate(d) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: event.timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
}

export function sessionTimes(day, s) {
  return { start: atLocal(day.date, s.start), end: atLocal(day.date, s.end) };
}

/**
 * Where we are in the week.
 * state: 'before' | 'day' | 'between' | 'after'
 */
export function getStatus(now = getNow()) {
  const days = schedule.days;
  const today = localDate(now);
  const first = days[0];
  const last = days[days.length - 1];
  const firstStart = atLocal(first.date, first.sessions[0].start);
  const lastEnd = atLocal(last.date, last.sessions[last.sessions.length - 1].end);

  const day = days.find((d) => d.date === today);
  if (day) {
    let current = null;
    let next = null;
    for (const s of day.sessions) {
      const { start, end } = sessionTimes(day, s);
      if (start <= now && now < end) current = s;
      if (!next && start > now) next = s;
    }
    const dayEnd = atLocal(day.date, day.sessions[day.sessions.length - 1].end);
    return { state: 'day', day, current, next, finished: now >= dayEnd };
  }
  if (now < firstStart) return { state: 'before', day: first, next: first.sessions[0] };
  if (now >= lastEnd) return { state: 'after' };
  const upcoming = days.find((d) => atLocal(d.date, d.sessions[0].start) > now);
  return { state: 'between', day: upcoming, next: upcoming?.sessions[0] };
}

export function currentPhase(now = getNow()) {
  const st = getStatus(now);
  return st.state === 'day' ? st.day.phase : null;
}

export function formatDayDate(date, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' }).format(new Date(`${date}T12:00:00Z`));
}

export function formatWeekday(date, locale = 'en-US') {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'long' }).format(new Date(`${date}T12:00:00Z`));
}
