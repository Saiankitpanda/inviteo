'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EventModel, GuestRecord, Poll, Announcement, SharedLink, ReminderJob } from '@inviteo/domain';
import {
  Calendar,
  MapPin,
  Users,
  MessageSquare,
  BarChart2,
  Bell,
  Share2,
  ExternalLink,
  Plus,
  Send,
  Vote,
  Archive,
  CheckCircle,
  Copy,
  Music,
  ImagePlus,
  Upload,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import type { PhotoDoc } from '@/app/api/events/[eventId]/photos/route';
import { ACTIVITY_SUGGESTIONS, EMOJI_SET } from '@/lib/emoji';

export default function ManageEventPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { dict } = useAppTheme();

  const [event, setEvent] = useState<EventModel | null>(null);
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [links, setLinks] = useState<SharedLink[]>([]);
  const [reminders, setReminders] = useState<ReminderJob[]>([]);
  const [photos, setPhotos] = useState<PhotoDoc[]>([]);
  const [members, setMembers] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<'overview' | 'guests' | 'space' | 'reminders'>('overview');
  const [loading, setLoading] = useState(true);

  // Form states for space collaboration
  const [announcementTitle, setAnnouncementTitle] = useState('');
  const [announcementContent, setAnnouncementContent] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOption1, setPollOption1] = useState('');
  const [pollOption2, setPollOption2] = useState('');
  const [linkTitle, setLinkTitle] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [linkCategory, setLinkCategory] = useState<'playlist' | 'activity' | 'other'>('playlist');
  const [cohostName, setCohostName] = useState('');
  const [cohostEmail, setCohostEmail] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [reminderSubject, setReminderSubject] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderChannel, setReminderChannel] = useState<'email' | 'in_app'>('email');
  const [reminderAudience, setReminderAudience] = useState<'all' | 'going' | 'maybe' | 'pending'>('all');

  const [statusFilter, setStatusFilter] = useState<'all' | 'going' | 'maybe' | 'declined'>('all');

  const loadData = async () => {
    try {
      const [resEvent, resGuests, resPolls, resAnnounce, resLinks, resReminders, resPhotos, resMembers] = await Promise.all([
        fetch(`/api/events/${id}`),
        fetch(`/api/events/${id}/guests`),
        fetch(`/api/events/${id}/polls`),
        fetch(`/api/events/${id}/announcements`),
        fetch(`/api/events/${id}/links`),
        fetch(`/api/events/${id}/reminders`),
        fetch(`/api/events/${id}/photos`),
        fetch(`/api/events/${id}/members`),
      ]);

      const dataEvent = await resEvent.json();
      if (dataEvent.success) setEvent(dataEvent.event);

      const dataGuests = await resGuests.json();
      if (dataGuests.success) setGuests(dataGuests.guests);

      const dataPolls = await resPolls.json();
      if (dataPolls.success) setPolls(dataPolls.polls);

      const dataAnnounce = await resAnnounce.json();
      if (dataAnnounce.success) setAnnouncements(dataAnnounce.announcements);

      const dataLinks = await resLinks.json();
      if (dataLinks.success) setLinks(dataLinks.links);

      const dataReminders = await resReminders.json();
      if (dataReminders.success) setReminders(dataReminders.reminders);

      const dataPhotos = await resPhotos.json();
      if (dataPhotos.success) setPhotos(dataPhotos.photos);

      const dataMembers = await resMembers.json();
      if (dataMembers.success) setMembers(dataMembers.members);
    } catch (e) {
      console.error('Failed to load event data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  // Auto-draft the reminder from the event details (owner can edit or send as-is)
  useEffect(() => {
    if (!event || reminderSubject || reminderMessage) return;
    const when = new Date(event.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
    setReminderSubject(`Reminder: ${event.title}`);
    setReminderMessage(
      `Just a reminder about ${event.title} on ${when}${event.location?.name ? ` at ${event.location.name}` : ''}. See you there!`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementContent) return;
    try {
      const res = await fetch(`/api/events/${id}/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: announcementTitle,
          content: announcementContent,
          isPinned: false,
          authorId: user?.uid || 'demo-host-1',
          authorName: user?.displayName || 'Host',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAnnouncements([data.announcement, ...announcements]);
        setAnnouncementTitle('');
        setAnnouncementContent('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestion || !pollOption1 || !pollOption2) return;
    try {
      const res = await fetch(`/api/events/${id}/polls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: pollQuestion,
          options: [pollOption1, pollOption2],
          allowMultiple: false,
          creatorId: user?.uid || 'demo-host-1',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPolls([data.poll, ...polls]);
        setPollQuestion('');
        setPollOption1('');
        setPollOption2('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleVotePoll = async (pollId: string, optionId: string) => {
    try {
      const res = await fetch(`/api/events/${id}/polls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          pollId,
          voterId: user?.uid || 'guest_' + Math.random().toString(36).substring(7),
          optionIds: [optionId],
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Refresh polls
        const refreshed = await fetch(`/api/events/${id}/polls`).then((r) => r.json());
        if (refreshed.success) setPolls(refreshed.polls);
      } else {
        alert(data.error || 'Vote could not be submitted');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderSubject || !reminderMessage) return;
    try {
      const res = await fetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scheduledAt: new Date(Date.now() + 3600000).toISOString(),
          audience: reminderAudience,
          subject: reminderSubject,
          message: reminderMessage,
          channel: reminderChannel,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders([data.reminder, ...reminders]);
        setReminderSubject('');
        setReminderMessage('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExecuteReminderWorker = async (jobId: string) => {
    try {
      const res = await fetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'deliver_now',
          jobId,
        }),
      });
      const data = await res.json();
      if (data.success) {
        alert(data.message);
        // Refresh reminders
        const refreshed = await fetch(`/api/events/${id}/reminders`).then((r) => r.json());
        if (refreshed.success) setReminders(refreshed.reminders);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle || !linkUrl) return;
    try {
      const res = await fetch(`/api/events/${id}/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: linkTitle,
          url: linkUrl,
          category: linkCategory,
          creatorId: user?.uid || 'demo-host-1',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLinks([data.link, ...links]);
        setLinkTitle('');
        setLinkUrl('');
      } else {
        alert(data.error || 'Link could not be added');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const applySuggestion = (title: string) => {
    setLinkTitle(title);
    setLinkCategory('activity');
  };

  const handleAddCohost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cohostName.trim()) return;
    try {
      const res = await fetch(`/api/events/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName: cohostName.trim(), email: cohostEmail.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setMembers([...members, data.member]);
        setCohostName('');
        setCohostEmail('');
      } else {
        alert(data.error || 'Co-host could not be added');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveCohost = async (memberId: string) => {
    try {
      const res = await fetch(`/api/events/${id}/members?memberId=${memberId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setMembers(members.filter((m) => m.id !== memberId));
      else alert(data.error || 'Co-host could not be removed');
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveLink = async (linkId: string) => {
    try {
      const res = await fetch(`/api/events/${id}/links?linkId=${linkId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setLinks(links.filter((l) => l.id !== linkId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoFile) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', photoFile);
      fd.append('uploaderId', user?.uid || 'demo-host-1');
      fd.append('uploaderName', user?.displayName || 'Host');
      const res = await fetch(`/api/events/${id}/photos`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setPhotos([data.photo, ...photos]);
        setPhotoFile(null);
        const input = document.getElementById('photo-input') as HTMLInputElement | null;
        if (input) input.value = '';
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = async (photoId: string) => {
    try {
      const res = await fetch(`/api/events/${id}/photos?photoId=${photoId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setPhotos(photos.filter((p) => p.id !== photoId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading || !event) {
    return (
      <div className="py-20 text-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-sm text-muted">Loading event details...</p>
      </div>
    );
  }

  const filteredGuests = guests.filter((g) => {
    if (statusFilter === 'all') return true;
    return g.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto py-4 space-y-6">
      {/* Top Bar Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 glass rounded-3xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-border">
            <img src={event.coverPath} alt="Cover" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-foreground">{event.title}</h1>
              <Badge variant={event.status === 'published' ? 'going' : 'pending'}>
                {event.status}
              </Badge>
            </div>
            <p className="text-xs text-muted mt-1 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(event.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}
              <span>•</span>
              <MapPin className="w-3.5 h-3.5" />
              {event.location.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href={`/i/${event.invitationToken}`} target="_blank">
            <Button variant="secondary" size="sm">
              <ExternalLink className="w-4 h-4" />
              View Live Invite
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              const url = `${window.location.origin}/i/${event.invitationToken}`;
              navigator.clipboard.writeText(url);
              alert('Public invitation link copied to clipboard!');
            }}
          >
            <Copy className="w-4 h-4" />
            Copy Link
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-6 text-sm font-semibold">
        {[
          { key: 'overview', label: 'Overview & RSVP Stats' },
          { key: 'guests', label: `Guest List (${guests.length})` },
          { key: 'space', label: 'Collaborative Event Space' },
          { key: 'reminders', label: 'Reminders & Notifications' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`pb-3 border-b-2 transition-all ${
              activeTab === t.key
                ? 'border-primary text-primary'
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="text-center">
            <span className="text-xs font-semibold text-muted uppercase">Attending Guests</span>
            <div className="text-3xl font-bold font-serif text-success mt-2">
              {event.stats.goingCount}
            </div>
            <span className="text-xs text-muted mt-1 block">Headcount: {event.stats.totalHeadcount}</span>
          </Card>

          <Card className="text-center">
            <span className="text-xs font-semibold text-muted uppercase">Maybe</span>
            <div className="text-3xl font-bold font-serif text-maybe mt-2">
              {event.stats.maybeCount}
            </div>
            <span className="text-xs text-muted mt-1 block">Pending confirmation</span>
          </Card>

          <Card className="text-center">
            <span className="text-xs font-semibold text-muted uppercase">Declined</span>
            <div className="text-3xl font-bold font-serif text-declined mt-2">
              {event.stats.declinedCount}
            </div>
            <span className="text-xs text-muted mt-1 block">Cannot attend</span>
          </Card>

          <Card className="text-center">
            <span className="text-xs font-semibold text-muted uppercase">Capacity</span>
            <div className="text-3xl font-bold font-serif text-foreground mt-2">
              {event.rsvpSettings.capacity ? `${event.stats.totalHeadcount} / ${event.rsvpSettings.capacity}` : 'Unlimited'}
            </div>
            <span className="text-xs text-muted mt-1 block">Guest limits</span>
          </Card>
        </div>

        {/* Co-hosts */}
        <Card className="mt-6">
          <h2 className="text-base font-serif font-bold text-foreground mb-1 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary" />
            {dict.space.cohostTitle}
          </h2>
          <p className="text-xs text-muted mb-4">{dict.space.cohostNote}</p>

          <form onSubmit={handleAddCohost} className="flex flex-col sm:flex-row gap-3 mb-5">
            <Input
              placeholder={dict.space.cohostNamePh}
              value={cohostName}
              onChange={(e) => setCohostName(e.target.value)}
              required
            />
            <Input
              placeholder={dict.space.cohostEmailPh}
              type="email"
              value={cohostEmail}
              onChange={(e) => setCohostEmail(e.target.value)}
            />
            <Button variant="primary" size="sm" type="submit" className="shrink-0">
              <Plus className="w-3.5 h-3.5" />
              {dict.space.addCoHost}
            </Button>
          </form>

          <div className="space-y-2">
            {members.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-border px-4 py-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center text-xs font-bold uppercase">
                    {(m.displayName || '?').slice(0, 1)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {m.displayName}
                      {m.role === 'owner' && <span className="ml-2 text-[10px] uppercase text-muted">owner</span>}
                    </p>
                    <p className="text-xs text-muted">{m.email || 'No email'}</p>
                  </div>
                </div>
                {m.role !== 'owner' && (
                  <button
                    onClick={() => handleRemoveCohost(m.id)}
                    className="text-xs text-declined hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {dict.space.remove}
                  </button>
                )}
              </div>
            ))}
          </div>
        </Card>
        </>
      )}

      {/* TAB 2: GUEST LIST */}
      {activeTab === 'guests' && (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-serif font-bold text-foreground">Registered Guests</h2>
            <div className="flex gap-2">
              {(['all', 'going', 'maybe', 'declined'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setStatusFilter(filter)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-colors ${
                    statusFilter === filter
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-black/5 dark:bg-white/5 text-muted hover:text-foreground'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {filteredGuests.length === 0 ? (
            <p className="text-xs text-muted py-8 text-center">No guests matched this filter.</p>
          ) : (
            <div className="divide-y divide-border overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-muted font-semibold uppercase">
                    <th className="py-3 px-4">Guest</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Headcount (+1)</th>
                    <th className="py-3 px-4">Notes / Dietary</th>
                    <th className="py-3 px-4">Responded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredGuests.map((g) => (
                    <tr key={g.id} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                      <td className="py-3 px-4 font-medium text-foreground">
                        <div className="flex items-center gap-2">
                          <span className="text-lg leading-none">{(g as any).avatarEmoji || '👤'}</span>
                          <span>{g.displayName}</span>
                        </div>
                        <div className="text-[11px] text-muted">{g.email || g.phoneNumber || 'Anonymous Guest'}</div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={g.status === 'going' ? 'going' : g.status === 'maybe' ? 'maybe' : 'declined'}>
                          {g.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 font-semibold text-foreground">
                        1 {g.plusOnes > 0 && `+ ${g.plusOnes}`}
                      </td>
                      <td className="py-3 px-4 text-muted">
                        {g.dietaryPreferences && <div className="text-foreground">🍽️ {g.dietaryPreferences}</div>}
                        {g.notes && <div>&quot;{g.notes}&quot;</div>}
                        {!g.dietaryPreferences && !g.notes && '—'}
                      </td>
                      <td className="py-3 px-4 text-muted">
                        {new Date(g.updatedAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* TAB 3: COLLABORATIVE EVENT SPACE */}
      {activeTab === 'space' && (
        <>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Announcements */}
          <div className="space-y-4">
            <Card>
              <h2 className="text-base font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-primary" />
                Post Host Announcement
              </h2>
              <form onSubmit={handlePostAnnouncement} className="space-y-3">
                <Input
                  placeholder="Announcement headline (e.g. Parking instructions)"
                  value={announcementTitle}
                  onChange={(e) => setAnnouncementTitle(e.target.value)}
                  required
                />
                <textarea
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-xs placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="Details for all invited guests..."
                  value={announcementContent}
                  onChange={(e) => setAnnouncementContent(e.target.value)}
                  required
                />
                <Button variant="primary" size="sm" type="submit">
                  <Send className="w-3.5 h-3.5" />
                  Publish Announcement
                </Button>
              </form>
            </Card>

            {/* Announcement feed */}
            <div className="space-y-3">
              {announcements.map((a) => (
                <Card key={a.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-foreground">{a.title}</h3>
                    <span className="text-[10px] text-muted">
                      {new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-muted mt-2 leading-relaxed">{a.content}</p>
                </Card>
              ))}
            </div>
          </div>

          {/* Interactive Polls */}
          <div className="space-y-4">
            <Card>
              <h2 className="text-base font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-primary" />
                Create Interactive Poll
              </h2>
              <form onSubmit={handleCreatePoll} className="space-y-3">
                <Input
                  placeholder="Question (e.g. Which cocktail should we feature?)"
                  value={pollQuestion}
                  onChange={(e) => setPollQuestion(e.target.value)}
                  required
                />
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Option 1"
                    value={pollOption1}
                    onChange={(e) => setPollOption1(e.target.value)}
                    required
                  />
                  <Input
                    placeholder="Option 2"
                    value={pollOption2}
                    onChange={(e) => setPollOption2(e.target.value)}
                    required
                  />
                </div>
                <Button variant="primary" size="sm" type="submit">
                  <Plus className="w-3.5 h-3.5" />
                  Add Poll
                </Button>
              </form>
            </Card>

            {/* Poll list */}
            <div className="space-y-3">
              {polls.map((p) => (
                <Card key={p.id} className="p-4 space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">{p.question}</h3>
                  <div className="space-y-2">
                    {p.options.map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => handleVotePoll(p.id, opt.id)}
                        className="w-full text-left p-2.5 rounded-xl border border-border bg-black/5 dark:bg-white/5 hover:border-primary/40 text-xs flex items-center justify-between transition-colors group"
                      >
                        <span className="font-medium group-hover:text-primary">{opt.text}</span>
                        <Badge variant="muted">{opt.voteCount} votes</Badge>
                      </button>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Music & Playlist + Photo Album */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
          {/* Music & Playlist */}
          <div className="space-y-4">
            <Card>
              <h2 className="text-base font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                <Music className="w-4 h-4 text-primary" />
                {dict.space.musicTitle}
              </h2>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {ACTIVITY_SUGGESTIONS.map((s) => (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => applySuggestion(s.title)}
                    className="text-[11px] px-2.5 py-1 rounded-full border border-border bg-black/5 dark:bg-white/5 text-muted hover:text-foreground hover:border-primary/40 transition-colors"
                  >
                    {s.emoji} {s.title}
                  </button>
                ))}
              </div>
              <form onSubmit={handleAddLink} className="space-y-3">
                <Input
                  placeholder={dict.space.linkTitlePh}
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  required
                />
                <Input
                  placeholder={dict.space.linkUrlPh}
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  required
                />
                <div className="flex flex-col gap-1.5 text-left">
                  <label className="text-xs font-semibold text-muted uppercase">{dict.space.linkCategory}</label>
                  <select
                    value={linkCategory}
                    onChange={(e) => setLinkCategory(e.target.value as any)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                  >
                    <option value="playlist">{dict.space.catPlaylist}</option>
                    <option value="activity">{dict.space.catActivity}</option>
                    <option value="other">{dict.space.catOther}</option>
                  </select>
                </div>
                <Button variant="primary" size="sm" type="submit">
                  <Plus className="w-3.5 h-3.5" />
                  {dict.space.addLink}
                </Button>
              </form>
            </Card>

            <div className="space-y-3">
              {links.length === 0 && (
                <p className="text-xs text-muted py-4 text-center">{dict.space.noLinks}</p>
              )}
              {links.map((l) => (
                <Card key={l.id} className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground truncate">{l.title}</p>
                    <a
                      href={l.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-primary hover:underline inline-flex items-center gap-1 mt-1"
                    >
                      {l.category === 'playlist' ? `▶ ${dict.space.listen}` : `↗ ${dict.space.open}`}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-muted">
                      {l.category}
                    </span>
                    <button
                      onClick={() => handleRemoveLink(l.id)}
                      className="text-xs text-declined hover:underline flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {dict.space.remove}
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Photo Album */}
          <div className="space-y-4">
            <Card>
              <h2 className="text-base font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                <ImagePlus className="w-4 h-4 text-primary" />
                {dict.space.photosTitle}
              </h2>
              <form onSubmit={handleUploadPhoto} className="space-y-3">
                <input
                  id="photo-input"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
                  className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  required
                />
                <Button variant="primary" size="sm" type="submit" isLoading={uploading} disabled={!photoFile}>
                  <Upload className="w-3.5 h-3.5" />
                  {dict.space.uploadPhoto}
                </Button>
              </form>
            </Card>

            {photos.length === 0 ? (
              <p className="text-xs text-muted py-4 text-center">{dict.space.noPhotos}</p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                {photos.map((p) => (
                  <div key={p.id} className="group relative overflow-hidden rounded-xl border border-border">
                    <img
                      src={`/api/events/${id}/photos/${p.id}/file`}
                      alt={dict.space.photoAlt}
                      className="aspect-square w-full object-cover"
                      loading="lazy"
                    />
                    <button
                      onClick={() => handleRemovePhoto(p.id)}
                      title={dict.space.remove}
                      className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </>
      )}

      {/* TAB 4: REMINDERS & NOTIFICATIONS */}
      {activeTab === 'reminders' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <Card>
            <h2 className="text-base font-serif font-bold text-foreground mb-1 flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              Schedule Event Reminder
            </h2>
            <p className="text-xs text-muted mb-3">{dict.space.reminderAuto}</p>
            <form onSubmit={handleCreateReminder} className="space-y-3">
              <Input
                label="Subject"
                placeholder="Can't wait to see you this Saturday!"
                value={reminderSubject}
                onChange={(e) => setReminderSubject(e.target.value)}
                required
              />
              <div className="flex flex-col gap-1.5 text-left">
                <label className="text-xs font-semibold text-muted uppercase">Audience</label>
                <select
                  value={reminderAudience}
                  onChange={(e) => setReminderAudience(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface text-foreground text-xs"
                >
                  <option value="all">All Guests (Entire Guest List)</option>
                  <option value="going">Only Confirmed &apos;Going&apos; Guests</option>
                  <option value="maybe">Tentative &apos;Maybe&apos; Guests</option>
                  <option value="pending">Unresponded Guests</option>
                </select>
              </div>
              <textarea
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-xs placeholder:text-muted"
                placeholder="Reminder message text..."
                value={reminderMessage}
                onChange={(e) => setReminderMessage(e.target.value)}
                required
              />
              <div className="flex flex-col gap-1.5 text-left">
                <label htmlFor="reminder-channel" className="text-xs font-semibold text-muted uppercase">
                  {dict.space.channelLabel}
                </label>
                <select
                  id="reminder-channel"
                  value={reminderChannel}
                  onChange={(e) => setReminderChannel(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="email">{dict.space.channelEmail}</option>
                  <option value="in_app">{dict.space.channelInApp}</option>
                </select>
              </div>
              <Button variant="primary" size="sm" type="submit">
                Queue Reminder
              </Button>
            </form>
          </Card>

          {/* Queued Reminders & Local Delivery Worker */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider">
              Reminder Dispatch Queue (Deterministic Local Worker)
            </h3>
            {reminders.map((r) => (
              <Card key={r.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-foreground">{r.subject}</span>
                    <Badge variant={r.status === 'delivered' ? 'going' : 'pending'}>
                      {r.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted mt-1">
                    Target: <span className="font-semibold text-foreground uppercase">{r.audience}</span> • Channel: {r.channel}
                    {r.deliveryCount !== undefined && ` • Sent to ${r.deliveryCount} guests`}
                  </p>
                </div>

                {r.status === 'queued' && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleExecuteReminderWorker(r.id)}
                  >
                    Execute Delivery Worker
                  </Button>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
