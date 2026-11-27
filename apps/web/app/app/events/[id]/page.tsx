'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { EventModel, GuestRecord, Poll, Announcement, SharedLink, ReminderJob } from '@inviteo/domain';
import { normalizeExternalUrl, isValidDriveUrl, buildGoogleMapsSearchUrl } from '@/lib/url';
import { createSharedPhotoAlbumFolder } from '@/lib/googleDriveAlbum';
import { createGoogleMeetLink, isValidMeetUrl } from '@/lib/googleMeet';
import { authFetch } from '@/lib/authFetch';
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
  Eye,
  EyeOff,
  Contact,
  CreditCard,
  Video,
  Pencil,
  CalendarPlus,
  Link2,
  AlarmClock,
} from 'lucide-react';
import Link from 'next/link';
import type { PhotoDoc } from '@/app/api/events/[eventId]/photos/route';
import { ACTIVITY_SUGGESTIONS, EMOJI_SET } from '@/lib/emoji';

export default function ManageEventPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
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

  const initialTab = (searchParams.get('tab') as 'overview' | 'guests' | 'space' | 'reminders' | 'invite') || 'overview';
  const [activeTab, setActiveTab] = useState<'overview' | 'guests' | 'space' | 'reminders' | 'invite'>(initialTab);
  const [loading, setLoading] = useState(true);

  // Invite-out form state + saved contacts autofill
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [savedContacts, setSavedContacts] = useState<Array<{ name: string; phone: string; email: string }>>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('inviteo_saved_contacts');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedContacts(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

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
  const [cohostPhone, setCohostPhone] = useState('');
  const [cohostEmail, setCohostEmail] = useState('');
  const [cohostViaLink, setCohostViaLink] = useState(false);
  const [cohostInviteUrl, setCohostInviteUrl] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isPhotoPrivate, setIsPhotoPrivate] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reminderSubject, setReminderSubject] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderChannel, setReminderChannel] = useState<'email' | 'in_app' | 'push'>('email');
  const [reminderAudience, setReminderAudience] = useState<'all' | 'going' | 'maybe' | 'pending'>('all');
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [guestEditForm, setGuestEditForm] = useState({
    displayName: '',
    email: '',
    phoneNumber: '',
    notes: '',
    dietaryPreferences: '',
  });

  // Google Drive Album link & on-demand help
  const [driveAlbumUrl, setDriveAlbumUrl] = useState('');
  const [savingDrive, setSavingDrive] = useState(false);
  const [generatingDrive, setGeneratingDrive] = useState(false);
  const [showDriveHelp, setShowDriveHelp] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState(false);
  const [generatingMeet, setGeneratingMeet] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'all' | 'going' | 'maybe' | 'declined'>('all');

  // Edit event state (PATCH)
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    startAt: '',
    locationName: '',
    address: '',
    costPerPerson: '',
    onlineUrl: '',
    dressCode: '',
    foodInfo: '',
    parkingInfo: '',
    accommodationInfo: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const loadData = async () => {
    try {
      // Event first so Manage/Edit can paint quickly on 4GB devices
      const resEvent = await authFetch(`/api/events/${id}`);
      const dataEvent = await resEvent.json();
      if (dataEvent.success) {
        setEvent(dataEvent.event);
        if (dataEvent.event?.driveAlbumUrl) {
          setDriveAlbumUrl(dataEvent.event.driveAlbumUrl);
        }
      }
      setLoading(false);

      const [resGuests, resPolls, resAnnounce, resLinks, resReminders, resPhotos, resMembers] = await Promise.all([
        authFetch(`/api/events/${id}/guests`),
        authFetch(`/api/events/${id}/polls`),
        authFetch(`/api/events/${id}/announcements`),
        authFetch(`/api/events/${id}/links`),
        authFetch(`/api/events/${id}/reminders`),
        authFetch(`/api/events/${id}/photos?includeHidden=true`),
        authFetch(`/api/events/${id}/members`),
      ]);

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
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  // Deep-link from invite "Manage" → open the edit form immediately
  useEffect(() => {
    if (!event || searchParams.get('edit') !== '1' || editing) return;
    setEditForm({
      title: event.title || '',
      description: event.description || '',
      startAt: event.startAt ? new Date(event.startAt).toISOString().slice(0, 16) : '',
      locationName: event.location?.name || '',
      address: event.location?.address || '',
      costPerPerson: event.costPerPerson ? String(event.costPerPerson) : '',
      onlineUrl: event.location?.onlineUrl || '',
      dressCode: (event as any).dressCode || '',
      foodInfo: (event as any).foodInfo || '',
      parkingInfo: (event as any).parkingInfo || '',
      accommodationInfo: (event as any).accommodationInfo || '',
    });
    setEditing(true);
    setSavedMsg(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?.id, searchParams]);

  // Auto-draft reminder
  useEffect(() => {
    if (!event || reminderSubject || reminderMessage) return;
    const when = new Date(event.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
    setReminderSubject(`Reminder: ${event.title}`);
    setReminderMessage(
      `Just a reminder about ${event.title} on ${when}${event.location?.name ? ` at ${event.location.name}` : ''}. See you there!`
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);

  const handleOpenDriveToCreateFolder = () => {
    window.open('https://drive.google.com/drive/my-drive', '_blank', 'noopener,noreferrer');
    setShowDriveHelp(true);
  };

  const persistDriveAlbumUrl = async (url: string) => {
    const res = await authFetch(`/api/events/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ driveAlbumUrl: url.trim() }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to update Drive album link');
    setEvent(data.event);
    setDriveAlbumUrl(url.trim());
    setDriveSuccess(true);
    setTimeout(() => setDriveSuccess(false), 3000);
  };

  const handleSaveDriveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveAlbumUrl.trim()) return;
    setSavingDrive(true);
    try {
      await persistDriveAlbumUrl(driveAlbumUrl.trim());
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingDrive(false);
    }
  };

  const handleGenerateDriveAlbum = async () => {
    setGeneratingDrive(true);
    try {
      const { url } = await createSharedPhotoAlbumFolder(event?.title || 'Event', user);
      setDriveAlbumUrl(url);
      await persistDriveAlbumUrl(url);
    } catch (err: any) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in was cancelled.'
          : err?.message || 'Could not create Drive folder.';
      alert(
        `${msg}\n\nTip: Enable Drive API for project inviteo-2411 (and billing if asked), allow Drive in the Google popup, or paste a folder link manually.`
      );
    } finally {
      setGeneratingDrive(false);
    }
  };

  const handleGenerateMeetLink = async () => {
    setGeneratingMeet(true);
    try {
      const { meetUrl } = await createGoogleMeetLink(
        {
          title: event?.title || 'Event',
          startAt: event?.startAt || null,
          endAt: event?.endAt || null,
          timeZone: event?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        },
        user
      );
      setEditForm((prev) => ({ ...prev, onlineUrl: meetUrl }));
      const res = await authFetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: {
            name: event?.location?.name || 'Online Virtual Space',
            address: event?.location?.address || '',
            isOnline: true,
            onlineUrl: meetUrl,
            hideUntilRsvp: Boolean(event?.location?.hideUntilRsvp),
          },
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Failed to save Meet link');
      setEvent(data.event);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 2500);
    } catch (err: any) {
      const msg =
        err?.code === 'auth/popup-closed-by-user'
          ? 'Google sign-in was cancelled.'
          : err?.message || 'Could not create Google Meet link.';
      alert(`${msg}\n\nTip: Allow Calendar access in the Google popup, or paste a Meet link manually.`);
    } finally {
      setGeneratingMeet(false);
    }
  };

  const handlePostAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementTitle || !announcementContent) return;
    try {
      const res = await authFetch(`/api/events/${id}/announcements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: announcementTitle,
          content: announcementContent,
          authorName: user?.displayName || 'Host',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setAnnouncements([data.announcement, ...announcements]);
        setAnnouncementTitle('');
        setAnnouncementContent('');
      }
    } catch (e) {
      console.error('Failed to post announcement:', e);
    }
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestion || !pollOption1 || !pollOption2) return;
    try {
      const res = await authFetch(`/api/events/${id}/polls`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: pollQuestion,
          options: [pollOption1, pollOption2],
        }),
      });
      const data = await res.json();
      if (data.success) {
        setPolls([data.poll, ...polls]);
        setPollQuestion('');
        setPollOption1('');
        setPollOption2('');
      }
    } catch (e) {
      console.error('Failed to create poll:', e);
    }
  };

  const handleVotePoll = async (pollId: string, optionId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/polls`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pollId, optionId, voterUid: user?.uid || 'guest-anon' }),
      });
      const data = await res.json();
      if (data.success) {
        setPolls(polls.map((p) => (p.id === pollId ? data.poll : p)));
      }
    } catch (e) {
      console.error('Failed to vote:', e);
    }
  };

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkTitle || !linkUrl) return;
    try {
      const res = await authFetch(`/api/events/${id}/links`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: linkTitle,
          url: linkUrl,
          category: linkCategory,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setLinks([data.link, ...links]);
        setLinkTitle('');
        setLinkUrl('');
      }
    } catch (e) {
      console.error('Failed to add link:', e);
    }
  };

  const applySuggestion = (title: string) => {
    setLinkTitle(title);
    setLinkCategory('activity');
  };

  const handleCreateReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reminderSubject || !reminderMessage) return;
    try {
      const res = await authFetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: reminderSubject,
          message: reminderMessage,
          channel: reminderChannel,
          audience: reminderAudience,
          scheduledAt: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders([data.reminder, ...reminders]);
        setReminderSubject('');
        setReminderMessage('');
      }
    } catch (e) {
      console.error('Failed to create reminder:', e);
    }
  };

  const handleExecuteReminderWorker = async (reminderId: string) => {
    try {
      const job = reminders.find((r) => r.id === reminderId);
      if (job?.channel === 'push') {
        const ok = await requestWebNotificationPermission();
        if (ok) {
          new Notification(job.subject || event?.title || 'inviteo reminder', {
            body: job.message,
            icon: '/favicon.ico',
          });
        }
      }
      const res = await authFetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deliver_now', jobId: reminderId }),
      });
      const data = await res.json();
      if (data.success) {
        setReminders(
          reminders.map((r) =>
            r.id === reminderId
              ? ({
                  ...r,
                  ...(data.reminder || {}),
                  status: 'delivered',
                  deliveryCount: data.deliveryCount ?? data.reminder?.deliveryCount ?? r.deliveryCount,
                } as ReminderJob)
              : r
          )
        );
        alert(
          `Dispatched successfully! Processed for ${data.deliveryCount ?? data.dispatchedTo ?? 0} guests.`
        );
      }
    } catch (e) {
      console.error('Failed to dispatch reminder:', e);
    }
  };

  const handleAddCohost = async (e?: React.FormEvent, customData?: { name: string; phone?: string; email?: string }) => {
    if (e) e.preventDefault();
    const name = (customData?.name || cohostName).trim();
    const phone = (customData?.phone || cohostPhone).trim();
    const email = (customData?.email || cohostEmail).trim();

    if (!name) return;
    try {
      const res = await authFetch(`/api/events/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: name,
          phoneNumber: phone || undefined,
          email: email || undefined,
          role: 'cohost',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setMembers([...members, data.member]);
        setCohostName('');
        setCohostPhone('');
        setCohostEmail('');
        if (customData) alert(`✓ ${name} added as co-host!`);
      } else {
        alert(data.error || 'Could not add co-host');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handlePickCohostFromDevice = async () => {
    if ('contacts' in navigator && 'ContactsManager' in window) {
      try {
        const props = ['name', 'tel', 'email'];
        const picked = await (navigator as any).contacts.select(props, { multiple: false });
        if (picked && picked.length > 0) {
          const contact = picked[0];
          const name = (contact.name && contact.name[0]) || '';
          const phone = (contact.tel && contact.tel[0]) || '';
          const email = (contact.email && contact.email[0]) || '';
          if (name) {
            setCohostName(name);
            setCohostPhone(phone);
            setCohostEmail(email);
          }
        }
      } catch (err: any) {
        console.warn('Contact picker cancelled:', err);
      }
    } else {
      alert('The device Contact Picker is supported on mobile browsers. You can type their phone number directly!');
    }
  };

  const handlePromoteContactToCohost = async (guest: GuestRecord) => {
    await handleAddCohost(undefined, {
      name: guest.displayName,
      phone: guest.phoneNumber,
      email: guest.email,
    });
  };

  const handleRemoveCohost = async (memberId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/members?memberId=${encodeURIComponent(memberId)}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        setMembers(members.filter((m) => m.id !== memberId));
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleToggleCohostLink = async (enabled: boolean) => {
    setCohostViaLink(enabled);
    if (!enabled) {
      setCohostInviteUrl('');
      return;
    }
    try {
      const res = await authFetch(`/api/events/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'enable_invite_link' }),
      });
      const data = await res.json();
      if (data.success && data.inviteUrl) {
        setCohostInviteUrl(data.inviteUrl);
      } else if (data.success && data.token) {
        const url = `${window.location.origin}/app/events/${id}?cohostToken=${data.token}`;
        setCohostInviteUrl(url);
      } else {
        const fallback = `${window.location.origin}/app/events/${id}?cohost=invite`;
        setCohostInviteUrl(fallback);
      }
    } catch {
      setCohostInviteUrl(`${window.location.origin}/app/events/${id}?cohost=invite`);
    }
  };

  const startEditGuest = (guest: GuestRecord) => {
    setEditingGuestId(guest.id);
    setGuestEditForm({
      displayName: guest.displayName || '',
      email: guest.email || '',
      phoneNumber: guest.phoneNumber || '',
      notes: guest.notes || '',
      dietaryPreferences: guest.dietaryPreferences || '',
    });
  };

  const handleSaveGuestEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuestId) return;
    try {
      const res = await authFetch(`/api/events/${id}/guests`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId: editingGuestId, ...guestEditForm }),
      });
      const data = await res.json();
      if (data.success) {
        setGuests(guests.map((g) => (g.id === editingGuestId ? (data.guest as GuestRecord) : g)));
        setEditingGuestId(null);
      } else {
        alert(data.error || 'Could not update guest');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const buildGoogleCalendarUrl = () => {
    if (!event) return '#';
    const start = new Date(event.startAt);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d: Date) =>
      d
        .toISOString()
        .replace(/[-:]/g, '')
        .replace(/\.\d{3}/, '');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: event.title,
      dates: `${fmt(start)}/${fmt(end)}`,
      details: reminderMessage || event.description || '',
      location: event.location?.name || event.location?.address || '',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  };

  const requestWebNotificationPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Web notifications are not supported in this browser.');
      return false;
    }
    if (Notification.permission === 'granted') return true;
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim()) return;
    try {
      const res = await authFetch(`/api/events/${id}/guests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: contactName.trim(),
          phoneNumber: contactPhone.trim() || undefined,
          email: contactEmail.trim() || undefined,
          status: 'pending',
          avatarEmoji: '💌',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setGuests([data.guest, ...guests]);
        const entry = {
          name: contactName.trim(),
          phone: contactPhone.trim(),
          email: contactEmail.trim(),
        };
        setSavedContacts((prev) => {
          const next = [entry, ...prev.filter((c) => c.name.toLowerCase() !== entry.name.toLowerCase())].slice(0, 20);
          try {
            localStorage.setItem('inviteo_saved_contacts', JSON.stringify(next));
          } catch {
            // ignore
          }
          return next;
        });
        setContactName('');
        setContactPhone('');
        setContactEmail('');
      } else {
        alert(data.error || 'Could not add contact');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Standard W3C Contacts Picker API integration (with WhatsApp direct share fallback)
  const handleSelectSystemContacts = async () => {
    if ('contacts' in navigator && 'ContactsManager' in window) {
      try {
        const props = ['name', 'tel', 'email'];
        const contacts = await (navigator as any).contacts.select(props, { multiple: true });
        if (contacts && contacts.length > 0) {
          for (const c of contacts) {
            const name = (c.name && c.name[0]) || 'Friend';
            const tel = (c.tel && c.tel[0]) || '';
            const email = (c.email && c.email[0]) || '';
            await authFetch(`/api/events/${id}/guests`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                displayName: name,
                phoneNumber: tel || undefined,
                email: email || undefined,
                status: 'pending',
                avatarEmoji: '💌',
              }),
            });
          }
          await loadData();
          alert(`Successfully imported ${contacts.length} contact(s)!`);
        }
      } catch (err: any) {
        console.warn('Contact picker cancelled or failed:', err);
      }
    } else {
      // Desktop / unsupported browser fallback notice
      alert('The native Contact Picker is supported on mobile devices. You can add contact names and phones directly below!');
    }
  };

  const handleTogglePaid = async (guestId: string, paid: boolean) => {
    try {
      const res = await authFetch(`/api/events/${id}/guests`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId, paid }),
      });
      const data = await res.json();
      if (data.success) {
        setGuests(guests.map((g) => (g.id === guestId ? (data.guest as any) : g)));
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const inviteUrl = event ? `${typeof window !== 'undefined' ? window.location.origin : ''}/i/${event.invitationToken}` : '';

  const copyInviteLink = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleRemoveLink = async (linkId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/links?linkId=${linkId}`, { method: 'DELETE' });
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
      fd.append('isPrivate', isPhotoPrivate ? 'true' : 'false');
      const res = await authFetch(`/api/events/${id}/photos`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setPhotos([data.photo, ...photos]);
        setPhotoFile(null);
        setIsPhotoPrivate(false);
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

  const handleTogglePhotoVisibility = async (photoId: string, currentPrivate: boolean) => {
    try {
      const res = await authFetch(`/api/events/${id}/photos`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ photoId, isPrivate: !currentPrivate }),
      });
      const data = await res.json();
      if (data.success) {
        setPhotos(photos.map((p) => (p.id === photoId ? data.photo : p)));
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemovePhoto = async (photoId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/photos?photoId=${photoId}`, { method: 'DELETE' });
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

  // ---- CRUD handlers (event edit, archive, removals) ----
  const openEdit = () => {
    setEditForm({
      title: event.title || '',
      description: event.description || '',
      startAt: event.startAt ? new Date(event.startAt).toISOString().slice(0, 16) : '',
      locationName: event.location?.name || '',
      address: event.location?.address || '',
      costPerPerson: event.costPerPerson ? String(event.costPerPerson) : '',
      onlineUrl: event.location?.onlineUrl || '',
      dressCode: (event as any).dressCode || '',
      foodInfo: (event as any).foodInfo || '',
      parkingInfo: (event as any).parkingInfo || '',
      accommodationInfo: (event as any).accommodationInfo || '',
    });
    setEditing(true);
    setSavedMsg(false);
  };

  const saveEventChanges = async (republish = false) => {
    setSavingEdit(true);
    try {
      const payload: Record<string, unknown> = {
        title: editForm.title.trim() || event?.title,
        description: editForm.description,
        startAt: editForm.startAt ? new Date(editForm.startAt).toISOString() : undefined,
        location: {
          name: editForm.locationName.trim() || event?.location?.name || 'TBA',
          address: editForm.address,
          isOnline: Boolean(event?.location?.isOnline),
          onlineUrl: editForm.onlineUrl,
          hideUntilRsvp: Boolean(event?.location?.hideUntilRsvp),
        },
        costPerPerson: editForm.costPerPerson ? Number(editForm.costPerPerson) : 0,
        dressCode: editForm.dressCode,
        foodInfo: editForm.foodInfo,
        parkingInfo: editForm.parkingInfo,
        accommodationInfo: editForm.accommodationInfo,
      };
      const res = await authFetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not save changes');

      let latestEvent = data.event;
      if (republish) {
        const pubRes = await authFetch(`/api/events/${id}/publish`, { method: 'POST' });
        const pubData = await pubRes.json();
        if (pubData.success && pubData.event) {
          latestEvent = pubData.event;
        }
      }

      setEvent(latestEvent);
      setEditing(false);
      setSavedMsg(true);
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Could not save changes');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveEventChanges(false);
  };

  const handleArchive = async (action: 'archive' | 'unarchive') => {
    try {
      const res = await authFetch(`/api/events/${id}/archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not update event');
      setEvent(data.event);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveGuest = async (guestId: string) => {
    if (!confirm('Remove this guest from the event?')) return;
    try {
      const res = await authFetch(`/api/events/${id}/guests?guestId=${guestId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setGuests(guests.filter((g) => g.id !== guestId));
        const refreshed = await authFetch(`/api/events/${id}`).then((r) => r.json());
        if (refreshed.success) setEvent(refreshed.event);
      } else {
        alert(data.error || 'Could not remove guest');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemoveAnnouncement = async (announcementId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/announcements?announcementId=${announcementId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setAnnouncements(announcements.filter((a) => a.id !== announcementId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemovePoll = async (pollId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/polls?pollId=${pollId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setPolls(polls.filter((p) => p.id !== pollId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCancelReminder = async (jobId: string) => {
    try {
      const res = await authFetch(`/api/events/${id}/reminders?jobId=${jobId}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) setReminders(reminders.filter((r) => r.id !== jobId));
    } catch (err: any) {
      alert(err.message);
    }
  };

  const filteredGuests = guests.filter((g) => {
    if (statusFilter === 'all') return true;
    return g.status === statusFilter;
  });

  return (
    <div className="max-w-7xl mx-auto py-4 space-y-6">
      {/* Top Bar Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6 glass rounded-2xl">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border border-border">
            <img src={event.coverPath} alt="Cover" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-serif font-bold text-foreground">{event.title}</h1>
              <Badge variant={event.status === 'published' ? 'going' : 'pending'}>
                {event.status === 'published' ? `✨ Live Celebration` : `✏️ ${dict.dashboard.draftBadge}`}
              </Badge>
              {savedMsg && (
                <span role="status" className="text-xs font-semibold" style={{ color: 'var(--success)' }}>
                  ✓ Changes saved
                </span>
              )}
            </div>
            <p className="text-xs text-muted mt-1 flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(event.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}
              <span>•</span>
              {event.location?.isOnline ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
              {event.location?.isOnline ? 'Online Event' : event.location.name}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="secondary" size="sm" onClick={openEdit}>
            <Eye className="w-4 h-4" />
            Edit Event
          </Button>

          {event.status === 'archived' ? (
            <Button variant="outline" size="sm" onClick={() => handleArchive('unarchive')}>
              <EyeOff className="w-4 h-4" />
              Unarchive
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => handleArchive('archive')}>
              <EyeOff className="w-4 h-4" />
              Archive
            </Button>
          )}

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

      {/* Published Shareable Link Banner — Cross-Platform Sharing */}
      {(event.status === 'published' || searchParams.get('published') === '1') && event.invitationToken && (
        <Card className="p-4 border-primary/30 bg-primary/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="text-xs font-bold text-primary uppercase tracking-wider">
              {searchParams.get('published') === '1' ? 'Invitation Published & Ready to Share!' : 'Shareable Invitation Link'}
            </div>
            <p className="text-xs text-foreground font-mono truncate">
              {typeof window !== 'undefined' ? `${window.location.origin}/i/${event.invitationToken}` : `/i/${event.invitationToken}`}
            </p>
            <p className="text-[11px] text-muted">
              Host-only view: guest contact details &amp; controls here are private and hidden from invitees.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                const url = `${window.location.origin}/i/${event.invitationToken}`;
                navigator.clipboard?.writeText(url);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy Link'}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`You're invited to ${event.title}! RSVP here: ${typeof window !== 'undefined' ? `${window.location.origin}/i/${event.invitationToken}` : `/i/${event.invitationToken}`}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button type="button" variant="secondary" size="sm">
                <Share2 className="w-3.5 h-3.5" />
                WhatsApp
              </Button>
            </a>
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => {
                  const url = `${window.location.origin}/i/${event.invitationToken}`;
                  navigator.share({ title: event.title, text: `You're invited to ${event.title}!`, url }).catch(() => {});
                }}
              >
                <Share2 className="w-3.5 h-3.5" />
                Share
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Quick actions for hosts */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold text-muted">Quick actions for hosts</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => setActiveTab('space')}>
            <MessageSquare className="w-3.5 h-3.5" />
            Collect Info
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setActiveTab('reminders')}>
            <AlarmClock className="w-3.5 h-3.5" />
            Reminders
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setEditing(true);
              setActiveTab('overview');
            }}
          >
            <Users className="w-3.5 h-3.5" />
            Require Guest Approval
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={() => setActiveTab('invite')}>
            <Share2 className="w-3.5 h-3.5" />
            More
          </Button>
        </div>
      </div>

      {/* Edit event panel */}
      {editing && (
        <Card className="p-6">
          <h2 className="text-base font-serif font-bold text-foreground mb-4">Edit Event</h2>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
              <Input
                label="Date & Start Time"
                type="datetime-local"
                value={editForm.startAt}
                onChange={(e) => setEditForm({ ...editForm, startAt: e.target.value })}
              />
              <Input label="Venue" value={editForm.locationName} onChange={(e) => setEditForm({ ...editForm, locationName: e.target.value })} />
              <Input label="Address" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
              <Input
                label="Cost per person (0 = free)"
                type="number"
                min={0}
                value={editForm.costPerPerson}
                onChange={(e) => setEditForm({ ...editForm, costPerPerson: e.target.value })}
              />
              {event.location?.isOnline && (
                <div className="space-y-2 sm:col-span-2">
                  <Input
                    label="Meeting link"
                    value={editForm.onlineUrl}
                    onChange={(e) => setEditForm({ ...editForm, onlineUrl: e.target.value })}
                    placeholder="https://meet.google.com/..."
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={handleGenerateMeetLink}
                      isLoading={generatingMeet}
                      className="text-xs"
                    >
                      <Video className="w-3.5 h-3.5" />
                      Generate Google Meet
                    </Button>
                    {isValidMeetUrl(editForm.onlineUrl) && (
                      <a
                        href={normalizeExternalUrl(editForm.onlineUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open Meet
                      </a>
                    )}
                  </div>
                </div>
              )}
              <Input
                label="Dress Code"
                placeholder="e.g. Smart Casual / Traditional"
                value={editForm.dressCode}
                onChange={(e) => setEditForm({ ...editForm, dressCode: e.target.value })}
              />
              <Input
                label="Food & Drinks"
                placeholder="e.g. Full Buffet, Veg & Non-Veg"
                value={editForm.foodInfo}
                onChange={(e) => setEditForm({ ...editForm, foodInfo: e.target.value })}
              />
              <Input
                label="Parking Info"
                placeholder="e.g. Valet at Main Gate"
                value={editForm.parkingInfo}
                onChange={(e) => setEditForm({ ...editForm, parkingInfo: e.target.value })}
              />
              <Input
                label="Accommodation"
                placeholder="e.g. Room block / Nearby hotels"
                value={editForm.accommodationInfo}
                onChange={(e) => setEditForm({ ...editForm, accommodationInfo: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-xs font-semibold text-muted uppercase tracking-wider">Description</label>
              <textarea
                rows={3}
                value={editForm.description}
                onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground text-sm placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/40"
              />
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" size="sm" type="submit" isLoading={savingEdit}>
                Save Changes
              </Button>
              <Button
                variant="primary"
                size="sm"
                type="button"
                isLoading={savingEdit}
                onClick={() => saveEventChanges(true)}
              >
                <Share2 className="w-3.5 h-3.5" />
                Save &amp; Publish Again
              </Button>
              <Button variant="ghost" size="sm" type="button" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex border-b border-border gap-6 text-sm font-semibold overflow-x-auto">
        {[
          { key: 'overview', label: 'Overview & RSVP Stats' },
          { key: 'guests', label: `Guest List (${guests.length})` },
          { key: 'invite', label: dict.space.inviteTab },
          { key: 'space', label: 'Collaborative Event Space' },
          { key: 'reminders', label: 'Reminders & Notifications' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setActiveTab(t.key as any)}
            className={`pb-3 transition-colors relative whitespace-nowrap ${
              activeTab === t.key ? 'text-primary' : 'text-muted hover:text-foreground'
            }`}
          >
            {t.label}
            {activeTab === t.key && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card className="text-center p-4">
              <span className="text-xs font-semibold text-muted uppercase">Attending</span>
              <p className="text-3xl font-serif font-bold text-success mt-1">{event.stats.goingCount}</p>
            </Card>
            <Card className="text-center p-4">
              <span className="text-xs font-semibold text-muted uppercase">Maybe</span>
              <p className="text-3xl font-serif font-bold text-maybe mt-1">{event.stats.maybeCount}</p>
            </Card>
            <Card className="text-center p-4">
              <span className="text-xs font-semibold text-muted uppercase">Declined</span>
              <p className="text-3xl font-serif font-bold text-declined mt-1">{event.stats.declinedCount}</p>
            </Card>
            <Card className="text-center p-4">
              <span className="text-xs font-semibold text-muted uppercase">Headcount</span>
              <p className="text-3xl font-serif font-bold text-primary mt-1">{event.stats.totalHeadcount}</p>
            </Card>
          </div>

          {/* Performing Activities & Music Summary */}
          {((event as any).performers?.length > 0 || (event as any).musicUrl) && (
            <Card className="mt-6 p-5">
              <h3 className="text-sm font-serif font-bold text-foreground mb-3 flex items-center gap-2">
                <Music className="w-4 h-4 text-primary" />
                Featured Soundtrack & Performers
              </h3>
              {(event as any).musicUrl && (
                <p className="text-xs text-muted mb-2">
                  Soundtrack Link:{' '}
                  <a
                    href={normalizeExternalUrl((event as any).musicUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary underline font-medium"
                  >
                    {(event as any).musicUrl}
                  </a>
                </p>
              )}
              {(event as any).performers?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {(event as any).performers.map((p: any, i: number) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-xl bg-black/5 dark:bg-white/5 border border-border text-xs font-semibold text-foreground flex items-center gap-1.5"
                    >
                      <span>{p.emoji || '🎭'}</span>
                      <span>{p.name}</span>
                      <span className="text-muted font-normal">({p.role})</span>
                    </span>
                  ))}
                </div>
              )}
            </Card>
          )}

          {/* Venue & Google Maps Status */}
          <Card className="mt-6 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-sm font-serif font-bold text-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary" />
                {event.location?.isOnline ? 'Online Event Location' : 'Venue & Google Maps'}
              </h3>
              <p className="text-xs text-foreground font-medium">
                {event.location?.isOnline
                  ? event.location?.onlineUrl || 'Virtual meeting link not set'
                  : event.location?.name || 'Venue TBA'}
              </p>
              {!event.location?.isOnline && event.location?.address && (
                <p className="text-xs text-muted">{event.location.address}</p>
              )}
            </div>
            {event.location?.isOnline && (
              <div className="flex flex-wrap gap-2 shrink-0">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={handleGenerateMeetLink}
                  isLoading={generatingMeet}
                  className="text-xs"
                >
                  <Video className="w-3.5 h-3.5" />
                  {event.location?.onlineUrl ? 'Regenerate Meet' : 'Generate Google Meet'}
                </Button>
                {isValidMeetUrl(event.location?.onlineUrl) && (
                  <a
                    href={normalizeExternalUrl(event.location.onlineUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-semibold text-primary hover:bg-primary/10 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open Meet
                  </a>
                )}
              </div>
            )}
            {!event.location?.isOnline && (event.location?.address || event.location?.name) && (
              <a
                href={(event as any).mapsUrlOverride || buildGoogleMapsSearchUrl(event.location?.address || event.location?.name)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl border border-primary/40 bg-primary/10 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open in Google Maps
              </a>
            )}
          </Card>

          {/* Event Description & Guest Guide */}
          {(event.description ||
            (event as any).dressCode ||
            (event as any).foodInfo ||
            (event as any).parkingInfo ||
            (event as any).accommodationInfo) && (
            <Card className="mt-6 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-serif font-bold text-foreground">
                  Event Description &amp; Guest Guide
                </h3>
                <Button variant="ghost" size="sm" onClick={openEdit}>
                  Edit Details
                </Button>
              </div>
              {event.description && (
                <p className="text-xs text-muted leading-relaxed whitespace-pre-line">{event.description}</p>
              )}
              {((event as any).dressCode ||
                (event as any).foodInfo ||
                (event as any).parkingInfo ||
                (event as any).accommodationInfo) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(event as any).dressCode && (
                    <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border">
                      <p className="text-[11px] font-semibold text-muted uppercase">👗 Dress Code</p>
                      <p className="text-xs text-foreground mt-1">{(event as any).dressCode}</p>
                    </div>
                  )}
                  {(event as any).foodInfo && (
                    <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border">
                      <p className="text-[11px] font-semibold text-muted uppercase">🍽️ Food &amp; Drinks</p>
                      <p className="text-xs text-foreground mt-1">{(event as any).foodInfo}</p>
                    </div>
                  )}
                  {(event as any).parkingInfo && (
                    <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border">
                      <p className="text-[11px] font-semibold text-muted uppercase">🅿️ Parking</p>
                      <p className="text-xs text-foreground mt-1">{(event as any).parkingInfo}</p>
                    </div>
                  )}
                  {(event as any).accommodationInfo && (
                    <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border">
                      <p className="text-[11px] font-semibold text-muted uppercase">🏨 Accommodation</p>
                      <p className="text-xs text-foreground mt-1">{(event as any).accommodationInfo}</p>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}

          {/* Co-hosts & Collaborators */}
          <Card className="mt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-1">
              <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-primary" />
                {dict.space.cohostTitle}
              </h2>
              <Button variant="outline" size="sm" type="button" onClick={handlePickCohostFromDevice}>
                <Contact className="w-3.5 h-3.5 text-primary" />
                {dict.space.cohostPickBtn}
              </Button>
            </div>
            <p className="text-xs text-muted mb-4">{dict.space.cohostNote}</p>

            <form onSubmit={handleAddCohost} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
              <Input
                placeholder={dict.space.cohostNamePh}
                value={cohostName}
                onChange={(e) => setCohostName(e.target.value)}
                required
              />
              <Input
                placeholder={dict.space.cohostPhonePh}
                value={cohostPhone}
                onChange={(e) => setCohostPhone(e.target.value)}
                required
              />
              <Input
                placeholder={dict.space.cohostEmailPh}
                type="email"
                value={cohostEmail}
                onChange={(e) => setCohostEmail(e.target.value)}
              />
              <div className="sm:col-span-3">
                <Button variant="primary" size="sm" type="submit" className="shrink-0">
                  <Plus className="w-3.5 h-3.5" />
                  {dict.space.addCoHost}
                </Button>
              </div>
            </form>

            <div className="mb-5 p-3.5 rounded-2xl border border-border bg-black/5 dark:bg-white/5 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <Link2 className="w-3.5 h-3.5 text-primary" />
                    Add cohost via link
                  </p>
                  <p className="text-xs text-muted mt-0.5">Anyone with the link can become a host.</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cohostViaLink}
                  onClick={() => handleToggleCohostLink(!cohostViaLink)}
                  className={`relative w-11 h-6 rounded-full transition-colors ${
                    cohostViaLink ? 'bg-foreground' : 'bg-black/20 dark:bg-white/20'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                      cohostViaLink ? 'translate-x-5' : ''
                    }`}
                  />
                </button>
              </div>
              {cohostViaLink && cohostInviteUrl && (
                <div className="flex flex-col sm:flex-row gap-2 pt-1">
                  <Input value={cohostInviteUrl} readOnly />
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(cohostInviteUrl);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    {copied ? 'Copied' : 'Copy link'}
                  </Button>
                </div>
              )}
            </div>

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
                      <p className="text-xs text-muted">
                        {m.phoneNumber && <span className="mr-2">📱 {m.phoneNumber}</span>}
                        {m.email ? <span>✉️ {m.email}</span> : !m.phoneNumber && 'No contact info'}
                      </p>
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
        <div className="space-y-4">
          <Card className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-serif font-bold text-foreground">Guest List</h2>
                <p className="text-xs text-muted">
                  {guests.length === 0
                    ? 'No guests yet — import from contacts or add someone below.'
                    : `${guests.length} guest${guests.length === 1 ? '' : 's'} · edit anytime.`}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['all', 'going', 'maybe', 'declined'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setStatusFilter(filter)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors min-h-[36px] ${
                      statusFilter === filter
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-black/5 dark:bg-white/5 text-muted hover:text-foreground'
                    }`}
                  >
                    {filter === 'going' ? `Going (${guests.filter((g) => g.status === 'going').length})` : filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" type="button" onClick={handleSelectSystemContacts}>
                <Contact className="w-3.5 h-3.5" />
                Import from contacts
              </Button>
              <Button variant="outline" size="sm" type="button" onClick={() => setActiveTab('invite')}>
                <Share2 className="w-3.5 h-3.5" />
                Share invite link
              </Button>
            </div>

            <form onSubmit={handleAddContact} className="p-3 rounded-2xl border border-border bg-black/[0.02] dark:bg-white/[0.03] space-y-3">
              <p className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                Add guest manually
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Input
                  placeholder="Name"
                  autoComplete="name"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  required
                />
                <Input
                  placeholder="Phone"
                  autoComplete="tel"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
                <Input
                  placeholder="Email"
                  type="email"
                  autoComplete="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                />
              </div>
              <Button type="submit" variant="secondary" size="sm">
                <Plus className="w-3.5 h-3.5" />
                Add to guest list
              </Button>
            </form>

            {editingGuestId && (
              <form
                onSubmit={handleSaveGuestEdit}
                className="p-4 rounded-2xl border border-primary/30 bg-primary/5 space-y-3"
              >
                <p className="text-xs font-semibold text-primary uppercase tracking-wider">Edit guest details</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input
                    label="Name"
                    value={guestEditForm.displayName}
                    onChange={(e) => setGuestEditForm((f) => ({ ...f, displayName: e.target.value }))}
                    required
                  />
                  <Input
                    label="Phone"
                    value={guestEditForm.phoneNumber}
                    onChange={(e) => setGuestEditForm((f) => ({ ...f, phoneNumber: e.target.value }))}
                  />
                  <Input
                    label="Email"
                    type="email"
                    value={guestEditForm.email}
                    onChange={(e) => setGuestEditForm((f) => ({ ...f, email: e.target.value }))}
                  />
                  <Input
                    label="Dietary"
                    value={guestEditForm.dietaryPreferences}
                    onChange={(e) => setGuestEditForm((f) => ({ ...f, dietaryPreferences: e.target.value }))}
                  />
                </div>
                <Input
                  label="Notes"
                  value={guestEditForm.notes}
                  onChange={(e) => setGuestEditForm((f) => ({ ...f, notes: e.target.value }))}
                />
                <div className="flex gap-2">
                  <Button type="submit" variant="primary" size="sm">
                    Save guest
                  </Button>
                  <Button type="button" variant="secondary" size="sm" onClick={() => setEditingGuestId(null)}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}

            {filteredGuests.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <Users className="w-8 h-8 text-muted mx-auto opacity-50" />
                <p className="text-sm text-muted">
                  {guests.length === 0
                    ? 'Your guest list is empty. Import contacts or add a name above.'
                    : 'No guests matched this filter.'}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="text-muted font-semibold uppercase">
                      <th className="py-3 px-4">Guest</th>
                      <th className="py-3 px-4">Response Status</th>
                      <th className="py-3 px-4">Headcount (+1)</th>
                      <th className="py-3 px-4">+1 Guest Names</th>
                      <th className="py-3 px-4">Dietary &amp; Notes</th>
                      {(event as any).costPerPerson > 0 && (
                        <th className="py-3 px-4">{dict.space.upiCol} / {dict.space.paidLabel}</th>
                      )}
                      <th className="py-3 px-4">Responded</th>
                      <th className="py-3 px-4" aria-label="Actions" />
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
                          <Badge
                            variant={
                              g.status === 'going'
                                ? 'going'
                                : g.status === 'maybe'
                                ? 'maybe'
                                : g.status === 'declined'
                                ? 'declined'
                                : 'muted'
                            }
                          >
                            {g.status === 'going'
                              ? 'Accepted (Going)'
                              : g.status === 'declined'
                              ? 'Rejected (Declined)'
                              : g.status === 'maybe'
                              ? 'Tentative (Maybe)'
                              : 'Invited (Pending)'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 font-semibold text-foreground">
                          1 {g.plusOnes > 0 && `+ ${g.plusOnes}`}
                        </td>
                        <td className="py-3 px-4 text-foreground font-medium">
                          {((g as any).plusOneNames || []).length > 0 ? (
                            <div className="flex flex-wrap gap-1">
                              {(g as any).plusOneNames.map((name: string, i: number) => (
                                <span key={i} className="px-2 py-0.5 rounded-md bg-primary/10 text-primary text-[11px]">
                                  {name}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-muted">
                          {g.dietaryPreferences && <div className="text-foreground">🍽️ {g.dietaryPreferences}</div>}
                          {g.notes && <div>&quot;{g.notes}&quot;</div>}
                          {!g.dietaryPreferences && !g.notes && '—'}
                        </td>
                        {(event as any).costPerPerson > 0 && (
                          <td className="py-3 px-4">
                            <div className="text-[11px] text-muted">
                              ₹{(event as any).costPerPerson} × {g.plusOnes + 1}
                            </div>
                            {(g as any).upiId && <div className="text-[11px] font-mono text-foreground">{(g as any).upiId}</div>}
                            <button
                              onClick={() => handleTogglePaid(g.id, !(g as any).paid)}
                              className={`mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full transition-colors ${
                                (g as any).paid
                                  ? 'bg-success/20 text-success'
                                  : 'bg-black/5 dark:bg-white/5 text-muted hover:text-foreground'
                              }`}
                            >
                              {(g as any).paid ? `✓ ${dict.space.paidLabel}` : dict.space.markPaid}
                            </button>
                          </td>
                        )}
                        <td className="py-3 px-4 text-muted">
                          {g.respondedAt ? new Date(g.respondedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => startEditGuest(g)}
                              title="Edit guest"
                              className="p-1.5 rounded-lg text-muted hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRemoveGuest(g.id)}
                              title="Remove guest"
                              className="p-1.5 rounded-lg text-muted hover:text-declined hover:bg-declined/10 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Google Drive album — also on Guest List for discoverability */}
          <Card>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                Google Drive photo album
              </h2>
              <button
                type="button"
                onClick={() => setShowDriveHelp(!showDriveHelp)}
                className="text-[11px] text-primary hover:underline font-medium"
              >
                {showDriveHelp ? 'Hide help' : 'How it works'}
              </button>
            </div>
            <p className="text-xs text-muted mb-3">
              One tap creates a Drive folder guests can upload photos into.
            </p>
            <form onSubmit={handleSaveDriveAlbum} className="space-y-2">
              <div className="flex flex-col sm:flex-row gap-2">
                <Input
                  placeholder="https://drive.google.com/..."
                  value={driveAlbumUrl}
                  onChange={(e) => setDriveAlbumUrl(e.target.value)}
                />
                <Button
                  variant="primary"
                  size="sm"
                  type="button"
                  onClick={handleGenerateDriveAlbum}
                  isLoading={generatingDrive}
                  className="shrink-0 text-xs"
                >
                  Generate upload link
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  type="button"
                  onClick={handleOpenDriveToCreateFolder}
                  className="shrink-0 text-xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open Drive
                </Button>
                <Button variant="secondary" size="sm" type="submit" isLoading={savingDrive} className="shrink-0">
                  Save
                </Button>
              </div>
              {driveAlbumUrl && !isValidDriveUrl(driveAlbumUrl) && (
                <p className="text-xs text-amber-600">Use a valid Google Drive URL (drive.google.com/...).</p>
              )}
              {driveSuccess && (
                <p className="text-xs text-success font-medium">
                  Upload link ready — guests open it from the invite to add photos.
                </p>
              )}
              {showDriveHelp && (
                <ol className="mt-2 list-decimal list-inside text-xs text-muted space-y-1 leading-relaxed">
                  <li>Click Generate — we create a folder in your Google Drive.</li>
                  <li>Anyone with the link can upload (you stay the owner).</li>
                  <li>The link is saved on the invite automatically.</li>
                </ol>
              )}
            </form>
          </Card>
        </div>
      )}

      {/* TAB: INVITE & SHARE */}
      {activeTab === 'invite' && (
        <div className="max-w-2xl space-y-6">
          <Card>
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                <Share2 className="w-4 h-4 text-primary" />
                {dict.space.inviteTab}
              </h2>
              <Button variant="outline" size="sm" onClick={handleSelectSystemContacts}>
                <Contact className="w-3.5 h-3.5 text-primary" />
                Import from contacts
              </Button>
            </div>
            <p className="text-xs text-muted mb-4">{dict.space.shareNote}</p>

            <div className="flex flex-wrap gap-2 mb-3">
              <Button variant="primary" size="sm" onClick={copyInviteLink}>
                <Copy className="w-3.5 h-3.5" />
                {copied ? '✓ Copied' : dict.space.copyLink}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setActiveTab('reminders')}>
                <Bell className="w-3.5 h-3.5 text-primary" />
                Send Reminders
              </Button>
              <Link href={`/i/${event.invitationToken}`} target="_blank">
                <Button variant="outline" size="sm">
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Live Invite
                </Button>
              </Link>
            </div>
            <p className="text-[11px] text-muted mb-4 break-all bg-black/5 dark:bg-white/5 p-2 rounded-xl">
              {inviteUrl}
            </p>

            {savedContacts.length > 0 && (
              <div className="mb-3 space-y-1.5">
                <span className="text-[11px] font-semibold text-muted uppercase tracking-wider block">
                  Quick Autofill from Saved Contacts
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {savedContacts.slice(0, 6).map((c) => (
                    <button
                      key={`${c.name}-${c.phone}`}
                      type="button"
                      onClick={() => {
                        setContactName(c.name);
                        setContactPhone(c.phone);
                        setContactEmail(c.email);
                      }}
                      className="px-2.5 py-1 rounded-full border border-border bg-surface text-xs text-foreground hover:border-primary/60 transition-colors"
                    >
                      {c.name}{c.phone ? ` · ${c.phone}` : ''}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <Input
                  placeholder={dict.space.contactNamePh}
                  autoComplete="name"
                  list="inviteo-saved-contacts"
                  value={contactName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setContactName(val);
                    const match = savedContacts.find((c) => c.name.toLowerCase() === val.trim().toLowerCase());
                    if (match) {
                      if (match.phone) setContactPhone(match.phone);
                      if (match.email) setContactEmail(match.email);
                    }
                  }}
                  required
                />
                <datalist id="inviteo-saved-contacts">
                  {savedContacts.map((c) => (
                    <option key={`${c.name}-${c.phone}`} value={c.name} />
                  ))}
                </datalist>
              </div>
              <Input
                placeholder={dict.space.contactPhonePh}
                autoComplete="tel"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
              />
              <Input
                placeholder={dict.space.contactEmailPh}
                autoComplete="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
              />
              <div className="sm:col-span-3">
                <Button variant="primary" size="sm" type="submit">
                  <Plus className="w-3.5 h-3.5" />
                  {dict.space.addContact}
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider">
              Track Responses for Sent Invitations ({guests.length})
            </h3>
            {guests.map((g) => {
              const phone = String((g as any).phoneNumber || '').replace(/[^0-9+]/g, '');
              const waText = encodeURIComponent(
                `Hi ${g.displayName}! You're warmly invited to "${event.title}". Please view the invite & RSVP here: ${inviteUrl}`
              );
              const emailBody = encodeURIComponent(
                `Hi ${g.displayName}!\n\nYou are invited to ${event.title}.\n\nPlease view the details and confirm your RSVP here: ${inviteUrl}\n\nWarm regards!`
              );
              return (
                <Card key={g.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-foreground flex items-center gap-2 flex-wrap">
                      <span>{(g as any).avatarEmoji || '💌'}</span>
                      <span>{g.displayName}</span>
                      <Badge
                        variant={
                          g.status === 'going'
                            ? 'going'
                            : g.status === 'maybe'
                            ? 'maybe'
                            : g.status === 'declined'
                            ? 'declined'
                            : 'muted'
                        }
                      >
                        {g.status === 'going'
                          ? '✓ Accepted'
                          : g.status === 'declined'
                          ? '✕ Rejected'
                          : g.status === 'maybe'
                          ? '? Maybe'
                          : 'Pending Response'}
                      </Badge>
                    </p>
                    <p className="text-xs text-muted mt-1">
                      {(g as any).phoneNumber || (g as any).email || 'Direct Link / In-app'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {/* Make Co-host Button */}
                    <button
                      type="button"
                      onClick={() => handlePromoteContactToCohost(g)}
                      className="px-3 py-1.5 rounded-xl border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors flex items-center gap-1"
                      title="Make this contact a co-host"
                    >
                      <Users className="w-3 h-3" />
                      <span>Co-host</span>
                    </button>
                    {phone && (
                      <a
                        href={`https://wa.me/${phone}?text=${waText}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-xl bg-success/15 text-success text-xs font-semibold hover:bg-success/25 transition-colors"
                      >
                        {dict.space.sendWhatsApp}
                      </a>
                    )}
                    {(g as any).email && (
                      <a
                        href={`mailto:${(g as any).email}?subject=${encodeURIComponent(
                          `Invitation: ${event.title}`
                        )}&body=${emailBody}`}
                        className="px-3 py-1.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs font-semibold hover:bg-black/10 transition-colors"
                      >
                        {dict.space.sendEmail}
                      </a>
                    )}
                  </div>
                </Card>
              );
            })}
            {guests.length === 0 && (
              <p className="text-xs text-muted py-4 text-center">{dict.dashboard.noEvents}</p>
            )}
          </div>
        </div>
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
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted">
                          {new Date(a.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <button
                          onClick={() => handleRemoveAnnouncement(a.id)}
                          title="Remove announcement"
                          className="p-1 rounded-md text-muted hover:text-declined hover:bg-declined/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-foreground">{p.question}</h3>
                      <button
                        onClick={() => handleRemovePoll(p.id)}
                        title="Remove poll"
                        className="p-1 rounded-md text-muted hover:text-declined hover:bg-declined/10 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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

            {/* Photo Album with Public / Hidden toggle & Shared Google Drive Album */}
            <div className="space-y-4">
              {/* Google Drive Album Section */}
              <Card>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-base font-serif font-bold text-foreground flex items-center gap-2">
                    📁 Google Drive Shared Album
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowDriveHelp(!showDriveHelp)}
                    className="text-[11px] text-primary hover:underline font-medium inline-flex items-center gap-1"
                  >
                    ℹ️ {showDriveHelp ? 'Hide instructions' : 'How to get Drive link?'}
                  </button>
                </div>

                <form onSubmit={handleSaveDriveAlbum} className="space-y-2">
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Input
                      placeholder="Auto-generated or paste Drive folder link"
                      value={driveAlbumUrl}
                      onChange={(e) => setDriveAlbumUrl(e.target.value)}
                    />
                    <Button
                      variant="primary"
                      size="sm"
                      type="button"
                      onClick={handleGenerateDriveAlbum}
                      isLoading={generatingDrive}
                      className="shrink-0 text-xs"
                    >
                      Generate upload link
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={handleOpenDriveToCreateFolder}
                      className="shrink-0 text-xs"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Drive
                    </Button>
                    <Button variant="secondary" size="sm" type="submit" isLoading={savingDrive} className="shrink-0">
                      Save
                    </Button>
                    {isValidDriveUrl(driveAlbumUrl) && (
                      <a
                        href={normalizeExternalUrl(driveAlbumUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-success/40 bg-success/10 text-success text-xs font-semibold hover:bg-success/20 transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open album
                      </a>
                    )}
                  </div>
                  {driveAlbumUrl && !isValidDriveUrl(driveAlbumUrl) && (
                    <p className="text-xs text-amber-500 font-medium">
                      Use a valid Google Drive URL (https://drive.google.com/...)
                    </p>
                  )}
                  {driveSuccess && (
                    <p className="text-xs text-success font-medium">
                      Upload link saved — guests can add photos from the invite.
                    </p>
                  )}
                  {showDriveHelp && (
                    <div className="mt-3 p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-border text-xs text-foreground space-y-1.5 animate-in fade-in">
                      <p className="font-bold text-primary">Auto-generate photo upload link</p>
                      <ol className="list-decimal list-inside space-y-1 text-muted leading-relaxed">
                        <li>Click <strong>Generate upload link</strong> and allow Drive access in Google.</li>
                        <li>We create a folder in your Drive and share it so guests can upload.</li>
                        <li>The link is saved on the invite automatically.</li>
                      </ol>
                    </div>
                  )}
                </form>
              </Card>

              {/* In-app Uploaded Photos (Drive-first by default) */}
              {process.env.NEXT_PUBLIC_ENABLE_DIRECT_STORAGE === 'true' ? (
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
                    <div className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        id="photo-private"
                        checked={isPhotoPrivate}
                        onChange={(e) => setIsPhotoPrivate(e.target.checked)}
                        className="rounded border-border"
                      />
                      <label htmlFor="photo-private" className="text-xs text-foreground font-medium flex items-center gap-1">
                        {isPhotoPrivate ? <EyeOff className="w-3.5 h-3.5 text-muted" /> : <Eye className="w-3.5 h-3.5 text-success" />}
                        Hide from public (Only host can see)
                      </label>
                    </div>
                    <Button variant="primary" size="sm" type="submit" isLoading={uploading} disabled={!photoFile}>
                      <Upload className="w-3.5 h-3.5" />
                      {dict.space.uploadPhoto}
                    </Button>
                  </form>
                </Card>
              ) : (
                <Card className="p-4 border-dashed">
                  <p className="text-xs text-muted leading-relaxed">
                    📸 <strong>Google Drive Album</strong> keeps your event photos free &amp; unlimited. Need direct in-app cloud photo hosting?{' '}
                    <a
                      href="mailto:support@inviteo.app?subject=Direct%20Photo%20Hosting%20Request"
                      className="text-primary font-semibold hover:underline"
                    >
                      Reach out to us
                    </a>
                    .
                  </p>
                </Card>
              )}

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
                      {/* Privacy Badge */}
                      <span
                        className={`absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${
                          p.isPrivate ? 'bg-black/70 text-white' : 'bg-success/80 text-white'
                        }`}
                      >
                        {p.isPrivate ? 'Hidden' : 'Public'}
                      </span>

                      <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleTogglePhotoVisibility(p.id, Boolean(p.isPrivate))}
                          title={p.isPrivate ? 'Make Public' : 'Hide from Public'}
                          className="p-1 rounded-lg bg-black/60 text-white hover:bg-black/80"
                        >
                          {p.isPrivate ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleRemovePhoto(p.id)}
                          title={dict.space.remove}
                          className="p-1 rounded-lg bg-black/60 text-white hover:bg-declined"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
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
              <AlarmClock className="w-4 h-4 text-primary" />
              Auto-Reminders
            </h2>
            <p className="text-xs text-muted mb-3">
              Email guests, ping the browser, and add the event to Google Calendar.
            </p>

            <div className="flex flex-wrap gap-2 mb-4">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setReminderChannel('email')}
                className={reminderChannel === 'email' ? 'ring-2 ring-primary/40' : ''}
              >
                Email
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={async () => {
                  setReminderChannel('push');
                  await requestWebNotificationPermission();
                }}
                className={reminderChannel === 'push' ? 'ring-2 ring-primary/40' : ''}
              >
                Web notification
              </Button>
              <a
                href={buildGoogleCalendarUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-xl border border-border text-xs font-semibold hover:border-primary/40 transition-colors"
              >
                <CalendarPlus className="w-3.5 h-3.5 text-primary" />
                Add to Google Calendar
              </a>
            </div>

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
                  onChange={(e) => setReminderChannel(e.target.value as 'email' | 'in_app' | 'push')}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 dark:bg-surface/20 text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="email">Email</option>
                  <option value="push">Web notification</option>
                  <option value="in_app">In-app</option>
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

                <div className="flex items-center gap-2 shrink-0">
                  {r.status === 'queued' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleExecuteReminderWorker(r.id)}
                    >
                      Execute Delivery Worker
                    </Button>
                  )}
                  <button
                    onClick={() => handleCancelReminder(r.id)}
                    title="Cancel reminder"
                    className="p-1.5 rounded-lg text-muted hover:text-declined hover:bg-declined/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
