'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { EventModel } from '@inviteo/domain';
import { Plus, Search, CalendarDays, Trash2 } from 'lucide-react';
import { AdBanner } from '@/components/AdBanner';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { useMyEvents } from '@/lib/hooks/useMyEvents';
import { listEventDrafts, removeEventDraft, type StoredEventDraft } from '@/lib/createEventDraft';

export default function EventDashboardPage() {
  const { dict, tr } = useAppTheme();
  const { events, loading, error, reload } = useMyEvents();

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'upcoming' | 'drafts' | 'past' | 'archived' | 'all'>('all');
  const [localDrafts, setLocalDrafts] = useState<StoredEventDraft[]>([]);

  useEffect(() => {
    setLocalDrafts(listEventDrafts());
  }, []);

  const deleteLocalDraft = (id: string) => {
    if (!window.confirm(dict.dashboard.deleteDraftConfirm)) return;
    removeEventDraft(id);
    setLocalDrafts(listEventDrafts());
  };

  const visibleDrafts = useMemo(() => {
    if (tab !== 'drafts' && tab !== 'all') return [];
    const query = search.trim().toLowerCase();
    return localDrafts.filter((draft) => (draft.title || '').toLowerCase().includes(query));
  }, [localDrafts, search, tab]);

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    return (events as EventModel[]).filter((e) => {
      const matchesSearch = (e.title || '').toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (tab === 'all') return e.status !== 'archived';
      if (tab === 'drafts') return e.status === 'draft';
      if (tab === 'archived') return e.status === 'archived';
      if (tab === 'past') {
        return e.status !== 'archived' && e.status !== 'draft' && new Date(e.startAt).getTime() < now;
      }
      // upcoming: published/non-draft future-or-ongoing, plus drafts so new creates stay visible
      return (
        e.status !== 'archived' &&
        (e.status === 'draft' || new Date(e.startAt).getTime() >= now - 6 * 60 * 60 * 1000)
      );
    });
  }, [events, search, tab]);

  return (
    <div className="max-w-7xl mx-auto pt-2 pb-10 sm:py-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground">
            {dict.nav.events}
          </h1>
          <p className="text-sm text-muted mt-1">{dict.dashboard.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/app/calendar">
            <Button variant="secondary" size="md">
              <CalendarDays className="w-4 h-4" />
              {dict.dashboard.calendar}
            </Button>
          </Link>
          <Link href="/app/events/new">
            <Button variant="primary" size="md">
              <Plus className="w-4 h-4" />
              {dict.nav.create}
            </Button>
          </Link>
        </div>
      </div>

      {localDrafts.length > 0 && (
        <div className="mb-4 sm:mb-6 rounded-2xl border border-[#151515] bg-[#D7FF00] text-[#151515] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold">
            {dict.dashboard.draftSaved}: {localDrafts[0].title}
            {localDrafts.length > 1 ? ` +${localDrafts.length - 1}` : ''}
          </p>
          <Link href={`/app/events/new?draft=${localDrafts[0].id}`}>
            <Button variant="secondary" size="sm">{dict.dashboard.continueDraft}</Button>
          </Link>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-4 sm:mb-6">
        <div className="flex w-full items-center gap-2 overflow-x-auto p-1 bg-black/5 dark:bg-white/5 rounded-2xl border border-border sm:w-auto sm:flex-wrap [scrollbar-width:none]">
          {(
            [
              ['all', dict.dashboard.all],
              ['upcoming', dict.dashboard.upcoming],
              ['drafts', dict.dashboard.drafts],
              ['past', dict.dashboard.past],
              ['archived', dict.dashboard.archived],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`shrink-0 min-h-11 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                tab === key
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={dict.dashboard.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-11 pl-9 pr-4 py-2 rounded-xl border border-border bg-surface/50 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-foreground flex items-center justify-between gap-3">
          <span>{error}</span>
          <Button variant="secondary" size="sm" type="button" onClick={() => reload()}>
            {tr('Retry', 'फिर कोशिश करें')}
          </Button>
        </div>
      )}

      {loading && events.length === 0 && (tab !== 'drafts' || localDrafts.length === 0) ? (
        <FeedbackState variant="loading" title={tr('Retrieving your events...', 'आपके इवेंट लोड हो रहे हैं...')} />
      ) : tab === 'drafts' && filteredEvents.length === 0 && visibleDrafts.length === 0 ? (
        <FeedbackState
          variant="empty"
          title={dict.dashboard.noDrafts}
          description={dict.dashboard.emptyDescription}
          actionHref="/app/events/new"
          actionLabel={dict.nav.create}
        />
      ) : filteredEvents.length === 0 && visibleDrafts.length === 0 ? (
        <FeedbackState
          variant="empty"
          title={dict.dashboard.noEvents}
          description={dict.dashboard.emptyDescription}
          actionHref="/app/events/new"
          actionLabel={dict.nav.create}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-1 sm:gap-6 justify-items-center">
          {visibleDrafts.map((draft) => (
            <div key={draft.id} className="w-full flex flex-col items-center gap-1.5">
              <EventPreview3D
                wide
                title={draft.title || tr('Untitled draft', 'बिना नाम का ड्राफ़्ट')}
                description={draft.values.locationName || draft.values.description}
                startAt={draft.values.startAt || undefined}
                href={`/app/events/new?draft=${draft.id}`}
                actionLabel={dict.dashboard.continueDraft}
                metaText={dict.dashboard.draftBadge}
              />
              <button
                type="button"
                onClick={() => deleteLocalDraft(draft.id)}
                className="inline-flex min-h-[44px] items-center gap-1 px-3 text-xs font-semibold text-[#FF3D9A]"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {dict.dashboard.deleteDraft}
              </button>
            </div>
          ))}
          {filteredEvents.map((event) => (
            <div key={event.id} className="w-full flex flex-col items-center gap-1.5">
              <EventPreview3D
                wide
                title={event.title}
                description={event.location?.isOnline ? tr('Online Event', 'ऑनलाइन इवेंट') : event.location?.name}
                startAt={event.startAt}
                href={`/app/events/${event.id}?edit=1`}
                actionLabel={dict.dashboard.manage}
                accentColor={
                  (event as any).themeConfig?.accentColor || (event as any).accentColor || '#6d28d9'
                }
                badgeColor={
                  (event as any).themeConfig?.themeId || (event as any).templateId
                    ? getThemeById((event as any).themeConfig?.themeId || (event as any).templateId).colors.badgeBg
                    : undefined
                }
                effect={
                  (event as any).themeConfig?.themeId || (event as any).templateId
                    ? getThemeById((event as any).themeConfig?.themeId || (event as any).templateId).defaultEffect
                    : undefined
                }
                metaText={`${event.stats?.goingCount || 0} ${dict.dashboard.going} • ${
                  event.stats?.totalHeadcount || 0
                } ${tr('total', 'कुल')}${event.status === 'draft' ? ` • ${tr('Draft', 'ड्राफ़्ट')}` : ''}`}
              />
            </div>
          ))}
        </div>
      )}

      <AdBanner slotId="dashboard-bottom-banner" format="horizontal" />
    </div>
  );
}
