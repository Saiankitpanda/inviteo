'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { useAuth } from '@/lib/context/AuthContext';
import { normalizeExternalUrl, getSpotifyEmbedUrl } from '@/lib/url';
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import { getSpotifyRecommendations, isValidSpotifyUrl } from '@/lib/spotifyPlaylists';
import { authFetch } from '@/lib/authFetch';
import { getThemeById } from '@/lib/themes';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import {
  Calendar,
  MapPin,
  CheckCircle,
  Clock,
  Share2,
  Download,
  Users,
  Heart,
  Music,
  Link2,
  Mail,
  Bell,
  Phone,
  Globe,
  Upload,
  Video,
  Sparkles,
  MessageSquare,
  Send,
  Eye,
  CreditCard,
  XCircle,
} from 'lucide-react';
import QRCode from 'qrcode';
import { STICKERS, EMOJI_SET } from '@/lib/emoji';
import { launchConfetti } from '@/lib/confetti';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { EventRoomPanel } from '@/components/EventRoomPanel';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { FeedbackState } from '@/components/feedback/FeedbackState';
import { AnimatedFace } from '@/components/feedback/AnimatedFace';
import { Lock } from 'lucide-react';

const FONT_SCALES: Record<'s' | 'm' | 'l', string> = { s: '87.5%', m: '100%', l: '112.5%' };

function themeFromColor(color?: string): 'amethyst' | 'emerald' | 'sapphire' | 'ruby' {
  switch (color) {
    case '#059669':
      return 'emerald';
    case '#2563eb':
      return 'sapphire';
    case '#e11d48':
      return 'ruby';
    default:
      return 'amethyst';
  }
}

function inviteCategoryLabel(invitation: {
  category?: string;
  themeConfig?: { themeId?: string } | null;
}): string {
  const themeId = invitation.themeConfig?.themeId;
  if (themeId && themeId !== 'plain' && themeId !== 'gathering') {
    const theme = getThemeById(themeId);
    if (theme.id === themeId) return theme.name;
  }
  if (invitation.category && invitation.category !== 'birthday') return invitation.category;
  return 'Gathering';
}

export default function PublicInvitationPage() {
  const { token } = useParams<{ token: string }>();
  const { dict } = useAppTheme();
  const { user, profile, loading: authLoading, signInAsDemoUser } = useAuth();
  const emulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';
  const developer = isDeveloperEnvironment();
  const isDemoUser = Boolean(user?.uid?.startsWith('demo-') || user?.providerId === 'demo');
  const guestSignedIn = Boolean(user && (emulator || developer || !isDemoUser));

  const [invitation, setInvitation] = useState<any>(null);
  const [locked, setLocked] = useState(false);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [emojiReaction, setEmojiReaction] = useState('🎉');
  const [questionnaireAnswers, setQuestionnaireAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [links, setLinks] = useState<any[]>([]);
  const [photos, setPhotos] = useState<any[]>([]);
  const [comments, setComments] = useState<any[]>([]);

  // RSVP Form State (initial response must be null per RSVP Controller V3 spec)
  const [status, setStatus] = useState<RsvpChoice | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [hasSubmittedBefore, setHasSubmittedBefore] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [plusOnes, setPlusOnes] = useState(0);
  const [notes, setNotes] = useState('');
  const [dietary, setDietary] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [confirmedGuest, setConfirmedGuest] = useState<any>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null);
  const [avatarEmoji, setAvatarEmoji] = useState<string>('👋');
  const [uploadName, setUploadName] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadingAlbum, setUploadingAlbum] = useState(false);
  const [uploadOk, setUploadOk] = useState(false);
  const [plusOneNames, setPlusOneNames] = useState('');
  const [upiId, setUpiId] = useState('');
  const [revealedAddress, setRevealedAddress] = useState<string | null>(null);
  const [revealedMeet, setRevealedMeet] = useState<string | null>(null);
  const [cancelled, setCancelled] = useState(false);
  const [fontScale, setFontScale] = useState<'s' | 'm' | 'l'>('m');

  // Comment submission
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  // Invite Preview Modal / Mode
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [playlistSuggestUrl, setPlaylistSuggestUrl] = useState('');
  const [playlistSuggestMsg, setPlaylistSuggestMsg] = useState<string | null>(null);
  const [suggestingPlaylist, setSuggestingPlaylist] = useState(false);
  const [canManage, setCanManage] = useState(false);

  // Font size preference (persisted, scales all rem-based typography)
  useEffect(() => {
    const saved = (localStorage.getItem('inviteo-font-size') as 's' | 'm' | 'l') || 'm';
    setFontScale(['s', 'm', 'l'].includes(saved) ? saved : 'm');
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.style.fontSize = FONT_SCALES[fontScale];
      localStorage.setItem('inviteo-font-size', fontScale);
    }
  }, [fontScale]);

  const loadComments = async () => {
    try {
      const res = await fetch(`/api/invitations/${token}/comments`);
      const data = await res.json();
      if (data.success) {
        setComments(data.comments);
      }
    } catch {
      // best-effort
    }
  };

  useEffect(() => {
    async function loadInvite() {
      try {
        // authFetch so hosts get canManage=true without a second round-trip
        const res = await authFetch(`/api/invitations/${token}`);
        const data = await res.json();
        if (!data.success) {
          throw new Error(data.error || 'Invitation not found');
        }
        setInvitation(data.invitation);
        setCanManage(Boolean(data.canManage));
        if (data.locked) {
          setLocked(true);
          return;
        }
        setLocked(false);

        // Fetch comments
        loadComments();

        // Best-effort: fetch event space extras (playlist + public photos)
        const eventId = data.invitation.id;
        try {
          const [resLinks, resPhotos] = await Promise.all([
            fetch(`/api/events/${eventId}/links`),
            fetch(`/api/events/${eventId}/photos`),
          ]);
          const linksData = await resLinks.json();
          if (linksData.success) {
            setLinks(linksData.links);
          }
          const photosData = await resPhotos.json();
          if (photosData.success) setPhotos(photosData.photos);
        } catch (spaceErr) {
          console.warn('Could not load event space extras:', spaceErr);
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (token) {
      loadInvite();
    }
  }, [token, guestSignedIn]);

  useEffect(() => {
    if (typeof window !== 'undefined' && token) {
      QRCode.toDataURL(window.location.href, { margin: 2, width: 220 })
        .then(setQrCodeDataUrl)
        .catch(console.warn);
    }
  }, [token]);

  useEffect(() => {
    if (!developer || authLoading || user) return;
    void signInAsDemoUser(false);
  }, [developer, authLoading, user, signInAsDemoUser]);

  // Prefill RSVP / comments from the signed-in Firebase guest account
  useEffect(() => {
    if (!guestSignedIn) return;
    const display =
      profile?.displayName ||
      user?.displayName ||
      user?.email?.split('@')[0] ||
      '';
    if (display) {
      setGuestName((prev) => prev || display);
      setCommentAuthor((prev) => prev || display);
      setUploadName((prev) => prev || display);
    }
    const mail = profile?.email || user?.email || '';
    if (mail) setEmail((prev) => prev || mail);
  }, [guestSignedIn, profile?.displayName, profile?.email, user?.displayName, user?.email]);

  // Gentle theme-colored welcome burst on first open
  useEffect(() => {
    if (!loading && invitation) {
      const key = `inviteo-confetti-${token}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, '1');
        launchConfetti(themeFromColor(invitation.accentColor));
      }
    }
  }, [loading, invitation, token]);

  const submitRsvp = async (overrideStatus?: RsvpChoice) => {
    const chosenStatus = overrideStatus || status;
    if (!chosenStatus) {
      setRsvpError('Select Going, Maybe, or Not Going on the dial first.');
      return;
    }
    if (!guestName.trim()) {
      setRsvpError('Please enter your name before confirming.');
      return;
    }

    setRsvpError(null);
    setSubmitting(true);
    try {
      const res = await authFetch(`/api/invitations/${token}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          email: email || user?.email || undefined,
          phoneNumber: phoneNumber || undefined,
          status: chosenStatus,
          plusOnes,
          plusOneNames:
            plusOnes > 0
              ? plusOneNames
                  .split(',')
                  .map((n) => n.trim())
                  .filter(Boolean)
              : [],
          notes,
          dietaryPreferences: dietary,
          avatarEmoji,
          emojiReaction,
          questionnaireAnswers,
          upiId: upiId.trim() || undefined,
          userId: user?.uid,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to submit RSVP');
      }

      setConfirmedGuest(data.guest);
      setHasSubmittedBefore(true);
      setCancelled(false);
      setInvitation((prev: any) => {
        if (!prev?.stats) return prev;
        const stats = { ...prev.stats };
        const previous = confirmedGuest?.status as string | undefined;
        if (previous === 'going') stats.goingCount = Math.max(0, (stats.goingCount || 0) - 1);
        if (previous === 'maybe') stats.maybeCount = Math.max(0, (stats.maybeCount || 0) - 1);
        if (previous === 'declined') stats.declinedCount = Math.max(0, (stats.declinedCount || 0) - 1);
        if (chosenStatus === 'going') stats.goingCount = (stats.goingCount || 0) + 1;
        if (chosenStatus === 'maybe') stats.maybeCount = (stats.maybeCount || 0) + 1;
        if (chosenStatus === 'declined') stats.declinedCount = (stats.declinedCount || 0) + 1;
        const previousHead =
          previous === 'going' ? 1 + Number(confirmedGuest?.plusOnes || 0) : 0;
        const nextHead = chosenStatus === 'going' ? 1 + Number(plusOnes || 0) : 0;
        stats.totalHeadcount = Math.max(0, (stats.totalHeadcount || 0) - previousHead + nextHead);
        return { ...prev, stats };
      });
      try {
        const fresh = await authFetch(`/api/invitations/${token}`);
        const freshData = await fresh.json();
        if (freshData.success && freshData.invitation) setInvitation(freshData.invitation);
      } catch {
        // The optimistic count above still reflects this response.
      }
      if (typeof data.revealedAddress === 'string' && data.revealedAddress) {
        setRevealedAddress(data.revealedAddress);
      }
      if (typeof data.revealedOnlineUrl === 'string' && data.revealedOnlineUrl) {
        setRevealedMeet(data.revealedOnlineUrl);
      }

      // Pre-fill comment author with guest name
      if (!commentAuthor) setCommentAuthor(guestName);

      // Trigger 3D full-screen celebration confetti matching theme
      launchConfetti(themeFromColor(invitation.accentColor));
    } catch (err: any) {
      setRsvpError(err.message || 'Error updating RSVP');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitRsvp();
  };

  const handleCancelRsvp = async () => {
    if (!confirm('Are you sure you want to cancel your RSVP?')) return;
    try {
      const res = await authFetch(`/api/invitations/${token}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: confirmedGuest?.displayName || guestName || 'Guest',
          status: 'declined',
          plusOnes: 0,
          userId: user?.uid,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Could not cancel RSVP');
      setConfirmedGuest(null);
      setCancelled(true);
      setRevealedAddress(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      const res = await fetch(`/api/invitations/${token}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName: commentAuthor.trim() || guestName.trim() || 'Guest',
          message: commentText.trim(),
          avatarEmoji: avatarEmoji || '💬',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setComments([data.comment, ...comments]);
        setCommentText('');
      } else {
        alert(data.error || 'Failed to post comment');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setPostingComment(false);
    }
  };

  const handleGuestPhotoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setUploadingAlbum(true);
    try {
      const fd = new FormData();
      fd.append('file', uploadFile);
      fd.append('uploaderId', 'guest');
      fd.append('uploaderName', uploadName.trim() || guestName.trim() || 'Guest');
      const res = await fetch(`/api/events/${invitation.id}/photos`, { method: 'POST', body: fd });
      const data = await res.json();
      if (data.success) {
        setPhotos([data.photo, ...photos]);
        setUploadFile(null);
        setUploadOk(true);
        setTimeout(() => setUploadOk(false), 3000);
        const input = document.getElementById('guest-photo-input') as HTMLInputElement | null;
        if (input) input.value = '';
      } else {
        alert(data.error || 'Upload failed');
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setUploadingAlbum(false);
    }
  };

  const generateICS = () => {
    if (!invitation) return;
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//inviteo//Events//EN',
      'BEGIN:VEVENT',
      `SUMMARY:${invitation.title}`,
      `DESCRIPTION:${invitation.description}`,
      `LOCATION:${invitation.location?.name || ''}`,
      `DTSTART:${new Date(invitation.startAt).toISOString().replace(/-|:|\.\d+/g, '')}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invitation.title.replace(/\s+/g, '_')}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlockError(null);
    try {
      const res = await fetch(`/api/invitations/${token}/unlock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: unlockPassword }),
      });
      const data = await res.json();
      if (!data.success) {
        setUnlockError(data.error || 'Incorrect password');
        return;
      }
      window.location.reload();
    } catch (err: any) {
      setUnlockError(err.message || 'Could not unlock');
    }
  };

  if (loading || authLoading) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <FeedbackState variant="loading" title="Loading your personal invitation..." />
      </div>
    );
  }

  // Guests must sign in (Firebase Auth) before previewing / RSVPing — accounts appear in Console
  if (invitation && !guestSignedIn) {
    const next = encodeURIComponent(`/i/${token}`);
    return (
      <div className="max-w-md mx-auto my-12 px-4">
        <Card className="p-6 space-y-4 text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Guest preview</p>
          <h1 className="text-2xl font-serif font-bold text-foreground">{invitation.title}</h1>
          <p className="text-sm text-muted">
            Sign in to preview this invitation, RSVP, and join the photo album. Your account is saved in Firebase so the host can manage guests securely.
          </p>
          {invitation.coverPath && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={invitation.coverPath}
              alt=""
              className="w-full max-h-40 object-cover rounded-2xl border border-border"
            />
          )}
          <Link href={`/login?next=${next}`}>
            <Button variant="primary" className="w-full">
              Sign in to preview &amp; RSVP
            </Button>
          </Link>
          <p className="text-[11px] text-muted">Use Google or email — same signup hosts use.</p>
        </Card>
      </div>
    );
  }

  if (locked && invitation) {
    return (
      <div className="max-w-md mx-auto my-12 px-4">
        <Card className="p-6 space-y-4 text-center">
          <AnimatedFace label="Password protected invitation" />
          <h1 className="text-2xl font-serif font-bold text-foreground">{invitation.title}</h1>
          <p className="text-sm text-muted">
            This invitation is password-protected. Enter the event password from your host to view details and RSVP.
          </p>
          {unlockError && (
            <p className="text-xs font-medium text-red-500">{unlockError}</p>
          )}
          <form onSubmit={handleUnlock} className="space-y-3 text-left">
            <Input
              label="Event Password"
              type="password"
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              placeholder="Enter password..."
              required
            />
            <Button type="submit" variant="primary" className="w-full min-h-[44px]">
              <Lock className="w-4 h-4 mr-1.5" />
              Unlock Invitation
            </Button>
          </form>
        </Card>
      </div>
    );
  }

  if (error || !invitation) {
    return (
      <div className="max-w-md mx-auto my-12 px-4">
        <Card className="p-6 space-y-4 text-center">
          <AnimatedFace label="Invitation unavailable" />
          <h2 className="text-xl font-bold font-serif">Invitation Unavailable</h2>
          <p className="text-sm text-muted">{error || 'This invitation link may have expired or been revoked.'}</p>
        </Card>
      </div>
    );
  }

  const playlists = links.filter((l: any) => l.category === 'playlist');
  const activities = links.filter((l: any) => l.category !== 'playlist');
  const sticker = STICKERS.find((s) => s.id === invitation.stickerId) as any;
  const isOnline = Boolean(invitation.location?.isOnline);
  const googleCalendarUrl = (() => {
    const start = new Date(invitation.startAt);
    const end = invitation.endAt ? new Date(invitation.endAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const fmt = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: invitation.title || 'Inviteo Event',
      dates: `${fmt(start)}/${fmt(end)}`,
      details: invitation.description || '',
      location: invitation.location?.name || '',
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  })();

  return (
    <div
      className="max-w-3xl mx-auto py-6 px-3 sm:px-4 space-y-6"
      style={invitation.accentColor ? ({ '--primary': invitation.accentColor } as React.CSSProperties) : undefined}
    >
      {/* Shared Theme Engine Hero */}
      {invitation.themeConfig && (
        <InviteCardRenderer
          data={{
            title: invitation.title,
            description: invitation.description,
            themeId: invitation.themeConfig.themeId || '',
            templateId: invitation.templateId,
            fontId: invitation.themeConfig.fontId,
            effectId: invitation.themeConfig.effectId,
            accentColor: invitation.themeConfig.accentColor || invitation.accentColor,
            backgroundMode: invitation.themeConfig.coverStyle === 'solid' ? 'solid' : 'gradient',
            coverPath: invitation.coverPath,
            startAt: invitation.startAt,
            timeZone: invitation.timeZone,
            locationName: invitation.location?.name,
            address: invitation.location?.address,
            isOnline,
            hideUntilRsvp: Boolean(invitation.location?.hideUntilRsvp),
            dressCode: invitation.dressCode,
            foodSituation: invitation.foodInfo,
            parkingInfo: invitation.parkingInfo,
            accommodationInfo: invitation.accommodationInfo,
            costPerPerson: invitation.costPerPerson,
            emojiDecorations: invitation.emojiDecorations,
            stickerId: invitation.stickerId,
            hostName: invitation.hostName,
            isPasswordProtected: invitation.isPasswordProtected,
          }}
        >
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {canManage && invitation.id && (
              <Link href={`/app/events/${invitation.id}?edit=1`}>
                <Button type="button" variant="primary" size="sm" className="min-h-[44px]">
                  Manage &amp; edit event
                </Button>
              </Link>
            )}
            <Button type="button" variant="secondary" size="sm" onClick={generateICS} className="min-h-[44px]">
              <Download className="w-4 h-4 mr-1.5" />
              Download .ics
            </Button>
            <a
              href={googleCalendarUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl border border-current/20 text-xs font-semibold hover:opacity-80"
            >
              <Calendar className="w-4 h-4" />
              Add to Google Calendar
            </a>
          </div>
        </InviteCardRenderer>
      )}
      {/* Top Bar: Preview Mode Toggle & Font size control */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          {canManage && invitation.id && (
            <Link
              href={`/app/events/${invitation.id}?edit=1`}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-primary/40 bg-primary/10 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors"
            >
              Manage
            </Link>
          )}
          <button
            onClick={() => setShowPreviewModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-primary" />
            Preview Invite Look
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <span className="text-[10px] uppercase tracking-wider text-muted mr-1">{dict.invite.fontTitle}</span>
          {(['s', 'm', 'l'] as const).map((sz) => (
            <button
              key={sz}
              onClick={() => setFontScale(sz)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors ${
                fontScale === sz
                  ? 'bg-primary text-primary-foreground border-transparent'
                  : 'border-border text-muted hover:text-foreground'
              }`}
            >
              {sz === 's' ? dict.invite.fontS : sz === 'm' ? dict.invite.fontM : dict.invite.fontL}
            </button>
          ))}
        </div>
      </div>

      {/* Premium Hero Card */}
      <div className="rounded-3xl overflow-hidden border border-border shadow-2xl bg-surface/90 backdrop-blur-xl">
        {/* Cover */}
        <div className="relative aspect-[16/9] sm:aspect-[21/9] w-full overflow-hidden">
          <img
            src={invitation.coverPath}
            alt={invitation.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/30 to-black/30" />
          <div className="absolute top-4 left-4 flex gap-2 items-center">
            <span className="px-3.5 py-1 rounded-full text-xs font-semibold bg-white/80 dark:bg-black/80 backdrop-blur-md text-foreground capitalize shadow-sm">
              {inviteCategoryLabel(invitation)}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 backdrop-blur-md text-foreground border border-primary/40 flex items-center gap-1">
              {isOnline ? <Video className="w-3 h-3 text-primary" /> : <MapPin className="w-3 h-3 text-primary" />}
              {isOnline ? 'Online Event' : 'In-Person Event'}
            </span>
          </div>
          {sticker && (
            <img
              src={sticker.src}
              alt={sticker.label}
              className="absolute top-3 right-3 w-12 h-12 sm:w-16 sm:h-16 drop-shadow-md"
            />
          )}
        </div>

        {/* Header Details */}
        <div className="p-6 sm:p-10 text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight leading-tight">
            {invitation.title}
          </h1>

          <p className="text-sm sm:text-base text-muted max-w-xl mx-auto whitespace-pre-wrap leading-relaxed">
            {invitation.description}
          </p>

          {invitation.emojiDecorations?.length > 0 && (
            <div className="text-xl sm:text-2xl tracking-wide leading-none">
              {invitation.emojiDecorations.join(' ')}
            </div>
          )}

          <div className="pt-4 flex flex-wrap items-center justify-center gap-6 text-sm text-foreground font-medium">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span>{new Date(invitation.startAt).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' })}</span>
            </div>

            <div className="flex items-center gap-2">
              {isOnline ? <Video className="w-4 h-4 text-primary" /> : <MapPin className="w-4 h-4 text-primary" />}
              <span>{invitation.location?.name || (isOnline ? 'Online via Meeting Link' : 'Venue TBA')}</span>
            </div>

            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <span>
                {(invitation.stats.totalHeadcount || invitation.stats.goingCount || 0)} attending
              </span>
            </div>

            {invitation.costPerPerson > 0 && (
              <div className="flex items-center gap-2 bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
                <CreditCard className="w-4 h-4 text-primary" />
                <span className="font-semibold text-primary">₹{invitation.costPerPerson} / person</span>
                {invitation.paymentHandle && (
                  <span className="text-xs text-muted font-mono">({invitation.paymentHandle})</span>
                )}
              </div>
            )}
          </div>

          {/* Music & Spotify Embed */}
          {(invitation.musicUrl || invitation.guestEditableFields?.music !== false) && (
            <div className="pt-2 space-y-3">
              {invitation.musicUrl && (
                <>
                  <div className="flex justify-center">
                    <a
                      href={normalizeExternalUrl(invitation.musicUrl)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-primary/40 bg-primary/10 text-xs font-semibold text-foreground hover:bg-primary/20 transition-colors shadow-sm"
                    >
                      <Music className="w-4 h-4 text-primary" />
                      <span>
                        {getSpotifyEmbedUrl(invitation.musicUrl)
                          ? 'Event Soundtrack on Spotify'
                          : 'Featured Event Soundtrack / Playlist'}
                      </span>
                      <span className="text-[10px] text-primary underline">Listen ▶</span>
                    </a>
                  </div>
                  {getSpotifyEmbedUrl(invitation.musicUrl) && (
                    <div className="max-w-md mx-auto overflow-hidden rounded-2xl border border-border shadow-sm">
                      <iframe
                        src={getSpotifyEmbedUrl(invitation.musicUrl) || undefined}
                        width="100%"
                        height="152"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        title="Spotify Playlist"
                        className="border-0 block"
                      />
                    </div>
                  )}
                </>
              )}

              {invitation.guestEditableFields?.music !== false && (
                <div className="max-w-md mx-auto p-4 rounded-2xl border border-border bg-surface/60 space-y-3 text-left">
                  <p className="text-xs font-semibold text-foreground flex items-center gap-2">
                    <Music className="w-3.5 h-3.5 text-primary" />
                    Suggest a Spotify playlist
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {getSpotifyRecommendations({
                      category: invitation.category,
                      themeId: invitation.themeConfig?.themeId || invitation.templateId,
                      themeCategory: invitation.themeConfig?.themeCategory,
                    })
                      .slice(0, 3)
                      .map((rec) => (
                      <button
                        key={rec.url}
                        type="button"
                        onClick={() => setPlaylistSuggestUrl(rec.url)}
                        className="text-[10px] px-2 py-1 rounded-lg border border-border hover:border-primary/40 text-muted hover:text-foreground transition-colors"
                      >
                        {rec.name}
                      </button>
                    ))}
                  </div>
                  <Input
                    placeholder="https://open.spotify.com/playlist/..."
                    value={playlistSuggestUrl}
                    onChange={(e) => setPlaylistSuggestUrl(e.target.value)}
                  />
                  {playlistSuggestUrl && !isValidSpotifyUrl(playlistSuggestUrl) && (
                    <p className="text-[11px] text-amber-600">Paste a valid open.spotify.com link.</p>
                  )}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    isLoading={suggestingPlaylist}
                    disabled={!isValidSpotifyUrl(playlistSuggestUrl)}
                    onClick={async () => {
                      setSuggestingPlaylist(true);
                      setPlaylistSuggestMsg(null);
                      try {
                        const res = await authFetch(`/api/invitations/${token}/contribute`, {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            type: 'music',
                            url: playlistSuggestUrl.trim(),
                            guestName: guestName || user?.displayName || 'Guest',
                          }),
                        });
                        const data = await res.json();
                        if (!data.success) throw new Error(data.error || 'Could not share playlist');
                        setInvitation((prev: any) => (prev ? { ...prev, musicUrl: data.musicUrl } : prev));
                        setPlaylistSuggestMsg('Thanks — your playlist was shared with the host.');
                        setPlaylistSuggestUrl('');
                      } catch (err: any) {
                        setPlaylistSuggestMsg(err.message || 'Could not share playlist');
                      } finally {
                        setSuggestingPlaylist(false);
                      }
                    }}
                  >
                    Share playlist
                  </Button>
                  {playlistSuggestMsg && (
                    <p role="status" className="text-[11px] text-muted">
                      {playlistSuggestMsg}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Performing Activities / Performers */}
          {invitation.performers && invitation.performers.length > 0 && (
            <div className="pt-3">
              <p className="text-[11px] font-semibold text-muted uppercase tracking-wider mb-2">
                Featured Performers & Activities
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {invitation.performers.map((p: any, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-black/5 dark:bg-white/5 border border-border text-xs font-semibold text-foreground"
                  >
                    <span>{p.emoji || '🎭'}</span>
                    <span>{p.name}</span>
                    <span className="text-[10px] text-muted font-normal">• {p.role}</span>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Actions: Maps, online join, support */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {/* Conditional location reveal */}
            {isOnline && (
              <>
                {invitation.location?.hideUntilRsvp && !confirmedGuest ? (
                  <p className="text-xs text-muted italic">
                    🔒 The online meeting link will be revealed once you confirm your RSVP.
                  </p>
                ) : (
                  (invitation.location?.onlineUrl || revealedMeet || revealedAddress) && (
                    <a
                      href={invitation.location?.onlineUrl || revealedMeet || revealedAddress}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-success/40 bg-success/15 text-xs font-semibold text-success hover:bg-success/25 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      {dict.invite.joinOnline}
                    </a>
                  )
                )}
              </>
            )}

            {!isOnline && invitation.location?.hideUntilRsvp && (!confirmedGuest || confirmedGuest.status === 'declined') && (
              <p className="text-xs text-muted italic">
                🔒 Exact venue address and directions will be revealed right after you confirm your RSVP.
              </p>
            )}

            {!isOnline &&
              ((invitation.location?.address && !invitation.location.hideUntilRsvp) ||
                (revealedAddress && confirmedGuest?.status !== 'declined')) && (
                <div className="p-3 bg-black/5 dark:bg-white/5 rounded-xl border border-border inline-block text-xs text-foreground">
                  📍 {revealedAddress || invitation.location.address}
                </div>
              )}

            {!isOnline && (invitation.location?.onlineUrl || revealedMeet) && (
              invitation.location?.hideUntilRsvp && !confirmedGuest && !revealedMeet ? (
                <p className="text-xs text-muted italic">
                  The meeting link will be revealed once you confirm your RSVP.
                </p>
              ) : (
                <a
                  href={normalizeExternalUrl(invitation.location?.onlineUrl || revealedMeet || '')}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-success/40 bg-success/15 text-xs font-semibold text-success hover:bg-success/25 transition-colors"
                >
                  <Video className="w-3.5 h-3.5" />
                  {dict.invite.joinOnline}
                </a>
              )
            )}

            {invitation.mapsUrl && (
              <a
                href={invitation.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-primary" />
                {dict.invite.mapsOpen}
              </a>
            )}
            {invitation.hostEmail && (
              <a
                href={`mailto:${invitation.hostEmail}?subject=${encodeURIComponent(`Help with: ${invitation.title}`)}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-primary" />
                {dict.invite.supportLink}
              </a>
            )}
            {invitation.venuePhone && (
              <a
                href={`tel:${invitation.venuePhone}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-primary" />
                {dict.invite.venueCall}
              </a>
            )}
            {invitation.venueWebsite && (
              <a
                href={invitation.venueWebsite}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-primary" />
                {dict.invite.venueWebsite}
              </a>
            )}
          </div>

          {/* Guest Guide: Dress Code, Food, Parking & Accommodation */}
          {(invitation.dressCode || invitation.foodInfo || invitation.parkingInfo || invitation.accommodationInfo) && (
            <div className="pt-4 border-t border-border/60 text-left">
              <p className="text-[11px] font-semibold text-muted uppercase tracking-wider text-center mb-3">
                Event Guide &amp; Logistics
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {invitation.dressCode && (
                  <div className="p-3.5 rounded-2xl border border-border bg-black/5 dark:bg-white/5">
                    <p className="text-xs font-bold text-foreground">👗 Dress Code</p>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{invitation.dressCode}</p>
                  </div>
                )}
                {invitation.foodInfo && (
                  <div className="p-3.5 rounded-2xl border border-border bg-black/5 dark:bg-white/5">
                    <p className="text-xs font-bold text-foreground">🍽️ Food &amp; Drinks</p>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{invitation.foodInfo}</p>
                  </div>
                )}
                {invitation.parkingInfo && (
                  <div className="p-3.5 rounded-2xl border border-border bg-black/5 dark:bg-white/5">
                    <p className="text-xs font-bold text-foreground">🅿️ Parking</p>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{invitation.parkingInfo}</p>
                  </div>
                )}
                {invitation.accommodationInfo && (
                  <div className="p-3.5 rounded-2xl border border-border bg-black/5 dark:bg-white/5">
                    <p className="text-xs font-bold text-foreground">🏨 Accommodation</p>
                    <p className="text-xs text-muted mt-1 leading-relaxed">{invitation.accommodationInfo}</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Host profile */}
      <div className="mt-6 p-5 rounded-3xl border border-border bg-surface/70 backdrop-blur-xl flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
        <div className="w-14 h-14 rounded-full bg-primary/15 text-3xl flex items-center justify-center shrink-0">
          {invitation.hostAvatarEmoji || '🎉'}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-semibold text-muted uppercase tracking-wider">{dict.invite.hostProfile}</p>
          <h3 className="text-base font-serif font-bold text-foreground">{invitation.hostName || 'Host'}</h3>
          {invitation.hostBio && <p className="text-xs text-muted mt-1">{invitation.hostBio}</p>}
          <p className="text-[11px] text-muted mt-1">
            {dict.invite.eventsHosted}: {invitation.eventsHosted || 1} • {dict.invite.memberSince}
          </p>
        </div>
        {invitation.hostEmail && (
          <a
            href={`mailto:${invitation.hostEmail}`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-border bg-black/5 dark:bg-white/5 text-xs font-semibold text-foreground hover:border-primary/50 transition-colors shrink-0"
          >
            <Mail className="w-3.5 h-3.5 text-primary" />
            {dict.invite.supportLink}
          </a>
        )}
      </div>

      {/* Host update (latest in-app notification) */}
      {invitation.latestReminder && (
        <div className="mt-6 p-4 rounded-2xl border border-primary/30 bg-primary/10 text-sm">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <Bell className="w-4 h-4 text-primary" />
            {dict.invite.hostNotice}
          </p>
          <p className="mt-1 font-medium text-foreground">{invitation.latestReminder.subject}</p>
          <p className="text-muted">{invitation.latestReminder.message}</p>
        </div>
      )}

      {invitation.status === 'cancelled' && (
        <p role="status" className="mt-6 rounded-2xl border border-declined/30 bg-declined/10 px-4 py-3 text-sm font-semibold text-foreground">
          This gathering was cancelled. RSVP is closed.
        </p>
      )}

      {/* RSVP Section */}
      {invitation.status !== 'cancelled' && (
      <>
      <div className="mt-8">
        <Card className="p-6 sm:p-8">
          {confirmedGuest ? (
            <div className="text-center space-y-4 py-4">
              <div className="w-16 h-16 bg-success/20 text-success rounded-full flex items-center justify-center mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-foreground">
                {confirmedGuest.status === 'going'
                  ? dict.rsvp.goingSaved
                  : confirmedGuest.status === 'maybe'
                  ? dict.rsvp.maybeSaved
                  : dict.rsvp.declinedMessage}
              </h2>
              <div className="text-4xl leading-none">{confirmedGuest.avatarEmoji || avatarEmoji}</div>
              <p className="text-sm text-muted">
                Thank you, <span className="font-semibold text-foreground">{confirmedGuest.displayName}</span>!
                {confirmedGuest.plusOnes > 0 && ` (${confirmedGuest.plusOnes + 1} guests total)`}
              </p>

              {/* Show revealed address / link right in confirmed block */}
              {revealedAddress && (
                <div className="p-3 bg-success/10 border border-success/30 rounded-xl text-xs text-foreground font-medium">
                  {isOnline ? '💻 Meeting Link Revealed:' : '📍 Venue Address Revealed:'}{' '}
                  <span className="font-bold">{revealedAddress}</span>
                </div>
              )}

              <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={generateICS}>
                  <Download className="w-4 h-4" />
                  {dict.rsvp.addToCalendar}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Invitation link copied!');
                  }}
                >
                  <Share2 className="w-4 h-4" />
                  {dict.rsvp.shareInvite}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setConfirmedGuest(null)}>
                  Edit Response
                </Button>
                <Button variant="ghost" size="sm" onClick={handleCancelRsvp} className="text-declined hover:bg-declined/10">
                  <XCircle className="w-4 h-4 text-declined" />
                  {dict.invite.cancelRsvp}
                </Button>
              </div>

              {/* QR Code Entry Pass */}
              {qrCodeDataUrl && confirmedGuest.status === 'going' && (
                <div className="mt-6 pt-6 border-t border-border flex flex-col items-center">
                  <span className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                    Event Entry Pass
                  </span>
                  <div className="p-3 bg-white rounded-2xl shadow-md border border-border">
                    <img src={qrCodeDataUrl} alt="Invitation QR" className="w-32 h-32" />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleRsvpSubmit} className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-serif font-bold text-foreground">{dict.rsvp.heading}</h2>
                <p className="text-xs text-muted mt-1">Please let the host know if you will be joining.</p>
                {cancelled && (
                  <p role="status" className="text-xs mt-2" style={{ color: 'var(--success)' }}>
                    {dict.invite.cancelConfirm}
                  </p>
                )}
              </div>

              {/* GreyD097 Directional RSVP Controller V3 */}
              <DirectionalRsvp
                value={status}
                onChange={(choice) => {
                  setStatus(choice);
                  setRsvpError(null);
                }}
                onConfirm={(choice) => submitRsvp(choice)}
                loading={submitting}
                error={rsvpError}
                isEditing={hasSubmittedBefore}
                accentColor={invitation.themeConfig?.accentColor || invitation.accentColor}
              />

              {/* Guest avatar */}
              <div>
                <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
                  {dict.invite.guestAvatar}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {EMOJI_SET.slice(0, 12).map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setAvatarEmoji(emoji)}
                      className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                        avatarEmoji === emoji
                          ? 'bg-primary/20 ring-2 ring-primary/40 scale-110'
                          : 'bg-black/5 dark:bg-white/5 hover:bg-black/10'
                      }`}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Guest details */}
              <div className="space-y-4">
                <Input
                  label={dict.rsvp.yourName}
                  placeholder="e.g. Maya Sharma"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label="Email (optional)"
                    type="email"
                    placeholder="maya@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  <Input
                    label="Phone Number (optional)"
                    placeholder="+1 555 123 4567"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                  />
                </div>

                {status === 'going' && invitation.rsvpSettings.allowPlusOnes && (
                  <Input
                    label={dict.rsvp.plusOnesCount}
                    type="number"
                    min={0}
                    max={invitation.rsvpSettings.maxPlusOnesPerGuest || 5}
                    value={plusOnes}
                    onChange={(e) => setPlusOnes(Number(e.target.value))}
                  />
                )}

                {status === 'going' && plusOnes > 0 && (
                  <Input
                    label={dict.invite.plusOneNames}
                    placeholder={dict.invite.plusOneNamesPh}
                    value={plusOneNames}
                    onChange={(e) => setPlusOneNames(e.target.value)}
                  />
                )}

                {status === 'going' && invitation.costPerPerson > 0 && (
                  <Input
                    label={dict.invite.upiLabel}
                    placeholder={dict.invite.upiPh}
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                  />
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input
                    label={dict.rsvp.dietary}
                    placeholder="e.g. Vegetarian, Nut Allergy"
                    value={dietary}
                    onChange={(e) => setDietary(e.target.value)}
                  />
                  <Input
                    label={dict.rsvp.notes}
                    placeholder="Excited to celebrate with you!"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                {/* Emoji Reaction for RSVP */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-muted uppercase tracking-wider block">
                    RSVP Mood / Reaction
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {['🎉', '🥂', '🔥', '❤️', '🕺', '🌸', '🙌', '🥳'].map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEmojiReaction(em)}
                        className={`min-w-[44px] min-h-[44px] rounded-xl border text-lg flex items-center justify-center transition-all ${
                          emojiReaction === em
                            ? 'border-primary bg-primary/15 scale-105'
                            : 'border-border bg-black/5 dark:bg-white/5 hover:border-primary/40'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Host Questionnaire */}
                {Array.isArray(invitation.questionnaires) && invitation.questionnaires.length > 0 && (
                  <div className="space-y-3 pt-2 border-t border-border/50">
                    <p className="text-xs font-semibold text-muted uppercase tracking-wider">
                      Questions from your host
                    </p>
                    {invitation.questionnaires.map((q: { id: string; prompt: string }) => (
                      <Input
                        key={q.id}
                        label={q.prompt}
                        placeholder="Your answer..."
                        value={questionnaireAnswers[q.id] || ''}
                        onChange={(e) =>
                          setQuestionnaireAnswers({ ...questionnaireAnswers, [q.id]: e.target.value })
                        }
                      />
                    ))}
                  </div>
                )}
              </div>

              <Button
                variant="primary"
                type="submit"
                className="w-full py-3.5 text-base font-semibold"
                isLoading={submitting}
              >
                {dict.rsvp.submit}
              </Button>
            </form>
          )}
        </Card>
      </div>

      {/* Guest Activity + Comments (RSVP companions can leave notes for the host) */}
      <div className="mt-8" id="activity">
        <Card className="p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="text-lg font-serif font-bold text-foreground flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary" />
              Activity
            </h2>
            <span className="text-[11px] text-muted">RSVP &amp; leave a note</span>
          </div>

          <form onSubmit={handlePostComment} className="space-y-3 mb-6">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Your name"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                className="w-full sm:min-w-[16rem] sm:w-auto"
                required
              />
              <Input
                placeholder="Add a comment for the host…"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                className="flex-1"
                required
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-[11px] text-muted">Visible to invited guests and the host</p>
              <Button variant="primary" size="sm" type="submit" isLoading={postingComment}>
                <Send className="w-3.5 h-3.5" />
                Post comment
              </Button>
            </div>
          </form>

          {comments.length === 0 ? (
            <p className="text-xs text-muted text-center py-4">No activity yet. RSVP above, then leave the first note!</p>
          ) : (
            <div className="space-y-3">
              {comments.map((c) => (
                <div key={c.id} className="p-3 rounded-2xl border border-border bg-black/5 dark:bg-white/5 flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/15 text-primary flex items-center justify-center text-sm font-bold shrink-0">
                    {(c.authorName || '?').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-foreground">
                        {c.authorName}{' '}
                        <span className="font-medium text-muted">left a note</span>
                      </p>
                      <span className="text-[10px] text-muted shrink-0">
                        {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <p className="text-xs text-foreground mt-1 leading-relaxed">&ldquo;{c.message}&rdquo;</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-[11px]">
                        🎉 Cheer
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-[11px]">
                        💬 Reply in RSVP
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
      </>
      )}

      {/* Event Space: playlist, activities & photo album */}
      <div className="mt-8 space-y-8">
        {invitation.showPlaylist && playlists.length > 0 && (
          <section>
            <h2 className="text-xl font-serif font-bold text-foreground mb-4 flex items-center gap-2">
              <Music className="w-5 h-5 text-primary" />
              {dict.invite.playlistTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {playlists.map((pl) => {
                const spotifyEmbed = getSpotifyEmbedUrl(pl.url);
                const href = normalizeExternalUrl(pl.url);
                return (
                  <div
                    key={pl.id}
                    className="p-4 rounded-2xl border border-border bg-surface/60 hover:border-primary/50 transition-colors space-y-3"
                  >
                    <a href={href} target="_blank" rel="noreferrer" className="block">
                      <p className="text-sm font-semibold text-foreground truncate">{pl.title}</p>
                      <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                        ▶ {dict.space.listen}
                      </span>
                    </a>
                    {spotifyEmbed && (
                      <iframe
                        src={spotifyEmbed}
                        width="100%"
                        height="152"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        title={pl.title}
                        className="rounded-xl border-0 block"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {invitation.showPlaylist && activities.length > 0 && (
          <section>
            <h2 className="text-xl font-serif font-bold text-foreground mb-4 flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              {dict.invite.activitiesTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {activities.map((act) => (
                <a
                  key={act.id}
                  href={act.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block p-4 rounded-2xl border border-border bg-surface/60 hover:border-primary/50 transition-colors"
                >
                  <p className="text-sm font-semibold text-foreground truncate">{act.title}</p>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    ↗ {dict.invite.open}
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}

        {invitation.showPhotos && (
          <section>
            <h2 className="text-xl font-serif font-bold text-foreground mb-4 flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              {dict.invite.albumTitle}
            </h2>

            {invitation.driveAlbumUrl && (
              <a
                href={normalizeExternalUrl(invitation.driveAlbumUrl)}
                target="_blank"
                rel="noreferrer"
                className="block mb-4 p-5 rounded-2xl border border-primary/30 bg-surface/60 hover:border-primary/60 transition-colors text-center shadow-sm"
              >
                <p className="text-sm font-semibold text-foreground">{dict.invite.driveAlbum}</p>
                <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                  ↗ {dict.invite.open}
                </span>
              </a>
            )}

            {process.env.NEXT_PUBLIC_ENABLE_DIRECT_STORAGE === 'true' && (
              <form
                onSubmit={handleGuestPhotoUpload}
                className="mb-4 p-4 rounded-2xl border border-dashed border-border bg-black/5 dark:bg-white/5 space-y-3"
              >
                <p className="text-xs font-semibold text-foreground">{dict.invite.addPhotos}</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Input
                    placeholder={dict.invite.uploadNamePh}
                    value={uploadName}
                    onChange={(e) => setUploadName(e.target.value)}
                  />
                  <input
                    id="guest-photo-input"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:bg-primary file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
                  />
                </div>
                <Button variant="primary" size="sm" type="submit" isLoading={uploadingAlbum} disabled={!uploadFile}>
                  <Upload className="w-3.5 h-3.5" />
                  {dict.invite.uploadBtn}
                </Button>
                {uploadOk && (
                  <p role="status" className="text-xs" style={{ color: 'var(--success)' }}>
                    {dict.invite.uploadOk}
                  </p>
                )}
              </form>
            )}

            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {photos.map((p) => (
                  <img
                    key={p.id}
                    src={`/api/events/${invitation.id}/photos/${p.id}/file`}
                    alt={dict.space.photoAlt}
                    loading="lazy"
                    className="aspect-square w-full object-cover rounded-2xl border border-border"
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Event Room: Chat, Random Picker & Mutual Matching */}
      <div className="mt-8">
        <EventRoomPanel eventId={invitation.id} />
      </div>

      {/* PREVIEW MODAL */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-border rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-serif font-bold text-foreground">Invitation Card Preview</h3>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="text-muted hover:text-foreground text-sm font-bold"
              >
                ✕ Close
              </button>
            </div>
            <div className="rounded-2xl overflow-hidden border border-border shadow-lg">
              <img src={invitation.coverPath} alt={invitation.title} className="w-full aspect-video object-cover" />
              <div className="p-4 space-y-2 text-center bg-surface">
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">
                  {inviteCategoryLabel(invitation)} • {isOnline ? 'Online' : 'In-Person'}
                </span>
                <h4 className="text-xl font-serif font-bold text-foreground">{invitation.title}</h4>
                <p className="text-xs text-muted">{invitation.description}</p>
                <div className="pt-2 text-xs font-medium text-foreground">
                  📅 {new Date(invitation.startAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </div>
              </div>
            </div>
            <Button variant="secondary" size="sm" className="w-full" onClick={() => setShowPreviewModal(false)}>
              Back to Full Page
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
