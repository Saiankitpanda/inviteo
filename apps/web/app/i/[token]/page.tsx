'use client';

import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { useAuth } from '@/lib/context/AuthContext';
import { normalizeExternalUrl, getSpotifyEmbedUrl, buildGoogleCalendarUrl } from '@/lib/url';
import { isDeveloperEnvironment } from '@/lib/developerAccess';
import { getSpotifyRecommendations, isValidSpotifyUrl } from '@/lib/spotifyPlaylists';
import { authFetch } from '@/lib/authFetch';
import { getThemeById, getFontById } from '@/lib/themes';
import { getFlipDelta, flipInvertTransform } from '@/lib/flip';
import { Input } from '@/components/ui/Input';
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
  MessageSquare,
  Send,
  CreditCard,
  XCircle,
  Lock,
  ChevronDown,
  ChevronUp,
  Shirt,
  Utensils,
  Car,
  BedDouble,
  ImagePlus,
} from 'lucide-react';
import QRCode from 'qrcode';
import { EMOJI_SET } from '@/lib/emoji';
import { launchConfetti } from '@/lib/confetti';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { suggestColorFromText } from '@/lib/autoColor';
import { EventRoomPanel } from '@/components/EventRoomPanel';
import { DirectionalRsvp, RsvpChoice } from '@/components/rsvp/DirectionalRsvp';
import { InvitationSkeleton } from '@/components/invite/InvitationSkeleton';
import { InviteRsvpBar } from '@/components/invite/InviteRsvpBar';
import { AnimatedFace } from '@/components/feedback/AnimatedFace';
import styles from '@/components/invite/inviteExperience.module.css';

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

function formatEventDate(startAt: string, timeZone?: string): string {
  try {
    return new Date(startAt).toLocaleDateString(undefined, {
      ...(timeZone ? { timeZone } : {}),
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return new Date(startAt).toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }
}

function formatEventTime(iso: string, timeZone?: string): string {
  try {
    return new Date(iso).toLocaleTimeString(undefined, {
      ...(timeZone ? { timeZone } : {}),
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  }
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
  const [canManage, setCanManage] = useState(false);

  // Comment submission
  const [commentText, setCommentText] = useState('');
  const [commentAuthor, setCommentAuthor] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  // Playlist suggestion
  const [playlistSuggestUrl, setPlaylistSuggestUrl] = useState('');
  const [playlistSuggestMsg, setPlaylistSuggestMsg] = useState<string | null>(null);
  const [suggestingPlaylist, setSuggestingPlaylist] = useState(false);

  // Experience state: collapsed hero <-> expanded event page (FLIP, same card node)
  const [expanded, setExpanded] = useState(false);
  const slotRef = useRef<HTMLDivElement | null>(null);
  const flipStart = useRef<{ left: number; top: number; width: number } | null>(null);

  // Transient toast (share / copy feedback)
  const [toast, setToast] = useState<{ message: string; kind: 'info' | 'error' } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = (message: string, kind: 'info' | 'error' = 'info') => {
    setToast({ message, kind });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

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

  const loadInvite = async () => {
    setLoading(true);
    setError(null);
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
  };

  useEffect(() => {
    if (token) {
      loadInvite();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  /* ------------------------------------------------------------------ */
  /* Card expansion — FLIP on the single shared card node                */
  /* ------------------------------------------------------------------ */

  const captureSlotRect = () => {
    const el = slotRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    flipStart.current = { left: rect.left, top: rect.top, width: rect.width };
  };

  const expandCard = () => {
    if (expanded) return;
    captureSlotRect();
    setExpanded(true);
  };

  const collapseCard = () => {
    if (!expanded) return;
    captureSlotRect();
    // Return to the hero viewport so the collapsed card is visible.
    window.scrollTo({ top: 0, behavior: 'auto' });
    setExpanded(false);
  };

  useLayoutEffect(() => {
    const el = slotRef.current;
    const first = flipStart.current;
    if (!el || !first) return;
    flipStart.current = null;
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const last = el.getBoundingClientRect();
    const delta = getFlipDelta(first, last);
    if (delta.isStatic) return;
    el.style.transformOrigin = 'top left';
    el.style.transform = flipInvertTransform(delta);
    el.style.transition = 'none';
    void el.offsetWidth; // force reflow so the inverted state paints
    el.style.transition = 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)';
    el.style.transform = '';
    const done = () => {
      el.style.transition = '';
      el.style.transformOrigin = '';
      el.removeEventListener('transitionend', done);
    };
    el.addEventListener('transitionend', done);
  }, [expanded]);

  /* ------------------------------------------------------------------ */
  /* RSVP                                                                */
  /* ------------------------------------------------------------------ */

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
    const start = new Date(invitation.startAt);
    if (Number.isNaN(start.getTime())) return;
    const end = invitation.endAt ? new Date(invitation.endAt) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const safeEnd = Number.isNaN(end.getTime()) ? new Date(start.getTime() + 2 * 60 * 60 * 1000) : end;
    const stamp = (d: Date) => d.toISOString().replace(/-|:|\.\d+/g, '');
    const where = invitation.location?.isOnline
      ? invitation.location?.onlineUrl || invitation.location?.name || ''
      : invitation.location?.name || '';
    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//inviteo//Events//EN',
      'BEGIN:VEVENT',
      `UID:${invitation.id || 'inviteo'}@inviteo.me`,
      `SUMMARY:${invitation.title || 'inviteo Event'}`,
      `DESCRIPTION:${[invitation.description, invitation.location?.onlineUrl].filter(Boolean).join(' ')}`,
      `LOCATION:${where}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(safeEnd)}`,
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

  const handleShare = async () => {
    const url = window.location.href;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: invitation?.title || 'inviteo invitation', url });
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(dict.invite.shareCopied);
    } catch {
      showToast(dict.invite.shareError, 'error');
    }
  };

  /* ------------------------------------------------------------------ */
  /* Theme-derived tokens (computed early so gate/state pages are themed) */
  /* ------------------------------------------------------------------ */

  const rawThemeId = invitation?.themeConfig?.themeId || invitation?.templateId;
  const earlyTheme = getThemeById(rawThemeId);
  const isGenericInviteTheme = !rawThemeId || rawThemeId === 'gathering' || rawThemeId === 'plain';
  const accent = invitation
    ? invitation.themeConfig?.accentColor ||
      invitation.accentColor ||
      (isGenericInviteTheme ? suggestColorFromText(invitation.title, invitation.description) : earlyTheme.colors.primary)
    : earlyTheme.colors.primary;
  const isDark = Boolean(earlyTheme.isDark);
  const softBorder = isDark ? 'rgba(245,242,234,0.16)' : 'rgba(21,21,21,0.14)';
  const successColor = isDark ? '#6ee7b7' : '#047857';
  const maybeColor = isDark ? '#fcd34d' : '#92400e';
  const declinedColor = isDark ? '#fda4af' : '#b91c1c';

  const pageStyle = {
    // Invitation-theme-driven surroundings (source of truth: theme config)
    '--invite-bg': earlyTheme.colors.canvas,
    '--invite-surface': earlyTheme.colors.surface,
    '--invite-text': earlyTheme.colors.text,
    '--invite-muted': earlyTheme.colors.muted,
    '--invite-accent': accent,
    '--invite-on-accent': earlyTheme.colors.onPrimary,
    '--invite-border-soft': softBorder,
    '--invite-success': successColor,
    '--invite-maybe': maybeColor,
    '--invite-declined': declinedColor,
    // Adapt shared UI primitives (Input, DirectionalRsvp, Tailwind tokens)
    '--canvas': earlyTheme.colors.canvas,
    '--solid': earlyTheme.colors.surface,
    '--text': earlyTheme.colors.text,
    '--muted': earlyTheme.colors.muted,
    '--border': softBorder,
    '--primary': accent,
    '--on-primary': earlyTheme.colors.onPrimary,
    '--ink': earlyTheme.colors.text,
    '--paper': earlyTheme.colors.canvas,
    '--success': successColor,
    '--maybe': maybeColor,
    '--declined': declinedColor,
    colorScheme: isDark ? 'dark' : 'light',
  } as React.CSSProperties;

  /** Minimal shell for gate/state pages (sign-in, locked, error). */
  const renderStatePage = (content: React.ReactNode) => (
    <div className={styles.page} style={pageStyle}>
      <header className={styles.topBar}>
        <Link href="/" className={styles.brand} aria-label={dict.invite.backHomeLabel}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/brand/icon.svg" alt="" className={styles.brandIcon} />
          <span className={styles.brandWord}>inviteo</span>
        </Link>
        {invitation && (
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleShare}
            aria-label={dict.invite.shareTitle}
          >
            <Share2 aria-hidden="true" width={18} height={18} />
          </button>
        )}
      </header>
      <div className={styles.stateWrap}>{content}</div>
    </div>
  );

  /* ------------------------------------------------------------------ */
  /* Gates                                                               */
  /* ------------------------------------------------------------------ */

  if (loading || authLoading) {
    return <InvitationSkeleton />;
  }

  // Guests must sign in (Firebase Auth) before previewing / RSVPing — accounts appear in Console
  if (invitation && !guestSignedIn) {
    const next = encodeURIComponent(`/i/${token}`);
    const gateMeta = [
      invitation.startAt
        ? `${formatEventDate(invitation.startAt, invitation.timeZone)} · ${formatEventTime(invitation.startAt, invitation.timeZone)}`
        : '',
      invitation.location?.name || '',
    ]
      .filter(Boolean)
      .join(' · ');

    return renderStatePage(
      <div className="w-full max-w-[360px] flex flex-col items-center gap-4">
        <p className={styles.hostIntro}>
          <span className={styles.hostAvatar} aria-hidden="true">
            {invitation.hostAvatarEmoji || '🎉'}
          </span>
          <span>
            <strong>{invitation.hostName || 'Your host'}</strong> sent you an invite
          </span>
        </p>
        <div className="w-full max-w-[300px] mx-auto flex justify-center">
          <EventPreview3D
            title={invitation.title}
            startAt={invitation.startAt}
            href={`/login?next=${next}`}
            actionLabel="Open"
            accentColor={accent}
            hostName={invitation.hostName}
            metaText={gateMeta}
            coverImage={invitation.coverPath || undefined}
            emojis={invitation.emojiDecorations}
            timeZone={invitation.timeZone}
          />
        </div>
        <p className={styles.stateText} style={{ fontSize: '0.78rem', textAlign: 'center' }}>
          Sign in with Google or email to open the full invite &amp; RSVP.
        </p>
      </div>
    );
  }

  if (locked && invitation) {
    return renderStatePage(
      <div className={styles.stateCard}>
        <AnimatedFace label="Password protected invitation" />
        <h1 className={styles.stateTitle}>{invitation.title}</h1>
        <p className={styles.stateText}>
          This invitation is password-protected. Enter the event password from your host to view
          details and RSVP.
        </p>
        {unlockError && (
          <p role="alert" className={styles.stateText} style={{ color: 'var(--invite-declined)' }}>
            {unlockError}
          </p>
        )}
        <form onSubmit={handleUnlock} className={styles.unlockForm}>
          <Input
            label="Event Password"
            type="password"
            value={unlockPassword}
            onChange={(e) => setUnlockPassword(e.target.value)}
            placeholder="Enter password..."
            required
          />
          <button type="submit" className={styles.btnPrimary}>
            <Lock aria-hidden="true" width={16} height={16} />
            Unlock Invitation
          </button>
        </form>
      </div>
    );
  }

  if (error || !invitation) {
    return renderStatePage(
      <div className={styles.stateCard}>
        <AnimatedFace label="Invitation unavailable" />
        <h1 className={styles.stateTitle}>Invitation Unavailable</h1>
        <p className={styles.stateText}>
          {error || 'This invitation link may have expired or been revoked.'}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
          <button type="button" className={styles.btnPrimary} onClick={() => loadInvite()}>
            {dict.invite.retryLabel}
          </button>
          <Link href="/" className={styles.btnSecondary}>
            {dict.invite.backHomeLabel}
          </Link>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------ */
  /* Derived data                                                        */
  /* ------------------------------------------------------------------ */

  const playlists = links.filter((l: any) => l.category === 'playlist');
  const activities = links.filter((l: any) => l.category !== 'playlist');
  const isOnline = Boolean(invitation.location?.isOnline);
  const displayFont = getFontById(
    invitation.themeConfig?.fontId || earlyTheme.defaultFont
  ).displayFont;
  const goingCount = Number(invitation.stats?.goingCount || 0);
  const maybeCount = Number(invitation.stats?.maybeCount || 0);

  const googleCalendarUrl = buildGoogleCalendarUrl({
    title: invitation.title || 'inviteo Event',
    startAt: invitation.startAt,
    endAt: invitation.endAt,
    details: [invitation.description, invitation.location?.onlineUrl].filter(Boolean).join('\n'),
    location: invitation.location?.isOnline
      ? invitation.location?.onlineUrl || invitation.location?.name || ''
      : [invitation.location?.name, invitation.location?.address].filter(Boolean).join(', '),
  });

  const addressLocked =
    Boolean(invitation.location?.hideUntilRsvp) &&
    (!confirmedGuest || confirmedGuest.status === 'declined');

  const displayAddress = isOnline
    ? revealedAddress || invitation.location?.onlineUrl || ''
    : revealedAddress || invitation.location?.address || '';

  const directionsUrl =
    invitation.mapsUrl ||
    (displayAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(displayAddress)}`
      : null);

  const cardData = {
    title: invitation.title,
    description: invitation.description,
    themeId: invitation.themeConfig?.themeId || '',
    templateId: invitation.templateId,
    fontId: invitation.themeConfig?.fontId,
    effectId: invitation.themeConfig?.effectId,
    accentColor: invitation.themeConfig?.accentColor || invitation.accentColor,
    backgroundMode: (invitation.themeConfig?.coverStyle === 'solid' ? 'solid' : 'gradient') as 'solid' | 'gradient',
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
  };

  const rsvpBarConfirmed = confirmedGuest
    ? { status: confirmedGuest.status as RsvpChoice, displayName: confirmedGuest.displayName || '' }
    : null;

  const openRsvpPanel = () => {
    document.getElementById('rsvp-panel')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  return (
    <div className={styles.page} style={pageStyle}>
      {/* Minimal immersive header: logo left, share right */}
      <header className={styles.topBar}>
        <Link href="/" className={styles.brand} aria-label={dict.invite.backHomeLabel}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/brand/icon.svg" alt="" className={styles.brandIcon} />
          <span className={styles.brandWord}>inviteo</span>
        </Link>
        <div className="flex items-center gap-2">
          {canManage && invitation.id && (
            <Link href={`/app/events/${invitation.id}?edit=1`} className={styles.managePill}>
              Manage
            </Link>
          )}
          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleShare}
            aria-label={dict.invite.shareTitle}
          >
            <Share2 aria-hidden="true" width={18} height={18} />
          </button>
        </div>
      </header>

      <div className={styles.pageInner}>
        {/*
          One wrapper, two layouts: .hero (collapsed, centred invitation) and
          .content (expanded event page). The card slot below is a single node,
          so the FLIP expansion animates the same 3D invitation in place.
        */}
        <div className={expanded ? styles.content : styles.hero}>
          {!expanded && (
            <p className={styles.hostIntro}>
              <span className={styles.hostAvatar} aria-hidden="true">
                {invitation.hostAvatarEmoji || '🎉'}
              </span>
              <span>
                <strong>{invitation.hostName || 'Your host'}</strong> sent you an invite
              </span>
            </p>
          )}

          <div className={expanded ? styles.contentGrid : undefined}>
            <div className={styles.cardCol}>
              <div
                ref={slotRef}
                className={`${styles.cardSlot} ${expanded ? styles.cardSlotOpen : styles.cardSlotHero}`}
                aria-expanded={expanded}
              >
                {expanded ? (
                  <InviteCardRenderer data={cardData} />
                ) : (
                  <div className="w-full max-w-[280px] mx-auto">
                    <EventPreview3D
                      title={invitation.title}
                      description={invitation.description}
                      startAt={invitation.startAt}
                      href="#rsvp-panel"
                      actionLabel="Open"
                      accentColor={accent}
                      hostName={invitation.hostName}
                      metaText={invitation.location?.name || ''}
                      coverImage={invitation.coverPath || undefined}
                      emojis={invitation.emojiDecorations}
                      onSelect={expandCard}
                    />
                  </div>
                )}
              </div>

              {expanded && (
                <div className={styles.collapseRow}>
                  <button type="button" className={styles.collapseBtn} onClick={collapseCard}>
                    <ChevronUp aria-hidden="true" width={14} height={14} />
                    {dict.invite.collapse}
                  </button>
                </div>
              )}
            </div>

            {expanded && (
              <div className={styles.detailsCol}>
                {/* Host update (latest delivered in-app reminder) */}
                {invitation.latestReminder && (
                  <section className={styles.section} aria-label={dict.invite.hostNotice}>
                    <div className={styles.hostCard} style={{ borderColor: 'var(--invite-accent)' }}>
                      <div className={styles.hostCardAvatar} aria-hidden="true">
                        <Bell width={20} height={20} style={{ color: 'var(--invite-accent)' }} />
                      </div>
                      <div>
                        <p className={styles.hostCardName}>{dict.invite.hostNotice}</p>
                        <p className={styles.hostCardBio}>
                          <strong>{invitation.latestReminder.subject}</strong> —{' '}
                          {invitation.latestReminder.message}
                        </p>
                      </div>
                    </div>
                  </section>
                )}

                {/* Section A — Event information */}
                <section className={styles.section} aria-labelledby="invite-event-details-title">
                  <p className={styles.sectionTitle}>{dict.invite.eventDetails}</p>
                  <h1
                    id="invite-event-details-title"
                    className={styles.eventTitle}
                    style={{ fontFamily: displayFont }}
                  >
                    {invitation.title}
                  </h1>
                  <ul className={styles.infoList}>
                    <li className={styles.infoRow}>
                      <span className={styles.infoIcon} aria-hidden="true">
                        <Calendar />
                      </span>
                      <div>
                        <span className={styles.infoLabel}>{dict.invite.startsAt}</span>
                        <span className={styles.infoValue}>
                          {formatEventDate(invitation.startAt, invitation.timeZone)}
                        </span>{' · '}
                        <span className={styles.infoSub}>
                          {formatEventTime(invitation.startAt, invitation.timeZone)}
                          {invitation.timeZone ? ` · ${invitation.timeZone}` : ''}
                        </span>
                      </div>
                    </li>
                    {invitation.endAt && (
                      <li className={styles.infoRow}>
                        <span className={styles.infoIcon} aria-hidden="true">
                          <Clock />
                        </span>
                        <div>
                          <span className={styles.infoLabel}>{dict.invite.endsAt}</span>
                          <span className={styles.infoValue}>
                            {formatEventTime(invitation.endAt, invitation.timeZone)}
                          </span>
                        </div>
                      </li>
                    )}
                    <li className={styles.infoRow}>
                      <span className={styles.infoIcon} aria-hidden="true">
                        {isOnline ? <Video /> : <MapPin />}
                      </span>
                      <div>
                        <span className={styles.infoLabel}>{isOnline ? 'Online' : dict.invite.locationTitle}</span>
                        <span className={styles.infoValue}>
                          {invitation.location?.name || (isOnline ? 'Online Gathering' : 'Venue TBA')}
                        </span>
                      </div>
                    </li>
                  </ul>
                </section>

                {/* Section B — Location */}
                {!isOnline && (
                  <section className={styles.section} aria-labelledby="invite-location-title">
                    <p id="invite-location-title" className={styles.sectionTitle}>
                      {dict.invite.locationTitle}
                    </p>
                    <ul className={styles.infoList}>
                      <li className={styles.infoRow}>
                        <span className={styles.infoIcon} aria-hidden="true">
                          <MapPin />
                        </span>
                        <div>
                          <span className={styles.infoLabel}>{invitation.location?.name || 'Venue'}</span>
                          {addressLocked ? (
                            <span className={styles.infoValue}>
                              🔒 Exact venue address and directions are revealed right after you confirm
                              your RSVP.
                            </span>
                          ) : displayAddress ? (
                            <span className={styles.infoValue}>{displayAddress}</span>
                          ) : null}
                        </div>
                      </li>
                    </ul>
                    <div className={styles.actionList} style={{ marginTop: 14 }}>
                      {directionsUrl && (
                        <a href={directionsUrl} target="_blank" rel="noreferrer" className={styles.actionLink}>
                          <MapPin />
                          {dict.invite.directionsLabel}
                        </a>
                      )}
                      {invitation.venuePhone && (
                        <a href={`tel:${invitation.venuePhone}`} className={styles.actionLink}>
                          <Phone />
                          {dict.invite.callVenueLabel}
                        </a>
                      )}
                      {invitation.venueWebsite && (
                        <a
                          href={normalizeExternalUrl(invitation.venueWebsite)}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.actionLink}
                        >
                          <Globe />
                          {dict.invite.venueSiteLabel}
                        </a>
                      )}
                    </div>
                  </section>
                )}

                {/* Section C — Host */}
                <section className={styles.section} aria-labelledby="invite-host-title">
                  <p id="invite-host-title" className={styles.sectionTitle}>
                    {dict.invite.hostTitle}
                  </p>
                  <div className={styles.hostCard}>
                    <div className={styles.hostCardAvatar} aria-hidden="true">
                      {invitation.hostAvatarEmoji || '🎉'}
                    </div>
                    <div>
                      <p className={styles.hostCardName}>{invitation.hostName || 'Your host'}</p>
                      {invitation.hostBio && (
                        <p className={styles.hostCardBio}>{invitation.hostBio}</p>
                      )}
                      <p className={styles.hostCardMeta}>
                        {dict.invite.eventsHosted}: {invitation.eventsHosted || 1} · {dict.invite.memberSince}
                      </p>
                    </div>
                    {invitation.hostEmail && (
                      <a
                        href={`mailto:${invitation.hostEmail}?subject=${encodeURIComponent(`Help with: ${invitation.title}`)}`}
                        className={styles.actionLink}
                        style={{ marginLeft: 'auto', flexShrink: 0 }}
                      >
                        <Mail />
                        {dict.invite.supportLink}
                      </a>
                    )}
                  </div>
                </section>

                {/* Section D — About the event */}
                <section className={styles.section} aria-labelledby="invite-about-title">
                  <p id="invite-about-title" className={styles.sectionTitle}>
                    {dict.invite.aboutTitle}
                  </p>
                  {invitation.description && (
                    <p className={styles.description}>{invitation.description}</p>
                  )}
                  {(invitation.dressCode ||
                    invitation.foodInfo ||
                    invitation.parkingInfo ||
                    invitation.accommodationInfo ||
                    Number(invitation.costPerPerson || 0) > 0) && (
                    <ul className={styles.guideList}>
                      {invitation.dressCode && (
                        <li className={styles.guideRow}>
                          <Shirt aria-hidden="true" />
                          <span>
                            <strong>Dress code:</strong> {invitation.dressCode}
                          </span>
                        </li>
                      )}
                      {invitation.foodInfo && (
                        <li className={styles.guideRow}>
                          <Utensils aria-hidden="true" />
                          <span>
                            <strong>Food &amp; drinks:</strong> {invitation.foodInfo}
                          </span>
                        </li>
                      )}
                      {invitation.parkingInfo && (
                        <li className={styles.guideRow}>
                          <Car aria-hidden="true" />
                          <span>
                            <strong>Parking:</strong> {invitation.parkingInfo}
                          </span>
                        </li>
                      )}
                      {invitation.accommodationInfo && (
                        <li className={styles.guideRow}>
                          <BedDouble aria-hidden="true" />
                          <span>
                            <strong>Accommodation:</strong> {invitation.accommodationInfo}
                          </span>
                        </li>
                      )}
                      {Number(invitation.costPerPerson || 0) > 0 && (
                        <li className={styles.guideRow}>
                          <CreditCard aria-hidden="true" />
                          <span>
                            <strong>{dict.invite.costLabel}:</strong> ₹{invitation.costPerPerson} / person
                            {invitation.paymentHandle ? ` (${invitation.paymentHandle})` : ''}
                          </span>
                        </li>
                      )}
                    </ul>
                  )}
                  {invitation.performers && invitation.performers.length > 0 && (
                    <ul className={styles.guideList}>
                      {invitation.performers.map((p: any, idx: number) => (
                        <li key={idx} className={styles.guideRow}>
                          <span aria-hidden="true">{p.emoji || '🎭'}</span>
                          <span>
                            <strong>{p.name}</strong> · {p.role}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Section E — Guests (real counts only) */}
                <section className={styles.section} aria-labelledby="invite-guests-title">
                  <p id="invite-guests-title" className={styles.sectionTitle}>
                    {dict.invite.guestsTitle}
                  </p>
                  <div className={styles.guestLine}>
                    <div className={styles.guestStack} aria-hidden="true">
                      <span className={styles.guestCircle}>{invitation.hostAvatarEmoji || '🎉'}</span>
                      <span className={styles.guestCircle}>
                        <Users width={14} height={14} />
                      </span>
                      <span className={styles.guestCircle}>
                        <Users width={14} height={14} />
                      </span>
                    </div>
                    <div className={styles.guestCounts}>
                      {goingCount > 0 ? (
                        <strong>
                          {goingCount}{' '}
                          {goingCount === 1 ? dict.invite.oneFriendGoing : dict.invite.friendsGoing}
                        </strong>
                      ) : (
                        <strong>{dict.invite.noResponsesYet}</strong>
                      )}
                      {maybeCount > 0 && <span>{maybeCount} {dict.invite.friendsMaybe}</span>}
                    </div>
                  </div>
                </section>

                {/* Section F — Additional actions */}
                <section className={styles.section} aria-labelledby="invite-actions-title">
                  <p id="invite-actions-title" className={styles.sectionTitle}>
                    {dict.invite.actionsTitle}
                  </p>
                  <ul className={styles.actionList}>
                    <li>
                      <button type="button" className={styles.actionLink} onClick={generateICS}>
                        <Download />
                        {dict.invite.addCalendarLabel}
                      </button>
                    </li>
                    {googleCalendarUrl && (
                      <li>
                        <a href={googleCalendarUrl} target="_blank" rel="noreferrer" className={styles.actionLink}>
                          <Calendar />
                          {dict.invite.addGoogleCalendarLabel}
                        </a>
                      </li>
                    )}
                    {isOnline && (invitation.location?.onlineUrl || revealedAddress) && (
                      <li>
                        <a
                          href={normalizeExternalUrl(revealedAddress || invitation.location?.onlineUrl || '')}
                          target="_blank"
                          rel="noreferrer"
                          className={`${styles.actionLink} ${styles.actionPrimary}`}
                        >
                          <Video />
                          {dict.invite.joinMeetLabel}
                        </a>
                      </li>
                    )}
                    {isOnline && addressLocked && (
                      <li>
                        <span className={styles.guideRow} style={{ padding: '8px 4px' }}>
                          🔒 The online meeting link will be revealed once you confirm your RSVP.
                        </span>
                      </li>
                    )}
                    {invitation.driveAlbumUrl && (
                      <li>
                        <a
                          href={normalizeExternalUrl(invitation.driveAlbumUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.actionLink}
                        >
                          <ImagePlus />
                          {dict.invite.drivePhotosLabel}
                        </a>
                      </li>
                    )}
                    <li>
                      <button type="button" className={styles.actionLink} onClick={handleShare}>
                        <Share2 />
                        {dict.invite.shareTitle}
                      </button>
                    </li>
                  </ul>
                </section>

                {/* Music — soundtrack + guest suggestions */}
                {(invitation.musicUrl || invitation.guestEditableFields?.music !== false) && (
                  <section className={styles.section} aria-labelledby="invite-music-title">
                    <p id="invite-music-title" className={styles.sectionTitle}>
                      {dict.invite.goodToKnowTitle}
                    </p>
                    {invitation.musicUrl && (
                      <div className="space-y-3">
                        <a
                          href={normalizeExternalUrl(invitation.musicUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.actionLink}
                        >
                          <Music />
                          {getSpotifyEmbedUrl(invitation.musicUrl)
                            ? 'Event Soundtrack on Spotify'
                            : 'Featured Event Soundtrack / Playlist'}
                        </a>
                        {getSpotifyEmbedUrl(invitation.musicUrl) && (
                          <div className="overflow-hidden rounded-2xl border border-[var(--invite-border-soft)] shadow-sm max-w-md">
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
                      </div>
                    )}

                    {invitation.guestEditableFields?.music !== false && (
                      <div
                        className="mt-4 p-4 rounded-2xl border border-[var(--invite-border-soft)] bg-[var(--invite-surface)] space-y-3"
                        style={{ background: 'color-mix(in srgb, var(--invite-surface) 60%, transparent)' }}
                      >
                        <p className="text-xs font-bold" style={{ color: 'var(--invite-text)' }}>
                          <Music className="inline w-3.5 h-3.5 mr-1.5" style={{ color: 'var(--invite-accent)' }} />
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
                                className="text-[10px] px-2.5 py-1.5 min-h-[32px] rounded-lg border border-[var(--invite-border-soft)] text-[var(--invite-muted)] hover:text-[var(--invite-text)] hover:border-[var(--invite-accent)] transition-colors"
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
                          <p className="text-[11px]" style={{ color: 'var(--invite-declined)' }}>
                            Paste a valid open.spotify.com link.
                          </p>
                        )}
                        <button
                          type="button"
                          className={styles.btnSecondary}
                          disabled={!isValidSpotifyUrl(playlistSuggestUrl) || suggestingPlaylist}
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
                          {suggestingPlaylist ? 'Sharing…' : 'Share playlist'}
                        </button>
                        {playlistSuggestMsg && (
                          <p role="status" className="text-[11px]" style={{ color: 'var(--invite-muted)' }}>
                            {playlistSuggestMsg}
                          </p>
                        )}
                      </div>
                    )}
                  </section>
                )}

                {/* RSVP — the conversion. DirectionalRsvp is the integrated Uiverse switch. */}
                {invitation.status === 'cancelled' ? (
                  <section className={styles.section}>
                    <p
                      role="status"
                      className="rounded-2xl border px-4 py-3 text-sm font-semibold"
                      style={{
                        borderColor: 'var(--invite-declined)',
                        background: 'color-mix(in srgb, var(--invite-declined) 10%, transparent)',
                        color: 'var(--invite-text)',
                      }}
                    >
                      This gathering was cancelled. RSVP is closed.
                    </p>
                  </section>
                ) : (
                  <section className={styles.section} id="rsvp-panel" aria-labelledby="rsvp-panel-title">
                    <div className={styles.rsvpPanel}>
                      {confirmedGuest ? (
                        <div className={styles.rsvpConfirmed}>
                          <p role="status" className="sr-only">
                            {confirmedGuest.status === 'going'
                              ? dict.rsvp.goingSaved
                              : confirmedGuest.status === 'maybe'
                                ? dict.rsvp.maybeSaved
                                : dict.rsvp.declinedMessage}
                          </p>
                          <div className={styles.rsvpConfirmedIcon}>
                            <CheckCircle aria-hidden="true" />
                          </div>
                          <h2 id="rsvp-panel-title" className={styles.rsvpConfirmedTitle}>
                            {confirmedGuest.status === 'going'
                              ? dict.rsvp.goingSaved
                              : confirmedGuest.status === 'maybe'
                                ? dict.rsvp.maybeSaved
                                : dict.rsvp.declinedMessage}
                          </h2>
                          <div className="text-3xl leading-none" aria-hidden="true">
                            {confirmedGuest.avatarEmoji || avatarEmoji}
                          </div>
                          <p className={styles.rsvpConfirmedText}>
                            Thank you,{' '}
                            <strong style={{ color: 'var(--invite-text)' }}>
                              {confirmedGuest.displayName}
                            </strong>
                            !
                            {confirmedGuest.plusOnes > 0 &&
                              ` (${confirmedGuest.plusOnes + 1} guests total)`}
                          </p>

                          {/* Show revealed address / link right in confirmed block */}
                          {revealedAddress && (
                            <div
                              className="p-3 rounded-xl text-xs font-medium w-full"
                              style={{
                                border: '1px solid var(--invite-success)',
                                background: 'color-mix(in srgb, var(--invite-success) 10%, transparent)',
                                color: 'var(--invite-text)',
                              }}
                            >
                              {isOnline ? '💻 Meeting Link Revealed:' : '📍 Venue Address Revealed:'}{' '}
                              <strong>{revealedAddress}</strong>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                            <button type="button" className={styles.actionLink} onClick={generateICS}>
                              <Download />
                              {dict.rsvp.addToCalendar}
                            </button>
                            <button type="button" className={styles.actionLink} onClick={handleShare}>
                              <Share2 />
                              {dict.rsvp.shareInvite}
                            </button>
                            <button
                              type="button"
                              className={styles.actionLink}
                              onClick={() => setConfirmedGuest(null)}
                            >
                              Edit Response
                            </button>
                            <button
                              type="button"
                              className={styles.actionLink}
                              onClick={handleCancelRsvp}
                              style={{ color: 'var(--invite-declined)' }}
                            >
                              <XCircle />
                              {dict.invite.cancelRsvp}
                            </button>
                          </div>

                          {/* QR Code Entry Pass */}
                          {qrCodeDataUrl && confirmedGuest.status === 'going' && (
                            <div className="mt-4 pt-4 border-t border-[var(--invite-border-soft)] flex flex-col items-center w-full">
                              <span className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--invite-muted)' }}>
                                Event Entry Pass
                              </span>
                              <div
                                className="p-3 rounded-2xl shadow-md"
                                style={{ background: 'var(--invite-surface)', border: '1px solid var(--invite-border-soft)' }}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={qrCodeDataUrl} alt="Invitation QR" className="w-32 h-32" />
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <>
                          <h2 id="rsvp-panel-title" className={styles.rsvpPanelTitle}>
                            {dict.invite.rsvpSectionTitle}
                          </h2>
                          <p className={styles.rsvpPanelSub}>{dict.invite.rsvpSectionSub}</p>
                          {cancelled && (
                            <p role="status" className="text-xs mb-3" style={{ color: 'var(--invite-success)' }}>
                              {dict.invite.cancelConfirm}
                            </p>
                          )}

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
                            accentColor={accent}
                          />

                          <form onSubmit={handleRsvpSubmit} className="space-y-4 mt-4">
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
                                    aria-pressed={emojiReaction === em}
                                    onClick={() => setEmojiReaction(em)}
                                    className={`min-w-[44px] min-h-[44px] rounded-xl border text-lg flex items-center justify-center transition-all ${
                                      emojiReaction === em
                                        ? 'border-[var(--invite-accent)] bg-[var(--invite-accent)]/15 scale-105'
                                        : 'border-[var(--invite-border-soft)] bg-black/5 dark:bg-white/5 hover:border-[var(--invite-accent)]/50'
                                    }`}
                                  >
                                    {em}
                                  </button>
                                ))}
                              </div>
                            </div>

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
                                    aria-pressed={avatarEmoji === emoji}
                                    onClick={() => setAvatarEmoji(emoji)}
                                    className={`text-xl w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                                      avatarEmoji === emoji
                                        ? 'bg-[var(--invite-accent)]/20 ring-2 ring-[var(--invite-accent)]/40 scale-110'
                                        : 'bg-black/5 dark:bg-white/5 hover:bg-black/10'
                                    }`}
                                  >
                                    {emoji}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Custom Host Questionnaire */}
                            {Array.isArray(invitation.questionnaires) && invitation.questionnaires.length > 0 && (
                              <div className="space-y-3 pt-2 border-t border-[var(--invite-border-soft)]">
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
                                      setQuestionnaireAnswers({
                                        ...questionnaireAnswers,
                                        [q.id]: e.target.value,
                                      })
                                    }
                                  />
                                ))}
                              </div>
                            )}

                            <button type="submit" className={styles.btnPrimary} style={{ width: '100%' }}>
                              {submitting ? 'Saving…' : hasSubmittedBefore ? dict.rsvp.update : dict.rsvp.submit}
                            </button>
                          </form>
                        </>
                      )}
                    </div>
                  </section>
                )}

                {/* Event playlist + activities */}
                {invitation.showPlaylist && playlists.length > 0 && (
                  <section className={styles.section} aria-labelledby="invite-playlist-title">
                    <p id="invite-playlist-title" className={styles.sectionTitle}>
                      {dict.invite.playlistTitle}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {playlists.map((pl) => {
                        const spotifyEmbed = getSpotifyEmbedUrl(pl.url);
                        const href = normalizeExternalUrl(pl.url);
                        return (
                          <div
                            key={pl.id}
                            className="p-4 rounded-2xl border border-[var(--invite-border-soft)] space-y-3"
                            style={{ background: 'color-mix(in srgb, var(--invite-surface) 60%, transparent)' }}
                          >
                            <a href={href} target="_blank" rel="noreferrer" className="block">
                              <p className="text-sm font-semibold truncate" style={{ color: 'var(--invite-text)' }}>
                                {pl.title}
                              </p>
                              <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--invite-accent)' }}>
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
                  <section className={styles.section} aria-labelledby="invite-activities-title">
                    <p id="invite-activities-title" className={styles.sectionTitle}>
                      {dict.invite.activitiesTitle}
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {activities.map((act) => (
                        <a
                          key={act.id}
                          href={act.url}
                          target="_blank"
                          rel="noreferrer"
                          className="block p-4 rounded-2xl border border-[var(--invite-border-soft)] transition-colors"
                          style={{ background: 'color-mix(in srgb, var(--invite-surface) 60%, transparent)' }}
                        >
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--invite-text)' }}>
                            {act.title}
                          </p>
                          <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold" style={{ color: 'var(--invite-accent)' }}>
                            ↗ {dict.invite.open}
                          </span>
                        </a>
                      ))}
                    </div>
                  </section>
                )}

                {/* Photo album */}
                {invitation.showPhotos && (
                  <section className={styles.section} aria-labelledby="invite-photos-title">
                    <p id="invite-photos-title" className={styles.sectionTitle}>
                      {dict.invite.albumTitle}
                    </p>

                    {process.env.NEXT_PUBLIC_ENABLE_DIRECT_STORAGE === 'true' && (
                      <form
                        onSubmit={handleGuestPhotoUpload}
                        className="mb-4 p-4 rounded-2xl border border-dashed border-[var(--invite-border-soft)] space-y-3"
                      >
                        <p className="text-xs font-semibold" style={{ color: 'var(--invite-text)' }}>
                          {dict.invite.addPhotos}
                        </p>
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
                            className="w-full text-xs text-muted file:mr-3 file:rounded-lg file:border-0 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
                            style={{ color: 'var(--invite-muted)' }}
                          />
                        </div>
                        <button
                          type="submit"
                          className={styles.btnPrimary}
                          disabled={!uploadFile || uploadingAlbum}
                        >
                          <Upload aria-hidden="true" width={15} height={15} />
                          {uploadingAlbum ? 'Uploading…' : dict.invite.uploadBtn}
                        </button>
                        {uploadOk && (
                          <p role="status" className="text-xs" style={{ color: 'var(--invite-success)' }}>
                            {dict.invite.uploadOk}
                          </p>
                        )}
                      </form>
                    )}

                    {photos.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        {photos.map((p) => (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={p.id}
                            src={`/api/events/${invitation.id}/photos/${p.id}/file`}
                            alt={dict.space.photoAlt}
                            loading="lazy"
                            className="aspect-square w-full object-cover rounded-2xl border border-[var(--invite-border-soft)]"
                          />
                        ))}
                      </div>
                    )}
                  </section>
                )}

                {/* Guest activity & comments */}
                <section className={styles.section} id="activity" aria-labelledby="invite-activity-title">
                  <p id="invite-activity-title" className={styles.sectionTitle}>
                    Activity
                  </p>
                  <form onSubmit={handlePostComment} className="space-y-3 mb-5">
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
                    <div className="flex justify-between items-center gap-2">
                      <p className="text-[11px]" style={{ color: 'var(--invite-muted)' }}>
                        Visible to invited guests and the host
                      </p>
                      <button type="submit" className={styles.btnPrimary} disabled={postingComment}>
                        <Send aria-hidden="true" width={14} height={14} />
                        {postingComment ? 'Posting…' : 'Post comment'}
                      </button>
                    </div>
                  </form>

                  {comments.length === 0 ? (
                    <p className="text-xs text-center py-4" style={{ color: 'var(--invite-muted)' }}>
                      No activity yet. RSVP above, then leave the first note!
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {comments.map((c) => (
                        <div
                          key={c.id}
                          className="p-3 rounded-2xl border border-[var(--invite-border-soft)] flex gap-3"
                        >
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
                            style={{
                              background: 'color-mix(in srgb, var(--invite-accent) 15%, transparent)',
                              color: 'var(--invite-accent)',
                            }}
                            aria-hidden="true"
                          >
                            {(c.authorName || '?').slice(0, 1).toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-bold" style={{ color: 'var(--invite-text)' }}>
                                {c.authorName}{' '}
                                <span className="font-medium" style={{ color: 'var(--invite-muted)' }}>
                                  left a note
                                </span>
                              </p>
                              <span className="text-[10px] shrink-0" style={{ color: 'var(--invite-muted)' }}>
                                {new Date(c.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--invite-text)' }}>
                              &ldquo;{c.message}&rdquo;
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Event Room: chat, reactions, picker, mutual matching */}
                <section className={styles.section} aria-label="Event room">
                  <EventRoomPanel eventId={invitation.id} />
                </section>
              </div>
            )}
          </div>

          {!expanded && (
            <button type="button" className={styles.openHint} onClick={expandCard}>
              <ChevronDown aria-hidden="true" />
              {dict.invite.tapToOpen}
            </button>
          )}
        </div>
      </div>

      {/* Small brand footer line */}
      <div className={styles.pageFooter}>
        {dict.invite.madeWith}{' '}
        <Link href="/">inviteo</Link>
      </div>

      {/* Persistent mobile RSVP action area */}
      {expanded && invitation.status !== 'cancelled' && (
        <InviteRsvpBar
          value={status}
          confirmed={rsvpBarConfirmed}
          submitting={submitting}
          onSelect={(choice) => {
            setStatus(choice);
            setRsvpError(null);
          }}
          onOpenPanel={openRsvpPanel}
        />
      )}

      {/* Transient toast */}
      {toast && (
        <div
          className={styles.toast}
          role={toast.kind === 'error' ? 'alert' : 'status'}
          data-kind={toast.kind}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}
