'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { useMyEvents } from '@/lib/hooks/useMyEvents';
import { isPastDay } from '@/lib/dateTimeValue';
import { useAppTheme } from '@/lib/context/ThemeContext';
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
  const { tr, dateLocale } = useAppTheme();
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
  const monthLabel = currentMonth.toLocaleString(dateLocale, { month: 'long', year: 'numeric' });
  const weekdayLabels = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(dateLocale, { weekday: 'short' });
    return Array.from({ length: 7 }, (_, i) => formatter.format(new Date(2023, 0, 1 + i)));
  }, [dateLocale]);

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
          label: tr('Too far in the past', 'बहुत पीछे का समय'),
          title: tr(`Way back in ${monthLabel}`, `${monthLabel} — बहुत पहले की बात`),
          description: tr(
            'Those days have already passed. Jump back to this month to plan something new!',
            'वो दिन बीत चुके हैं। इस महीने में लौटें और कुछ नया प्लान करें!',
          ),
          isCurrentMonth: false,
        }
      : monthDiff < 0
        ? {
            emoji: '😔',
            label: tr('Past month', 'बीता महीना'),
            title: tr(`${monthLabel} has passed`, `${monthLabel} बीत चुका है`),
            description: tr(
              'Return to this month to invite friends and publish a new event.',
              'दोस्तों को बुलाने और नया इवेंट पब्लिश करने के लिए इस महीने में लौटें।',
            ),
            isCurrentMonth: false,
          }
        : monthDiff >= 4
          ? {
              emoji: '🚀',
              label: tr('Way ahead in the future', 'बहुत आगे का समय'),
              title: tr(`Planning ahead for ${monthLabel}`, `${monthLabel} की पहले से प्लानिंग`),
              description: tr(
                'You are way ahead! Save a draft now and invite guests closer to the date.',
                'आप तो बहुत आगे की सोच रहे हैं! अभी ड्राफ़्ट सेव करें और तारीख़ के क़रीब मेहमानों को बुलाएं।',
              ),
              isCurrentMonth: false,
            }
          : monthDiff > 0
            ? {
                emoji: '🗓️',
                label: tr('Upcoming month', 'आने वाला महीना'),
                title: tr(
                  `Nothing planned for ${monthLabel}${selectedDay ? ` ${selectedDay}` : ''}`,
                  `${monthLabel}${selectedDay ? ` ${selectedDay}` : ''} के लिए अभी कुछ प्लान नहीं है`,
                ),
                description: tr(
                  'Start a draft or invite friends early before calendars fill up.',
                  'कैलेंडर भरने से पहले ही ड्राफ़्ट शुरू करें या दोस्तों को बुला लें।',
                ),
                isCurrentMonth: false,
              }
            : {
                emoji: '🥳',
                label: tr('This month', 'यह महीना'),
                title: selectedDay
                  ? tr(
                      `Make ${monthLabel.split(' ')[0]} ${selectedDay} happen!`,
                      `${monthLabel.split(' ')[0]} ${selectedDay} को यादगार बनाएं!`,
                    )
                  : tr(
                      `This month (${monthLabel}) is wide open`,
                      `यह महीना (${monthLabel}) बिल्कुल खाली है`,
                    ),
                description: tr(
                  'Invite friends into inviteo, save a draft to refine later, or create and publish your event now.',
                  'दोस्तों को inviteo पर बुलाएं, बाद में सुधारने के लिए ड्राफ़्ट सेव करें, या अभी अपना इवेंट बनाकर पब्लिश करें।',
                ),
                isCurrentMonth: true,
              };

  const handleInviteToApp = async () => {
    const url = typeof window !== 'undefined' ? window.location.origin : 'https://inviteo.app';
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          tr(
            `Join me on inviteo to plan & RSVP together: ${url}`,
            `inviteo पर मेरे साथ जुड़ें और मिलकर प्लान व RSVP करें: ${url}`,
          ),
        );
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
            {tr('Event Calendar', 'इवेंट कैलेंडर')}
          </h1>
          <p className="text-sm text-muted">
            {tr(
              'Your events appear on the days they start — tap a day to open them.',
              'आपके इवेंट उनके शुरू होने वाले दिन पर दिखते हैं — खोलने के लिए किसी दिन पर टैप करें।',
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {events.length > 0 && (
            <Button variant="secondary" size="sm" onClick={exportAllICS}>
              <Download className="w-4 h-4" />
              {tr('Export All (.ics)', 'सभी एक्सपोर्ट करें (.ics)')}
            </Button>
          )}
          <Link href="/app/events/new">
            <Button variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              {tr('Create Event', 'इवेंट बनाएं')}
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-foreground flex items-center justify-between gap-3">
          <span>{error}</span>
          <Button variant="secondary" size="sm" type="button" onClick={() => reload()}>
            {tr('Retry', 'फिर कोशिश करें')}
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
            aria-label={tr('Previous month', 'पिछला महीना')}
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
            aria-label={tr('Next month', 'अगला महीना')}
            className="min-w-[44px] min-h-[44px] rounded-xl border border-border flex items-center justify-center hover:border-primary/50"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 -mx-1 sm:mx-0 text-center text-[11px] font-semibold text-muted uppercase">
          {weekdayLabels.map((d) => (
            <div key={d} className="py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1 sm:gap-1.5 -mx-1 sm:mx-0">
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
                aria-label={
                  past
                    ? tr(`${dayNum} has already passed`, `${dayNum} तारीख़ बीत चुकी है`)
                    : tr(`Show ${dayNum}`, `${dayNum} तारीख़ के इवेंट दिखाएं`)
                }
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
                      {dayEvents.length > 1
                        ? tr(`${dayEvents.length} events`, `${dayEvents.length} इवेंट`)
                        : firstTitle}
                    </span>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {eventsInMonth.length > 0 && (
          <p className="text-xs text-muted text-center">
            {tr(
              `${eventsInMonth.length} event${eventsInMonth.length === 1 ? '' : 's'} in ${monthLabel}`,
              `${monthLabel} में ${eventsInMonth.length} इवेंट`,
            )}
            {selectedDay ? tr(` · showing ${selectedDay}`, ` · ${selectedDay} तारीख़ के इवेंट`) : ''}
          </p>
        )}
      </Card>

      {loading && events.length === 0 ? (
        <FeedbackState variant="loading" title={tr('Loading your calendar...', 'आपका कैलेंडर लोड हो रहा है...')} />
      ) : error && events.length === 0 ? (
        <FeedbackState
          variant="network-error"
          title={tr('Could not load calendar', 'कैलेंडर लोड नहीं हो सका')}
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
                {inviteCopied
                  ? tr('Invite Link Copied!', 'इनवाइट लिंक कॉपी हो गया!')
                  : tr('Invite People to App', 'लोगों को ऐप पर बुलाएं')}
              </Button>
            )}
            <Link href="/app/events/new">
              <Button variant="secondary">
                <FileText className="w-4 h-4" />
                {tr('Save a draft', 'ड्राफ़्ट सेव करें')}
              </Button>
            </Link>
            <Link href="/app/events/new">
              <Button variant="primary">
                <Plus className="w-4 h-4" />
                {tr('Create Event', 'इवेंट बनाएं')}
              </Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">
            {selectedDay
              ? tr(
                  `Events on ${monthLabel.split(' ')[0]} ${selectedDay}`,
                  `${monthLabel.split(' ')[0]} ${selectedDay} के इवेंट`,
                )
              : tr(`All events in ${monthLabel}`, `${monthLabel} के सभी इवेंट`)}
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
                    badgeColor={
                      ev.themeConfig?.themeId || ev.templateId
                        ? getThemeById(ev.themeConfig?.themeId || ev.templateId).colors.badgeBg
                        : undefined
                    }
                    effect={
                      ev.themeConfig?.themeId || ev.templateId
                        ? getThemeById(ev.themeConfig?.themeId || ev.templateId).defaultEffect
                        : undefined
                    }
                    metaText={ev.status === 'draft' ? tr('Draft', 'ड्राफ़्ट') : undefined}
                  />
                  <div className="flex justify-center">
                    <a
                      href={`https://calendar.google.com/calendar/render?${gcalParams.toString()}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      {tr('Add to Google Calendar', 'Google कैलेंडर में जोड़ें')}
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
