'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { DateTimeField } from '@/components/DateTimeField';
import { MeetLinkField } from '@/components/MeetLinkField';
import { toLocalInputValue } from '@/lib/dateTimeValue';
import { EventModel, GuestRecord, Poll, Announcement, SharedLink, ReminderJob } from '@inviteo/domain';
import { normalizeExternalUrl, isValidDriveUrl, buildGoogleMapsSearchUrl, buildGoogleCalendarUrl } from '@/lib/url';
import { authFetch } from '@/lib/authFetch';
import { trackPublicEvent } from '@/lib/analytics';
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
  Link2,
} from 'lucide-react';
import Link from 'next/link';
import type { PhotoDoc } from '@/app/api/events/[eventId]/photos/route';
import { ACTIVITY_SUGGESTIONS, EMOJI_SET } from '@/lib/emoji';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';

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
  const [copyNote, setCopyNote] = useState<string | null>(null);
  const [reminderNote, setReminderNote] = useState<string | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);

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
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isPhotoPrivate, setIsPhotoPrivate] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [reminderSubject, setReminderSubject] = useState('');
  const [reminderMessage, setReminderMessage] = useState('');
  const [reminderChannels, setReminderChannels] = useState<{ email: boolean; in_app: boolean; push: boolean }>({
    email: true,
    in_app: true,
    push: false,
  });
  const [reminderAudience, setReminderAudience] = useState<'all' | 'going' | 'maybe' | 'pending'>('all');
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [editGuestForm, setEditGuestForm] = useState({
    displayName: '',
    email: '',
    phoneNumber: '',
    notes: '',
    dietaryPreferences: '',
  });
  const [cohostInviteLink, setCohostInviteLink] = useState('');
  const [cohostLinkCopied, setCohostLinkCopied] = useState(false);
  const [hostComments, setHostComments] = useState<any[]>([]);

  // Google Drive Album link & on-demand help
  const [driveAlbumUrl, setDriveAlbumUrl] = useState('');
  const [savingDrive, setSavingDrive] = useState(false);
  const [showDriveHelp, setShowDriveHelp] = useState(false);
  const [driveSuccess, setDriveSuccess] = useState(false);
  const [googleNote, setGoogleNote] = useState('');

  useEffect(() => {
    try {
      const note = sessionStorage.getItem('inviteo-google-note');
      if (!note) return;
      sessionStorage.removeItem('inviteo-google-note');
      setGoogleNote(note);
    } catch {
      // ignore
    }
  }, []);

  const [statusFilter, setStatusFilter] = useState<'all' | 'going' | 'maybe' | 'declined'>('all');
  const [guestQuery, setGuestQuery] = useState('');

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
      const [resEvent, resGuests, resPolls, resAnnounce, resLinks, resReminders, resPhotos, resMembers] = await Promise.all([
        authFetch(`/api/events/${id}`),
        authFetch(`/api/events/${id}/guests`),
        authFetch(`/api/events/${id}/polls`),
        authFetch(`/api/events/${id}/announcements`),
        authFetch(`/api/events/${id}/links`),
        authFetch(`/api/events/${id}/reminders`),
        authFetch(`/api/events/${id}/photos?includeHidden=true`),
        authFetch(`/api/events/${id}/members`),
      ]);

      const dataEvent = await resEvent.json();
      if (dataEvent.success) {
        setEvent(dataEvent.event);
        if (dataEvent.event?.driveAlbumUrl) {
          setDriveAlbumUrl(dataEvent.event.driveAlbumUrl);
        }
      }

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

  useEffect(() => {
    const token = event?.invitationToken;
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/invitations/${token}/comments`);
        const data = await res.json();
        if (!cancelled && data.success) setHostComments(data.comments || []);
      } catch {
        // comments are optional for host overview
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [event?.invitationToken]);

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

  const handleSaveDriveAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!driveAlbumUrl.trim()) return;
    setSavingDrive(true);
    try {
      const res = await authFetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driveAlbumUrl: driveAlbumUrl.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setEvent(data.event);
        setDriveSuccess(true);
        setTimeout(() => setDriveSuccess(false), 3000);
      } else {
        alert(data.error || 'Failed to update Drive album link');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingDrive(false);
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
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'vote',
          pollId,
          optionIds: [optionId],
          voterId: user?.uid || 'guest-anon',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success || !data.poll) {
        alert(data.error || 'Could not record that vote.');
        return;
      }
      setPolls(polls.map((p) => (p.id === pollId ? data.poll : p)));
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Could not record that vote.');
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
    const channels = (['email', 'in_app', 'push'] as const).filter((c) => reminderChannels[c]);
    if (channels.length === 0) {
      alert('Pick at least one reminder channel (email, web notification, or push).');
      return;
    }
    try {
      const res = await authFetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: reminderSubject,
          message: reminderMessage,
          channel: channels[0],
          channels,
          audience: reminderAudience,
          scheduledAt: new Date().toISOString(),
          scheduledFor: new Date().toISOString(),
        }),
      });
      const data = await res.json();
      if (data.success) {
        const created = Array.isArray(data.reminders) ? data.reminders : [data.reminder];
        setReminders([...created, ...reminders]);
        setReminderSubject('');
        setReminderMessage('');
      }
    } catch (e) {
      console.error('Failed to create reminder:', e);
    }
  };

  const beginEditGuest = (guest: GuestRecord) => {
    setEditingGuestId(guest.id);
    setEditGuestForm({
      displayName: guest.displayName || '',
      email: guest.email || '',
      phoneNumber: guest.phoneNumber || '',
      notes: guest.notes || '',
      dietaryPreferences: guest.dietaryPreferences || '',
    });
  };

  const handleSaveGuestEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGuestId || !editGuestForm.displayName.trim()) return;
    try {
      const res = await authFetch(`/api/events/${id}/guests`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guestId: editingGuestId, ...editGuestForm }),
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

  const handleCreateCohostInviteLink = async () => {
    try {
      const res = await authFetch(`/api/events/${id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create_invite_link' }),
      });
      const data = await res.json();
      if (data.success && data.invite?.token) {
        const link = `${window.location.origin}/app/events/${id}?tab=overview&cohostInvite=${data.invite.token}`;
        setCohostInviteLink(link);
        await navigator.clipboard.writeText(link);
        setCohostLinkCopied(true);
        setTimeout(() => setCohostLinkCopied(false), 1800);
      } else {
        alert(data.error || 'Could not create co-host link');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleExecuteReminderWorker = async (reminderId: string) => {
    setReminderError(null);
    setReminderNote(null);
    try {
      const res = await authFetch(`/api/events/${id}/reminders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'deliver_now', jobId: reminderId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setReminderError(data.error || `Delivery failed (${res.status}).`);
        return;
      }
      setReminders(
        reminders.map((r) =>
          r.id === reminderId
            ? { ...r, status: 'delivered', deliveryCount: data.deliveryCount }
            : r
        )
      );
      setReminderNote(data.message || `Sent to ${data.deliveryCount ?? 0} guests.`);
    } catch (e) {
      setReminderError(e instanceof Error ? e.message : 'Delivery failed.');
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
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopied(true);
      setCopyNote(dict.space.copied);
      trackPublicEvent('invitation_link_copied');
    } catch {
      setCopied(false);
      setCopyNote(inviteUrl);
    }
    setTimeout(() => {
      setCopied(false);
      setCopyNote(null);
    }, 2500);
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
      startAt: event.startAt ? toLocalInputValue(event.startAt) : '',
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

  const handleCancelEvent = async () => {
    if (!confirm('Cancel this event? Guests will see that the gathering is cancelled.')) return;
    try {
      const res = await authFetch(`/api/events/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not cancel event');
      setEvent(data.event);
    } catch (err: any) {
      alert(err.message);
    }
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
    if (statusFilter !== 'all' && g.status !== statusFilter) return false;
    const query = guestQuery.trim().toLowerCase();
    if (!query) return true;
    return [g.displayName, g.email, g.phoneNumber, (g as any).notes]
      .some((value) => String(value || '').toLowerCase().includes(query));
  });

  const ev = event as any;
  const theme = getThemeById(ev.themeConfig?.themeId || event.templateId);
  const previewAccent = ev.themeConfig?.accentColor || ev.accentColor || theme.colors.primary;
  const previewMeta = [
    new Date(event.startAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
    event.location?.isOnline ? 'Online Event' : event.location?.name,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="max-w-7xl mx-auto py-4 space-y-6">
      {/* Host Preview & Console Header */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-6 p-6 glass rounded-3xl">
        <div className="w-full max-w-[260px] shrink-0">
          <EventPreview3D
            title={event.title}
            startAt={event.startAt}
            href={`/i/${event.invitationToken}`}
            actionLabel="View Live Invite"
            accentColor={previewAccent}
            metaText={previewMeta}
            coverImage={event.coverPath || undefined}
            emojis={ev.emojiDecorations}
          />
        </div>

        <div className="flex-1 min-w-0 w-full space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant={
                event.status === 'published' ? 'going' : event.status === 'cancelled' ? 'declined' : 'pending'
              }
            >
              {event.status === 'published'
                ? '✨ Live Celebration'
                : event.status === 'archived'
                ? 'Archived'
                : event.status === 'cancelled'
                ? 'Cancelled'
                : `✏️ ${dict.dashboard.draftBadge}`}
            </Badge>
            {savedMsg && (
              <span role="status" className="text-xs font-semibold" style={{ color: 'var(--success)' }}>
                ✓ Changes saved
              </span>
            )}
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-foreground leading-tight">
              {event.title}
            </h1>
            <div className="mt-2.5 flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-sm text-muted">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 shrink-0" />
                {new Date(event.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                {event.location?.isOnline ? <Video className="w-4 h-4 shrink-0" /> : <MapPin className="w-4 h-4 shrink-0" />}
                {event.location?.isOnline ? 'Online Event' : event.location.name}
              </span>
            </div>
          </div>

          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <Link href={`/i/${event.invitationToken}`} target="_blank">
              <Button variant="primary" size="sm">
                <ExternalLink className="w-4 h-4" />
                View Live Invite
              </Button>
            </Link>
            <Button
              variant="secondary"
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
            <Button variant="outline" size="sm" onClick={openEdit}>
              <Pencil className="w-4 h-4" />
              Edit Event
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted">
            {event.status === 'archived' ? (
              <button
                type="button"
                onClick={() => handleArchive('unarchive')}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Unarchive
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleArchive('archive')}
                className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
              >
                <EyeOff className="w-3.5 h-3.5" />
                Archive event
              </button>
            )}
            {event.status !== 'cancelled' && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={handleCancelEvent}
                  className="inline-flex items-center gap-1 text-[#FF3D9A] hover:underline"
                >
                  Cancel event
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Published Shareable Link Banner — Cross-Platform Sharing */}
      {googleNote && (
        <p className="rounded-2xl border border-[#FF3D9A] bg-[#221f1c] px-4 py-3 text-sm font-semibold text-[#FF3D9A]" role="status">
          {googleNote} The invitation is saved. Use Generate Meet link or Auto-create Drive Folder when you are ready.
        </p>
      )}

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

      {/* Edit event panel */}
      {editing && (
        <Card className="p-6">
          <h2 className="text-base font-serif font-bold text-foreground mb-4">Edit Event</h2>
          <form onSubmit={handleSaveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Title" value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} required />
              <div className="sm:col-span-2">
                <DateTimeField
                  label="Date & Start Time"
                  value={editForm.startAt}
                  onChange={(startAt) => setEditForm({ ...editForm, startAt })}
                />
              </div>
              <Input label="Venue" value={editForm.locationName} onChange={(e) => setEditForm({ ...editForm, locationName: e.target.value })} />
              <Input label="Address" value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} />
              <Input
                label="Cost per person (0 = free)"
                type="number"
                min={0}
                value={editForm.costPerPerson}
                onChange={(e) => setEditForm({ ...editForm, costPerPerson: e.target.value })}
              />
              <div className="sm:col-span-2">
                <MeetLinkField
                  value={editForm.onlineUrl}
                  onChange={(onlineUrl) => setEditForm({ ...editForm, onlineUrl })}
                  title={editForm.title}
                  startAt={editForm.startAt}
                />
              </div>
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
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" type="button" onClick={handleCreateCohostInviteLink}>
                  <Link2 className="w-3.5 h-3.5 text-primary" />
                  {cohostLinkCopied ? 'Link copied' : 'Invite via link'}
                </Button>
                <Button variant="outline" size="sm" type="button" onClick={handlePickCohostFromDevice}>
                  <Contact className="w-3.5 h-3.5 text-primary" />
                  {dict.space.cohostPickBtn}
                </Button>
              </div>
            </div>
            <p className="text-xs text-muted mb-4">{dict.space.cohostNote}</p>
            {cohostInviteLink && (
              <p className="text-[11px] text-muted mb-4 break-all rounded-xl bg-black/5 dark:bg-white/5 p-2">
                Co-host link: {cohostInviteLink}
              </p>
            )}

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
        <Card className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-serif font-bold text-foreground">Registered Guests &amp; Responses</h2>
            <input
              type="search"
              value={guestQuery}
              onChange={(e) => setGuestQuery(e.target.value)}
              placeholder="Search name, phone, or email"
              aria-label="Search guests"
              className="w-full sm:w-56 min-h-[44px] px-3 rounded-xl border border-border bg-surface text-xs text-foreground"
            />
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
                            onClick={() => beginEditGuest(g)}
                            title="Edit guest details"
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

          {editingGuestId && (
            <form
              onSubmit={handleSaveGuestEdit}
              className="mt-4 rounded-2xl border border-border bg-black/5 dark:bg-white/5 p-4 space-y-3"
            >
              <h3 className="text-sm font-semibold text-foreground">Edit guest details</h3>
              <p className="text-xs text-muted">
                Prefill from contacts when inviting, then correct name, phone, email, or notes anytime.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Name"
                  value={editGuestForm.displayName}
                  onChange={(e) => setEditGuestForm({ ...editGuestForm, displayName: e.target.value })}
                  required
                />
                <Input
                  label="Phone"
                  value={editGuestForm.phoneNumber}
                  onChange={(e) => setEditGuestForm({ ...editGuestForm, phoneNumber: e.target.value })}
                />
                <Input
                  label="Email"
                  type="email"
                  value={editGuestForm.email}
                  onChange={(e) => setEditGuestForm({ ...editGuestForm, email: e.target.value })}
                />
                <Input
                  label="Dietary preferences"
                  value={editGuestForm.dietaryPreferences}
                  onChange={(e) => setEditGuestForm({ ...editGuestForm, dietaryPreferences: e.target.value })}
                />
              </div>
              <Input
                label="Notes"
                value={editGuestForm.notes}
                onChange={(e) => setEditGuestForm({ ...editGuestForm, notes: e.target.value })}
              />
              <div className="flex gap-2">
                <Button variant="primary" size="sm" type="submit">
                  Save guest
                </Button>
                <Button variant="secondary" size="sm" type="button" onClick={() => setEditingGuestId(null)}>
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </Card>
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
                Select from Device Contacts
              </Button>
            </div>
            <p className="text-xs text-muted mb-4">{dict.space.shareNote}</p>
            {copyNote && (
              <p className="text-xs font-semibold text-foreground mb-3" role="status">
                {copied ? dict.space.copied : copyNote}
              </p>
            )}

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
                  Preview &amp; RSVP
                </Button>
              </Link>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`You're invited to ${event.title}! RSVP here: ${inviteUrl}`)}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="outline" size="sm" type="button">
                  WhatsApp
                </Button>
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(`Invitation: ${event.title}`)}&body=${encodeURIComponent(`You're invited!\n\n${inviteUrl}`)}`}
              >
                <Button variant="outline" size="sm" type="button">
                  Email
                </Button>
              </a>
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={async () => {
                  if (navigator.share) {
                    await navigator.share({
                      title: event.title,
                      text: `You're invited to ${event.title}`,
                      url: inviteUrl,
                    });
                    return;
                  }
                  await copyInviteLink();
                }}
              >
                Share…
              </Button>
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
                    {g.status === 'going' && (
                    <button
                      type="button"
                      onClick={() => handlePromoteContactToCohost(g)}
                      className="min-h-[44px] px-3 py-1.5 rounded-xl border border-primary/30 text-primary text-xs font-semibold hover:bg-primary/10 transition-colors flex items-center gap-1"
                      title={dict.space.cohostPromoteBtn}
                    >
                      <Users className="w-3 h-3" />
                      <span>{dict.space.cohostPromoteBtn}</span>
                    </button>
                    )}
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
              <p className="text-xs text-muted py-4 text-center">{dict.space.noInvitesSent}</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: COLLABORATIVE EVENT SPACE */}
      {activeTab === 'space' && (
        <>
          <Card className="mb-6">
            <h2 className="text-base font-serif font-bold text-foreground mb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" />
              Guest comments on your invite
            </h2>
            <p className="text-xs text-muted mb-4">
              Guests can leave notes on the public RSVP page. Recent comments appear here for the host.
            </p>
            {hostComments.length === 0 ? (
              <p className="text-xs text-muted text-center py-4">No comments yet.</p>
            ) : (
              <div className="space-y-2">
                {hostComments.slice(0, 8).map((c) => (
                  <div key={c.id} className="rounded-xl border border-border px-3 py-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-bold text-foreground">{c.authorName}</p>
                      <span className="text-[10px] text-muted">
                        {c.createdAt ? new Date(c.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>
                    <p className="text-xs text-muted mt-1">{c.message}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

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
                      placeholder="Paste your shared Google Drive folder link (https://drive.google.com/...)"
                      value={driveAlbumUrl}
                      onChange={(e) => setDriveAlbumUrl(e.target.value)}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      type="button"
                      onClick={handleOpenDriveToCreateFolder}
                      className="shrink-0 text-xs text-primary border-primary/40"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Open Google Drive ↗
                    </Button>
                    <Button variant="primary" size="sm" type="submit" isLoading={savingDrive} className="shrink-0">
                      Save Album
                    </Button>
                    {isValidDriveUrl(driveAlbumUrl) && (
                      <a
                        href={normalizeExternalUrl(driveAlbumUrl)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-success/40 bg-success/10 text-success text-xs font-semibold hover:bg-success/20 transition-colors shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        Open Drive
                      </a>
                    )}
                  </div>
                  {driveAlbumUrl && !isValidDriveUrl(driveAlbumUrl) && (
                    <p className="text-xs text-amber-500 font-medium">
                      ⚠️ Note: Please make sure your link is a valid Google Drive URL (https://drive.google.com/...)
                    </p>
                  )}
                  {driveSuccess && (
                    <p className="text-xs text-success font-medium">✓ Drive album link saved to public invitation pass!</p>
                  )}
                  {showDriveHelp && (
                    <div className="mt-3 p-3.5 rounded-xl bg-black/5 dark:bg-white/5 border border-border text-xs text-foreground space-y-1.5 animate-in fade-in">
                      <p className="font-bold text-primary">Steps to create and link your Google Drive folder:</p>
                      <ol className="list-decimal list-inside space-y-1 text-muted leading-relaxed">
                        <li>Click <strong>&quot;Open Google Drive&quot;</strong> (opens <a href="https://drive.google.com/drive/my-drive" target="_blank" rel="noreferrer" className="text-primary underline">drive.google.com</a>).</li>
                        <li>Click <strong>&quot;+ New&quot; &gt; &quot;New folder&quot;</strong> (e.g. &quot;{event?.title || 'Party'} Photos&quot;).</li>
                        <li>Right-click the created folder &gt; <strong>&quot;Share&quot;</strong> &gt; set General Access to <strong>&quot;Anyone with the link&quot;</strong> (Viewer or Editor).</li>
                        <li>Click <strong>&quot;Copy link&quot;</strong>, paste it into the box above, and click <strong>&quot;Save Album&quot;</strong>!</li>
                      </ol>
                    </div>
                  )}
                </form>
              </Card>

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
                      className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-[#151515]"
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
              <Bell className="w-4 h-4 text-primary" />
              Schedule Event Reminder
            </h2>
            <p className="text-xs text-muted mb-3">
              Trigger email and web notifications together, then offer Google Calendar for guests who want the date locked in.
            </p>
            {event && (
              <a
                href={buildGoogleCalendarUrl({
                  title: event.title,
                  startAt: event.startAt,
                  endAt: event.endAt,
                  details: reminderMessage || event.description || '',
                  location: event.location?.name || event.location?.address || '',
                })}
                target="_blank"
                rel="noreferrer"
                className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                <Calendar className="w-3.5 h-3.5" />
                Add this event to Google Calendar
              </a>
            )}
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
              <fieldset className="space-y-2">
                <legend className="text-xs font-semibold text-muted uppercase">{dict.space.channelLabel}</legend>
                <div className="flex flex-wrap gap-3">
                  {(
                    [
                      { key: 'email', label: 'Email' },
                      { key: 'in_app', label: 'Web notification' },
                      { key: 'push', label: 'Push (when enabled)' },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.key}
                      className="inline-flex items-center gap-2 text-xs font-medium text-foreground cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={reminderChannels[opt.key]}
                        onChange={(e) =>
                          setReminderChannels({ ...reminderChannels, [opt.key]: e.target.checked })
                        }
                        className="rounded border-border text-primary focus:ring-primary"
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Button variant="primary" size="sm" type="submit">
                Queue Reminder
              </Button>
            </form>
          </Card>

          {/* Queued Reminders & Local Delivery Worker */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-muted uppercase tracking-wider">
              Reminder queue
            </h3>
            {reminderNote && (
              <p className="text-sm text-foreground" role="status">{reminderNote}</p>
            )}
            {reminderError && (
              <p className="text-sm text-[#B91C1C]" role="alert">{reminderError}</p>
            )}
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
                      className="shrink-0 whitespace-nowrap"
                      aria-label="Send this reminder now"
                      onClick={() => handleExecuteReminderWorker(r.id)}
                    >
                      Send now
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
