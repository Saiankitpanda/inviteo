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
      const res = await fetch(`/api/events?userId=${user?.uid || 'demo-host-1'}`);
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
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'upcoming'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {dict.dashboard.upcoming}
          </button>
          <button
            onClick={() => setTab('drafts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'drafts'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {dict.dashboard.drafts}
          </button>
          <button
            onClick={() => setTab('past')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'past'
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'text-muted hover:text-foreground'
            }`}
          >
            {dict.dashboard.past}
          </button>
          <button
            onClick={() => setTab('archived')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              tab === 'archived'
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
        <div className="py-16 text-center">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs text-muted">Retrieving your events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <Card className="text-center py-16">
          <div className="w-12 h-12 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-foreground">{dict.dashboard.noEvents}</h3>
          <p className="text-xs text-muted mt-1 max-w-sm mx-auto">
            Create an invitation in seconds with our curated themes, automated RSVP tracking, and live guest space.
          </p>
          <Link href="/app/events/new" className="inline-block mt-4">
            <Button variant="primary" size="sm">
              <Plus className="w-3.5 h-3.5" />
              {dict.nav.create}
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <Card
              key={event.id}
              onClick={() => router.push(`/app/events/${event.id}`)}
              className="p-0 overflow-hidden hover:shadow-xl transition-all flex flex-col justify-between group cursor-pointer hover:border-primary/50 relative"
            >
              <div>
                {/* Cover art preview */}
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-black/10">
                  <img
                    src={event.coverPath}
                    alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-black/20" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <Badge variant={event.status === 'published' ? 'going' : 'pending'}>
                      {event.status === 'published' ? `✨ Live Celebration` : `✏️ In-Progress Draft`}
                    </Badge>
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-lg font-bold font-serif text-foreground truncate group-hover:text-primary transition-colors">
                    {event.title}
                  </h3>

                  <div className="space-y-1.5 text-xs text-muted">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                      <span>{new Date(event.startAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {event.location?.isOnline ? (
                        <Video className="w-3.5 h-3.5 text-primary shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                      )}
                      <span className="truncate">
                        {event.location?.isOnline ? 'Online via Meeting Link' : event.location?.name}
                      </span>
                    </div>
                  </div>

                  {/* Guest counters */}
                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-muted flex items-center gap-1.5 font-medium">
                      <Users className="w-3.5 h-3.5 text-primary" />
                      {event.stats.goingCount} {dict.dashboard.going}
                    </span>
                    <span className="text-muted">
                      {event.stats.totalHeadcount} headcount
                    </span>
                  </div>
                </div>
              </div>

              {/* Action footer */}
              <div
                className="p-4 bg-black/5 dark:bg-white/5 border-t border-border flex items-center justify-between gap-2"
                onClick={(e) => e.stopPropagation()}
              >
                <Link href={`/app/events/${event.id}?tab=guests`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">
                    {dict.dashboard.manage}
                  </Button>
                </Link>

                <Link href={`/i/${event.invitationToken}`} target="_blank">
                  <Button variant="outline" size="sm" title="View Public Invite">
                    <Share2 className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Non-intrusive bottom sponsored banner */}
      <AdBanner slotId="dashboard-bottom-banner" format="horizontal" />
    </div>
  );
}
