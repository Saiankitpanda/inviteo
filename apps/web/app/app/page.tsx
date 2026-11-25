'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EventModel } from '@inviteo/domain';
import { Plus, Calendar, MapPin, Users, Share2, Sparkles, Search, Video } from 'lucide-react';
import { AdBanner } from '@/components/AdBanner';
import { authFetch } from '@/lib/authFetch';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { EventPreview3D } from '@/components/events/EventPreview3D';

export default function EventDashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { dict } = useAppTheme();

  const [events, setEvents] = useState<EventModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'upcoming' | 'drafts' | 'past' | 'archived'>('upcoming');

  const fetchEvents = async () => {
    try {
      const res = await authFetch(`/api/events?userId=${user?.uid || 'demo-host-1'}`);
      const data = await res.json();
      if (data.success) {
        setEvents(data.events);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [user]);

  const filteredEvents = events.filter((e) => {
    const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
    if (tab === 'drafts') return matchesSearch && e.status === 'draft';
    if (tab === 'archived') return matchesSearch && e.status === 'archived';
    if (tab === 'past') return matchesSearch && e.status !== 'archived' && new Date(e.startAt) < new Date();
    return matchesSearch && e.status !== 'draft' && e.status !== 'archived';
  });

  return (
    <div className="max-w-7xl mx-auto py-6">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-serif font-bold tracking-tight text-foreground">
            {dict.nav.events}
          </h1>
          <p className="text-sm text-muted mt-1">
            Manage your invitations, guest lists, and collaborative event spaces. Click any event to open its live space.
          </p>
        </div>
        <Link href="/app/events/new">
          <Button variant="primary" size="md">
            <Plus className="w-4 h-4" />
            {dict.nav.create}
          </Button>
        </Link>
      </div>

      {/* Tabs and Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2 p-1 bg-black/5 dark:bg-white/5 rounded-2xl border border-border">
          <button
            onClick={() => setTab('upcoming')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${tab === 'upcoming'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted hover:text-foreground'
              }`}
          >
            {dict.dashboard.upcoming}
          </button>
          <button
            onClick={() => setTab('drafts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${tab === 'drafts'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted hover:text-foreground'
              }`}
          >
            {dict.dashboard.drafts}
          </button>
          <button
            onClick={() => setTab('past')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${tab === 'past'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted hover:text-foreground'
              }`}
          >
            {dict.dashboard.past}
          </button>
          <button
            onClick={() => setTab('archived')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${tab === 'archived'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'text-muted hover:text-foreground'
              }`}
          >
            Archived
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-border bg-surface/50 text-xs text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
          />
        </div>
      </div>

      {/* Event Cards Grid */}
      {loading ? (
        <FeedbackState variant="loading" title="Retrieving your events..." />
      ) : filteredEvents.length === 0 ? (
        <FeedbackState
          variant="empty"
          title={dict.dashboard.noEvents}
          description="Create an invitation in seconds with our curated themes, automated RSVP tracking, and live guest space."
          actionHref="/app/events/new"
          actionLabel={dict.nav.create}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 justify-items-center">
          {filteredEvents.map((event) => (
            <div key={event.id} className="w-full flex flex-col items-center gap-1.5">
              <EventPreview3D
                title={event.title}
                description={event.location?.isOnline ? 'Online Event' : event.location?.name}
                startAt={event.startAt}
                href={`/app/events/${event.id}`}
                actionLabel={dict.dashboard.manage}
                accentColor={(event as any).themeConfig?.accentColor || (event as any).accentColor || '#6d28d9'}
                metaText={`${event.stats?.goingCount || 0} ${dict.dashboard.going} • ${event.stats?.totalHeadcount || 0} total`}
              />
            </div>
          ))}
        </div>
      )}

      {/* Non-intrusive bottom sponsored banner */}
      <AdBanner slotId="dashboard-bottom-banner" format="horizontal" />
    </div>
  );
}
