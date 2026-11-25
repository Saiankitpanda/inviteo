'use client';

import React, { useEffect, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { authFetch } from '@/lib/authFetch';
import { useAuth } from '@/lib/context/AuthContext';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { CalendarDays, Download, ExternalLink } from 'lucide-react';

export default function CalendarPage() {
  const { user } = useAuth();
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await authFetch(`/api/events?userId=${user?.uid || 'demo-host-1'}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not load calendar');
      const sorted = (data.events || []).sort((a: any, b: any) =>
        String(a.startAt || '').localeCompare(String(b.startAt || ''))
      );
      setEvents(sorted);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, [user]);

  const exportAllICS = () => {
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//inviteo//Calendar//EN'];
    for (const ev of events) {
      if (!ev.startAt) continue;
      const start = new Date(ev.startAt).toISOString().replace(/-|:|\.\d+/g, '');
      lines.push(
        'BEGIN:VEVENT',
        `SUMMARY:${ev.title || 'Inviteo Event'}`,
        `LOCATION:${ev.location?.name || ''}`,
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
          <p className="text-sm text-muted">Upcoming schedule with .ics and Google Calendar export.</p>
        </div>
        {events.length > 0 && (
          <Button variant="secondary" onClick={exportAllICS} className="min-h-[44px]">
            <Download className="w-4 h-4 mr-1.5" />
            Export All (.ics)
          </Button>
        )}
      </div>

      {loading ? (
        <FeedbackState variant="loading" title="Loading your calendar..." />
      ) : error ? (
        <FeedbackState variant="network-error" title="Could not load calendar" description={error} onRetry={loadEvents} />
      ) : events.length === 0 ? (
        <FeedbackState
          variant="empty"
          title="No upcoming events"
          description="Create your first event to see it on your Inviteo calendar."
          actionHref="/app/events/new"
          actionLabel="Create Event"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {events.map((ev) => {
            const gcalParams = new URLSearchParams({
              action: 'TEMPLATE',
              text: ev.title || 'Inviteo Event',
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
                />
                <div className="flex justify-end">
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
      )}
    </div>
  );
}
