'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { useMyEvents } from '@/lib/hooks/useMyEvents';
import { isPastDay } from '@/lib/dateTimeValue';
import {
  CalendarDays,
  Download,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Plus,
  Share2,
  FileText,
} from 'lucide-react';

export default function CalendarPage() {
  const { events, loading, error, reload } = useMyEvents();
  const [inviteCopied, setInviteCopied] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDay, setSelectedDay] = useState<number | null>(() => new Date().getDate());

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const now = new Date();
  const monthDiff = (year - now.getFullYear()) * 12 + (month - now.getMonth());
  const firstDayOffset = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthLabel = currentMonth.toLocaleString(undefined, { month: 'long', year: 'numeric' });

  const eventsInMonth = useMemo(
    () =>
      events.filter((ev) => {
        if (!ev.startAt) return false;
        const d = new Date(ev.startAt);
        return d.getFullYear() === year && d.getMonth() === month;
      }),
    [events, year, month]
  );

  const eventsByDay = useMemo(() => {
    const map = new Map<number, any[]>();
    for (const ev of eventsInMonth) {
      const day = new Date(ev.startAt).getDate();
      const list = map.get(day) || [];
      list.push(ev);
      map.set(day, list);
    }
    return map;
  }, [eventsInMonth]);

  const eventsOnSelectedDay = selectedDay
    ? eventsByDay.get(selectedDay) || []
    : eventsInMonth;

  const calendarMood =
    monthDiff <= -2
      ? {
          emoji: '😢',
          label: 'Too far in the past',
          title: `Way back in ${monthLabel}`,
          description: 'Those days have already passed. Jump back to this month to plan something new!',
          isCurrentMonth: false,
        }
      : monthDiff < 0
        ? {
            emoji: '😔',
            label: 'Past month',
            title: `${monthLabel} has passed`,
            description: 'Return to this month to invite friends and publish a new event.',
            isCurrentMonth: false,
          }
        : monthDiff >= 4
          ? {
              emoji: '🚀',
              label: 'Way ahead in the future',
              title: `Planning ahead for ${monthLabel}`,
              description: 'You are way ahead! Save a draft now and invite guests closer to the date.',
              isCurrentMonth: false,
            }
          : monthDiff > 0
            ? {
                emoji: '🗓️',
                label: 'Upcoming month',
                title: `Nothing planned for ${monthLabel}${selectedDay ? ` ${selectedDay}` : ''}`,
                description: 'Start a draft or invite friends early before calendars fill up.',
                isCurrentMonth: false,
              }
            : {
                emoji: '🥳',
                label: 'This month',
                title: selectedDay
                  ? `Make ${monthLabel.split(' ')[0]} ${selectedDay} happen!`
                  : `This month (${monthLabel}) is wide open`,
                description:
                  'Invite friends into inviteo, save a draft to refine later, or create and publish your event now.',
                isCurrentMonth: true,
              };

  const handleInviteToApp = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://inviteo.app';
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`Join me on inviteo to plan & RSVP together: ${url}`);
      }
    } catch {
      // Clipboard may be restricted
    }
    setInviteCopied(true);
    window.setTimeout(() => setInviteCopied(false), 2500);
  };

  const exportAllICS = () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//inviteo//Calendar//EN'];
    for (const ev of events) {
      if (!ev.startAt) continue;
      const start = new Date(ev.startAt).toISOString().replace(/-|:|\.\d+/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `SUMMARY:${(ev.title || 'inviteo Event').replace(/,/g, '\\,')}`,
        `LOCATION:${(ev.location?.name || '').replace(/,/g, '\\,')}`,
        `DTSTART:${start}`,
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'inviteo-calendar.ics';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-5xl mx-auto py-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-primary" />
            Event Calendar
          </h1>
          <p className="text-sm text-muted">
            Your events appear on the days they start — tap a day to open them.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {events.length > 0 && (
            <Button variant="secondary" size="sm" onClick={exportAllICS}>
              <Download className="w-4 h-4" />
              Export All (.ics)
            </Button>
          )}
          <Link href="/app/events/new">
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              Create Event
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-foreground flex items-center justify-between gap-3">
          <span>{error}</span>
          <Button variant="secondary" size="sm" type="button" onClick={() => reload()}>
            Retry
          </Button>
        </div>
      )}

      <Card className="p-4 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              setCurrentMonth(new Date(year, month - 1, 1));
              setSelectedDay(null);
            }}
            aria-label="Previous month"
            className="min-w-[44px] min-h-[44px] rounded-xl border border-border flex items-center justify-center hover:border-primary/50"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <h2 className="text-lg font-serif font-bold text-foreground">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => {
              setCurrentMonth(new Date(year, month + 1, 1));
              setSelectedDay(null);
            }}
            aria-label="Next month"
            className="min-w-[44px] min-h-[44px] rounded-xl border border-border flex items-center justify-center hover:border-primary/50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold text-muted uppercase">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: firstDayOffset }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dayEvents = eventsByDay.get(dayNum) || [];
            const hasEvent = dayEvents.length > 0;
            const past = isPastDay(year, month + 1, dayNum);
            const isSelected = selectedDay === dayNum && !past;
            const firstTitle = dayEvents[0]?.title as string | undefined;
            return (
              <button
                key={dayNum}
                type="button"
                disabled={past && !hasEvent}
                aria-label={past ? `${dayNum} has already passed` : `Show ${dayNum}`}
                onClick={() => {
                  if (past && !hasEvent) return;
                  setSelectedDay(dayNum);
                }}
                className={`min-h-[56px] sm:min-h-[72px] rounded-xl border text-xs font-semibold flex flex-col items-center justify-start gap-0.5 p-1.5 transition-all ${
                  past
                    ? `border-border/40 bg-transparent text-[#8a8a8a] line-through ${hasEvent ? '' : 'cursor-not-allowed'}`
                    : isSelected
                      ? 'bg-primary text-[#151515] border-primary shadow-md'
                      : hasEvent
                        ? 'bg-primary/10 border-primary/40 text-foreground'
                        : 'border-border/60 bg-black/5 dark:bg-white/5 text-foreground hover:border-primary/40'
                }`}
              >
                <span className={`leading-none ${past ? 'line-through' : ''}`}>{dayNum}</span>
                {hasEvent && (
                  <>
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#151515]' : 'bg-primary'}`}
                    />
                    <span
                      className={`hidden sm:block w-full text-[9px] font-medium truncate px-0.5 ${
                        isSelected ? 'text-[#151515]' : 'text-muted'
                      }`}
                      title={firstTitle}
                    >
                      {dayEvents.length > 1 ? `${dayEvents.length} events` : firstTitle}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {eventsInMonth.length > 0 && (
          <p className="text-xs text-muted text-center">
            {eventsInMonth.length} event{eventsInMonth.length === 1 ? '' : 's'} in {monthLabel}
            {selectedDay ? ` · showing ${selectedDay}` : ''}
          </p>
        )}
      </Card>

      {loading && events.length === 0 ? (
        <FeedbackState variant="loading" title="Loading your calendar..." />
      ) : error && events.length === 0 ? (
        <FeedbackState
          variant="network-error"
          title="Could not load calendar"
          description={error}
          onRetry={reload}
        />
      ) : eventsOnSelectedDay.length === 0 ? (
        <Card className="p-8 text-center space-y-5">
          <div className="text-5xl leading-none" role="img" aria-label={calendarMood.label}>
            {calendarMood.emoji}
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="text-xl font-serif font-bold text-foreground">{calendarMood.title}</h2>
            <p className="text-sm text-muted">{calendarMood.description}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {calendarMood.isCurrentMonth && (
              <Button type="button" variant="secondary" onClick={handleInviteToApp}>
                <Share2 className="w-4 h-4" />
                {inviteCopied ? 'Invite Link Copied!' : 'Invite People to App'}
              </Button>
            )}
            <Link href="/app/events/new">
              <Button variant="secondary">
                <FileText className="w-4 h-4" />
                Save a draft
              </Button>
            </Link>
            <Link href="/app/events/new">
              <Button variant="primary">
                <Plus className="w-4 h-4" />
                Create Event
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">
            {selectedDay
              ? `Events on ${monthLabel.split(' ')[0]} ${selectedDay}`
              : `All events in ${monthLabel}`}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {eventsOnSelectedDay.map((ev) => {
              const gcalParams = new URLSearchParams({
                action: 'TEMPLATE',
                text: ev.title || 'inviteo Event',
                dates: `${new Date(ev.startAt).toISOString().replace(/-|:|\.\d+/g, '')}/${new Date(
                  new Date(ev.startAt).getTime() + 7200000
                )
                  .toISOString()
                  .replace(/-|:|\.\d+/g, '')}`,
                location: ev.location?.name || '',
              });
              return (
                <div key={ev.id} className="space-y-2">
                  <EventPreview3D
                    title={ev.title}
                    description={ev.description}
                    startAt={ev.startAt}
                    href={`/app/events/${ev.id}`}
                    accentColor={ev.themeConfig?.accentColor || ev.accentColor || '#6d28d9'}
                    metaText={ev.status === 'draft' ? 'Draft' : undefined}
                  />
                  <div className="flex justify-center">
                    <a
                      href={`https://calendar.google.com/calendar/render?${gcalParams.toString()}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Add to Google Calendar
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
