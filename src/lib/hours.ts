import type { DayHours, DayKey } from '../content/business';

export const DAY_KEYS: DayKey[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Monday',
  tue: 'Tuesday',
  wed: 'Wednesday',
  thu: 'Thursday',
  fri: 'Friday',
  sat: 'Saturday',
  sun: 'Sunday',
};
export const WEEK_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

/** Current weekday key + minutes since midnight in the given IANA timezone. */
export function zonedNow(timeZone: string, now: Date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  const day = get('weekday').slice(0, 3).toLowerCase() as DayKey;
  const minutes = Number(get('hour')) * 60 + Number(get('minute'));
  return { day, minutes };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 && h < 24 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export type OpenStatus =
  | { state: 'open'; closes: string }
  | { state: 'closed'; opensNext?: { day: DayKey; time: string } };

/**
 * Open/closed status. Supports closing after midnight (e.g. open 17:00, close 01:00).
 * Returns null when hours are not filled in, so callers hide the badge.
 */
export function getOpenStatus(
  hours: Record<DayKey, DayHours> | null,
  timeZone: string,
  now: Date = new Date(),
): OpenStatus | null {
  if (!hours) return null;
  const { day, minutes } = zonedNow(timeZone, now);
  const idx = DAY_KEYS.indexOf(day);
  const today = hours[day];
  const yesterday = hours[DAY_KEYS[(idx + 6) % 7]];

  // Spill-over from yesterday's late-night shift
  if (yesterday && toMin(yesterday.close) <= toMin(yesterday.open) && minutes < toMin(yesterday.close)) {
    return { state: 'open', closes: yesterday.close };
  }
  if (today) {
    const o = toMin(today.open);
    let c = toMin(today.close);
    if (c <= o) c += 24 * 60;
    if (minutes >= o && minutes < c) return { state: 'open', closes: today.close };
    if (minutes < o) return { state: 'closed', opensNext: { day, time: today.open } };
  }
  for (let i = 1; i <= 7; i++) {
    const d = DAY_KEYS[(idx + i) % 7];
    const h = hours[d];
    if (h) return { state: 'closed', opensNext: { day: d, time: h.open } };
  }
  return { state: 'closed' };
}
