export interface DateTimeParts {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
}

const VALUE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/;

export function fromDateTimeValue(value: string): DateTimeParts | null {
  const match = VALUE.exec(value);
  if (!match) return null;
  const parts = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
    hours: Number(match[4]),
    minutes: Number(match[5]),
  };
  if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31) return null;
  if (parts.hours > 23 || parts.minutes > 59) return null;
  return parts;
}

export function toDateTimeValue(parts: DateTimeParts): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hours)}:${pad(parts.minutes)}`;
}

/** Sunday-first cells for one month. Empty cells are null. */
export function buildMonthCells(year: number, month: number): Array<number | null> {
  const first = new Date(year, month - 1, 1).getDay();
  const count = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: first }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

/** True when the calendar day is before today in local time. Today stays open. */
export function isPastDay(year: number, month: number, day: number, now = new Date()): boolean {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const date = new Date(year, month - 1, day).getTime();
  return date < today;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const date = new Date(year, month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function toHour12(hours: number): { hour: number; period: 'AM' | 'PM' } {
  return { hour: hours % 12 || 12, period: hours >= 12 ? 'PM' : 'AM' };
}

export function toHour24(hour: number, period: 'AM' | 'PM'): number {
  if (period === 'AM') return hour === 12 ? 0 : hour;
  return hour === 12 ? 12 : hour + 12;
}

export const MINUTE_CHOICES = [0, 15, 30, 45] as const;

/** Local `YYYY-MM-DDTHH:mm` for a stored ISO time, or the value itself when it is already local. */
export function toLocalInputValue(value: string): string {
  const direct = fromDateTimeValue(value);
  if (direct && value.length === 16) return value.slice(0, 16);
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return toDateTimeValue({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hours: date.getHours(),
    minutes: date.getMinutes(),
  });
}

export function formatWhen(value: string): string {
  const parts = fromDateTimeValue(value);
  if (!parts) return '';
  const date = new Date(parts.year, parts.month - 1, parts.day, parts.hours, parts.minutes);
  return new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
