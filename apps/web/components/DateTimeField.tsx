'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MINUTE_CHOICES,
  buildMonthCells,
  formatWhen,
  fromDateTimeValue,
  isPastDay,
  shiftMonth,
  toDateTimeValue,
  toHour12,
  toHour24,
} from '@/lib/dateTimeValue';
import styles from './DateTimeField.module.css';

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function DateTimeField({
  label,
  value,
  onChange,
  error,
  disablePast = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disablePast?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const parsed = fromDateTimeValue(value);
  const today = new Date();
  const fallback = {
    year: today.getFullYear(),
    month: today.getMonth() + 1,
    day: today.getDate(),
    hours: 19,
    minutes: 0,
  };
  const [open, setOpen] = useState(false);
  const [view, setView] = useState(() => ({
    year: parsed?.year ?? fallback.year,
    month: parsed?.month ?? fallback.month,
  }));
  const [draft, setDraft] = useState(parsed ?? fallback);
  const [seen, setSeen] = useState(value);
  if (value !== seen) {
    setSeen(value);
    if (parsed) {
      setDraft(parsed);
      setView({ year: parsed.year, month: parsed.month });
    }
  }

  const cells = useMemo(() => (open ? buildMonthCells(view.year, view.month) : []), [open, view.year, view.month]);

  useEffect(() => {
    if (!open) return;
    const node = panelRef.current;
    if (!node) return;
    const dockClearance = 112;
    const overflow = node.getBoundingClientRect().bottom - (window.innerHeight - dockClearance);
    if (overflow > 8) window.scrollBy(0, overflow);
  }, [open]);
  const clock = toHour12(draft?.hours ?? 19);
  const shown = formatWhen(value);

  const commit = (next: NonNullable<typeof draft>) => {
    if (disablePast && isPastDay(next.year, next.month, next.day)) return;
    setDraft(next);
    onChange(toDateTimeValue(next));
  };

  return (
    <div className={styles.wrap}>
      <p className={styles.label}>{label}</p>
      <button
        type="button"
        className={styles.summary}
        aria-label={`${label}. ${shown || 'Choose a date and time'}`}
        aria-expanded={open}
        onClick={() => {
          if (parsed) setView({ year: parsed.year, month: parsed.month });
          setOpen((current) => !current);
        }}
      >
        <span>{shown || 'Choose a date and time'}</span>
        <em>{open ? 'Close' : 'Change'}</em>
      </button>
      {open && draft && (
        <div className={styles.panel} ref={panelRef}>
          <div>
            <div className={styles.month}>
              <button
                type="button"
                className={styles.nav}
                aria-label="Previous month"
                onClick={() => setView((current) => shiftMonth(current.year, current.month, -1))}
              >
                ‹
              </button>
              <p>{MONTHS[view.month - 1]} {view.year}</p>
              <button
                type="button"
                className={styles.nav}
                aria-label="Next month"
                onClick={() => setView((current) => shiftMonth(current.year, current.month, 1))}
              >
                ›
              </button>
            </div>
            <div className={styles.week} aria-hidden="true">
              {WEEKDAYS.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
            </div>
            <div className={styles.days} role="grid" aria-label="Choose a day">
              {cells.map((day, index) => {
                const past = Boolean(disablePast && day && isPastDay(view.year, view.month, day));
                const selected = Boolean(
                  day && draft.day === day && draft.month === view.month && draft.year === view.year && !past,
                );
                return (
                  <button
                    key={index}
                    type="button"
                    className={`${styles.day} ${selected ? styles.selected : ''} ${past ? styles.past : ''}`}
                    disabled={!day || past}
                    aria-label={day ? (past ? `${day} has already passed` : `Choose ${day}`) : undefined}
                    onClick={() => {
                      if (!day || past) return;
                      commit({ ...draft, year: view.year, month: view.month, day });
                    }}
                  >
                    {day || ''}
                  </button>
                );
              })}
            </div>
          </div>
          <div className={styles.time}>
            <p>Time</p>
            <div className={styles.period} role="group" aria-label="Morning or evening">
              {(['AM', 'PM'] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  className={`${styles.choice} ${clock.period === period ? styles.choiceOn : ''}`}
                  onClick={() => commit({ ...draft, hours: toHour24(clock.hour, period) })}
                >
                  {period}
                </button>
              ))}
            </div>
            <div className={styles.hours} role="group" aria-label="Hour">
              {Array.from({ length: 12 }, (_, index) => index + 1).map((hour) => (
                <button
                  key={hour}
                  type="button"
                  className={`${styles.choice} ${clock.hour === hour ? styles.choiceOn : ''}`}
                  onClick={() => commit({ ...draft, hours: toHour24(hour, clock.period) })}
                >
                  {hour}
                </button>
              ))}
            </div>
            <p className={styles.minuteLabel}>Minutes</p>
            <div className={styles.minutes} role="group" aria-label="Minutes">
              {MINUTE_CHOICES.map((minutes) => (
                <button
                  key={minutes}
                  type="button"
                  className={`${styles.choice} ${draft.minutes === minutes ? styles.choiceOn : ''}`}
                  onClick={() => commit({ ...draft, minutes })}
                >
                  {String(minutes).padStart(2, '0')}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className={styles.done}
            onClick={() => {
              if (draft) onChange(toDateTimeValue(draft));
              setOpen(false);
            }}
          >
            Use this time
          </button>
        </div>
      )}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}
