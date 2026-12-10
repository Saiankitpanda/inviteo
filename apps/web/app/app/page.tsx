'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Button } from '@/components/ui/Button';
import { EventModel } from '@inviteo/domain';
import { CalendarDays, MoreHorizontal, Plus, Search } from 'lucide-react';
import { AdBanner } from '@/components/AdBanner';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { useMyEvents } from '@/lib/hooks/useMyEvents';
import { draftSavedLabel, listEventDrafts, removeEventDraft, type StoredEventDraft } from '@/lib/createEventDraft';
import { invitePreviewLook } from '@/lib/invitePreviewLook';
import { authFetch } from '@/lib/authFetch';
import { PageIntro } from '@/components/PageIntro';
import styles from './events-dashboard.module.css';

type EventTab = 'upcoming' | 'drafts' | 'past' | 'archived' | 'all';

function eventKind(event: EventModel, now: number): 'draft' | 'archived' | 'past' | 'upcoming' {
  if (event.status === 'archived') return 'archived';
  if (event.status === 'draft') return 'draft';
  if (new Date(event.startAt).getTime() < now) return 'past';
  return 'upcoming';
}

export default function EventDashboardPage() {
  const { dict, tr, locale, dateLocale } = useAppTheme();
  const { events, loading, error, reload } = useMyEvents();

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<EventTab>('all');
  const [localDrafts, setLocalDrafts] = useState<StoredEventDraft[]>([]);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalDrafts(listEventDrafts());
  }, []);

  useEffect(() => {
    if (!openMenu) return;
    const close = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpenMenu(null);
    };
    window.addEventListener('pointerdown', close);
    return () => window.removeEventListener('pointerdown', close);
  }, [openMenu]);

  const deleteLocalDraft = (id: string) => {
    if (!window.confirm(dict.dashboard.deleteDraftConfirm)) return;
    removeEventDraft(id);
    setLocalDrafts(listEventDrafts());
    setOpenMenu(null);
  };

  const deleteEvent = async (eventId: string) => {
    setOpenMenu(null);
    if (!window.confirm(dict.dashboard.deleteEventConfirm)) return;
    try {
      const res = await authFetch(`/api/events/${eventId}`, { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!data.success) {
        throw new Error(data.error || tr('Could not delete event', 'इवेंट हटाया नहीं जा सका'));
      }
      await reload();
    } catch (err: any) {
      alert(err.message || tr('Could not delete event', 'इवेंट हटाया नहीं जा सका'));
    }
  };

  const visibleDrafts = useMemo(() => {
    if (tab !== 'drafts' && tab !== 'all') return [];
    const query = search.trim().toLowerCase();
    return localDrafts.filter((draft) => (draft.title || '').toLowerCase().includes(query));
  }, [localDrafts, search, tab]);

  const filteredEvents = useMemo(() => {
    const now = Date.now();
    return (events as EventModel[]).filter((event) => {
      const matchesSearch = (event.title || '').toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (tab === 'all') return event.status !== 'archived';
      if (tab === 'drafts') return event.status === 'draft';
      if (tab === 'archived') return event.status === 'archived';
      if (tab === 'past') {
        return event.status !== 'archived' && event.status !== 'draft' && new Date(event.startAt).getTime() < now;
      }
      return (
        event.status !== 'archived' &&
        (event.status === 'draft' || new Date(event.startAt).getTime() >= now - 6 * 60 * 60 * 1000)
      );
    });
  }, [events, search, tab]);

  const latestDraft = localDrafts[0];
  const tabs = [
    ['all', dict.dashboard.all],
    ['upcoming', dict.dashboard.upcoming],
    ['drafts', dict.dashboard.drafts],
    ['past', dict.dashboard.past],
    ['archived', dict.dashboard.archived],
  ] as const;

  const kindLabel = {
    draft: dict.dashboard.draftBadge || tr('Draft', 'ड्राफ़्ट'),
    upcoming: tr('Upcoming', 'आने वाला'),
    past: tr('Past', 'बीता हुआ'),
    archived: tr('Archived', 'संग्रहित'),
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <PageIntro
          kicker={tr('Host', 'होस्ट')}
          title={dict.nav.events}
          sub={dict.dashboard.subtitle}
        />
        <div className={styles.actions}>
          <Link href="/app/calendar" className={styles.calendar}>
            <CalendarDays className="w-4 h-4" />
            {dict.dashboard.calendar}
          </Link>
          <Link href="/app/events/new" className={styles.create}>
            <Plus className="w-4 h-4" />
            {dict.nav.create}
          </Link>
        </div>
      </header>

      {latestDraft && (
        <section className={styles.draft} aria-label={dict.dashboard.draftSaved}>
          <DraftPreview draft={latestDraft} actionLabel={dict.dashboard.continueDraft} />
          <div className={styles.draftCopy}>
            <p className={styles.draftKicker}>
              <span className={styles.lime} aria-hidden="true" />
              {dict.dashboard.draftSaved}
              {localDrafts.length > 1 ? ` +${localDrafts.length - 1}` : ''}
            </p>
            <h2 className={styles.draftTitle}>{latestDraft.title || tr('Untitled draft', 'बिना नाम का ड्राफ़्ट')}</h2>
            <p className={styles.draftWhen}>
              {locale === 'en'
                ? draftSavedLabel(latestDraft.updatedAt)
                : new Date(latestDraft.updatedAt).toLocaleString(dateLocale, {
                    month: 'short',
                    day: 'numeric',
                    hour: 'numeric',
                    minute: '2-digit',
                  })}
            </p>
            <Link href={`/app/events/new?draft=${latestDraft.id}`} className={styles.continue}>
              {dict.dashboard.continueDraft}
            </Link>
          </div>
        </section>
      )}

      <div className={styles.toolbar}>
        <div className={styles.tabs} role="tablist" aria-label={dict.nav.events}>
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={styles.tab}
            >
              {label}
            </button>
          ))}
        </div>
        <label className={styles.search}>
          <Search className="w-4 h-4" aria-hidden="true" />
          <input
            type="search"
            placeholder={dict.dashboard.search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={dict.dashboard.search}
          />
        </label>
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
        <div className={styles.grid}>
          {visibleDrafts.map((draft) => (
            <article key={draft.id} className={styles.card}>
              <CardMenu
                id={draft.id}
                open={openMenu === draft.id}
                menuRef={openMenu === draft.id ? menuRef : undefined}
                onToggle={() => setOpenMenu((current) => (current === draft.id ? null : draft.id))}
                label={draft.title || tr('Untitled draft', 'बिना नाम का ड्राफ़्ट')}
              >
                <Link href={`/app/events/new?draft=${draft.id}`} onClick={() => setOpenMenu(null)}>
                  {dict.dashboard.continueDraft}
                </Link>
                <button type="button" className={styles.danger} onClick={() => deleteLocalDraft(draft.id)}>
                  {dict.dashboard.deleteDraft}
                </button>
              </CardMenu>
              <DraftPreview draft={draft} actionLabel={dict.dashboard.continueDraft} wide />
            </article>
          ))}
          {filteredEvents.map((event) => {
            const record = event as EventModel & {
              themeConfig?: { themeId?: string; fontId?: string; effectId?: string; accentColor?: string } | null;
              accentColor?: string;
              emojiDecorations?: string[];
              myRole?: string;
            };
            const guestView = record.myRole === 'guest' && Boolean(event.invitationToken);
            const eventHref = guestView ? `/i/${event.invitationToken}` : `/app/events/${event.id}?edit=1`;
            const look = invitePreviewLook({
              themeId: record.themeConfig?.themeId || record.templateId,
              fontId: record.themeConfig?.fontId,
              effectId: record.themeConfig?.effectId,
              accentColor: record.themeConfig?.accentColor || record.accentColor,
            });
            const kind = eventKind(event, Date.now());
            const going = event.stats?.goingCount || 0;
            const guests = event.stats?.totalHeadcount || 0;
            return (
              <article key={event.id} className={styles.card}>
                <CardMenu
                  id={event.id}
                  open={openMenu === event.id}
                  menuRef={openMenu === event.id ? menuRef : undefined}
                  onToggle={() => setOpenMenu((current) => (current === event.id ? null : event.id))}
                  label={event.title}
                >
                  {guestView ? (
                    <Link href={eventHref} onClick={() => setOpenMenu(null)}>
                      {dict.dashboard.viewInvite}
                    </Link>
                  ) : (
                    <Link href={eventHref} onClick={() => setOpenMenu(null)}>
                      {dict.dashboard.manage}
                    </Link>
                  )}
                  {!guestView && event.invitationToken && (
                    <Link href={`/i/${event.invitationToken}`} onClick={() => setOpenMenu(null)}>
                      {dict.dashboard.viewInvite}
                    </Link>
                  )}
                  {!guestView && record.myRole !== 'co-host' && (
                    <button
                      type="button"
                      className={styles.danger}
                      onClick={() => void deleteEvent(event.id)}
                    >
                      {dict.dashboard.deleteEvent}
                    </button>
                  )}
                </CardMenu>
                <EventPreview3D
                  wide
                  title={event.title}
                  description={event.location?.isOnline ? tr('Online Event', 'ऑनलाइन इवेंट') : event.location?.name}
                  startAt={event.startAt}
                  timeZone={event.timeZone}
                  href={eventHref}
                  actionLabel={guestView ? dict.dashboard.viewInvite : dict.dashboard.manage}
                  accentColor={look.accentColor}
                  badgeColor={look.badgeColor}
                  effect={look.effect}
                  titleFont={look.titleFont}
                  inkColor="#151515"
                  emojis={record.emojiDecorations}
                  statusLabel={`${kindLabel[kind]} · ${going} ${dict.dashboard.going} · ${guests} ${tr('total', 'कुल')}`}
                />
              </article>
            );
          })}
        </div>
      )}

      <AdBanner slotId="dashboard-bottom-banner" format="horizontal" />
    </div>
  );
}

function DraftPreview({
  draft,
  actionLabel,
  wide = false,
}: {
  draft: StoredEventDraft;
  actionLabel: string;
  wide?: boolean;
}) {
  const { tr } = useAppTheme();
  const look = invitePreviewLook({
    themeId: draft.values.themeId,
    fontId: draft.values.fontId,
    effectId: draft.values.effectId,
    accentColor: draft.values.accentColor,
    styleMode: draft.values.styleMode,
  });
  return (
    <EventPreview3D
      wide={wide}
      title={draft.title || tr('Untitled draft', 'बिना नाम का ड्राफ़्ट')}
      description={draft.values.locationName || draft.values.description}
      startAt={draft.values.startAt || undefined}
      href={`/app/events/new?draft=${draft.id}`}
      actionLabel={actionLabel}
      accentColor={look.accentColor}
      badgeColor={look.badgeColor}
      effect={look.effect}
      titleFont={look.titleFont}
      inkColor="#151515"
      emojis={draft.values.emojiDecorations}
      statusLabel={wide ? tr('Draft', 'ड्राफ़्ट') : undefined}
    />
  );
}

function CardMenu({
  id,
  open,
  onToggle,
  label,
  menuRef,
  children,
}: {
  id: string;
  open: boolean;
  onToggle: () => void;
  label: string;
  menuRef?: React.RefObject<HTMLDivElement | null>;
  children: React.ReactNode;
}) {
  const { tr } = useAppTheme();
  return (
    <div className={styles.menu} ref={menuRef}>
      <button
        type="button"
        className={styles.menuButton}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={`event-menu-${id}`}
        aria-label={tr(`Actions for ${label}`, `${label} के विकल्प`)}
        onClick={onToggle}
      >
        <MoreHorizontal className="w-4 h-4" />
      </button>
      {open && (
        <div id={`event-menu-${id}`} role="menu" className={styles.menuList}>
          {children}
        </div>
      )}
    </div>
  );
}
