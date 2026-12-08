'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { MessageSquare, Shuffle, Heart, Flag, Ban, Trash2 } from 'lucide-react';
import { useAppTheme } from '@/lib/context/ThemeContext';

interface EventRoomPanelProps {
  eventId: string;
  guestNames?: string[];
  isHost?: boolean;
}

const MIN_PICKER_GUESTS = 2;

export function EventRoomPanel({ eventId, guestNames, isHost = false }: EventRoomPanelProps) {
  const { tr } = useAppTheme();
  const [fetchedGuests, setFetchedGuests] = useState<string[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [senderName, setSenderName] = useState('');
  const [blockedNames, setBlockedNames] = useState<string[]>([]);
  const [teamSize, setTeamSize] = useState(2);
  const [teams, setTeams] = useState<string[][]>([]);
  const [randomPick, setRandomPick] = useState<string | null>(null);

  // Adult-only opt-in mutual Crush & Roses
  const [isAdult, setIsAdult] = useState(false);
  const [optIn, setOptIn] = useState(false);
  const [myCrushName, setMyCrushName] = useState('');
  const [targetCrushName, setTargetCrushName] = useState('');
  const [crushKind, setCrushKind] = useState<'crush' | 'rose'>('crush');
  const [crushFeedback, setCrushFeedback] = useState<string | null>(null);

  const loadMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/room`);
      const data = await res.json();
      if (data.success) setMessages(data.messages || []);
    } catch {
      // best effort
    }
  }, [eventId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (guestNames) return;
    let cancelled = false;
    authFetch(`/api/events/${eventId}/room/guests`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.success && Array.isArray(d.names)) setFetchedGuests(d.names);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [eventId, guestNames]);

  const pickerGuests = guestNames ?? fetchedGuests;
  const canPick = pickerGuests.length >= MIN_PICKER_GUESTS;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    const res = await authFetch(`/api/events/${eventId}/room`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, senderName: senderName.trim() || undefined }),
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => [...prev, data.message]);
      setText('');
    }
  };

  const handleReact = async (messageId: string, emoji: string) => {
    const res = await authFetch(`/api/events/${eventId}/room`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messageId, emoji }),
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, reactions: data.reactions } : m))
      );
    }
  };

  const handleModerateDelete = async (messageId: string) => {
    const res = await authFetch(`/api/events/${eventId}/room?messageId=${messageId}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (data.success) {
      setMessages((prev) => prev.filter((m) => m.id !== messageId));
    }
  };

  const handleReportMessage = async (msg: any) => {
    await authFetch('/api/support/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'abuse',
        subject: `Room Message Report (${eventId})`,
        message: `Reported message ${msg.id} from ${msg.senderName}: "${msg.text}"`,
      }),
    });
    alert(tr('Message reported to moderation.', 'संदेश मॉडरेशन को रिपोर्ट कर दिया गया।'));
  };

  const runRandomPicker = () => {
    if (!canPick) return;
    const pool = pickerGuests;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setRandomPick(picked);

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const groups: string[][] = [];
    for (let i = 0; i < shuffled.length; i += Math.max(1, teamSize)) {
      groups.push(shuffled.slice(i, i + Math.max(1, teamSize)));
    }
    setTeams(groups);
  };

  const handleCrushSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCrushFeedback(null);
    const res = await authFetch(`/api/events/${eventId}/crush`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        isAdultConfirmed: isAdult,
        optIn,
        myName: myCrushName,
        targetName: targetCrushName,
        kind: crushKind,
      }),
    });
    const data = await res.json();
    setCrushFeedback(data.message || data.error);
  };

  const visibleMessages = messages.filter((m) => !blockedNames.includes(m.senderName));

  return (
    <div className="space-y-6">
      {/* Event Room Chat */}
      <Card className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            {tr('Event Room Chat', 'इवेंट रूम चैट')}
          </h3>
          <span className="text-xs text-muted">
            {visibleMessages.length}{' '}
            {visibleMessages.length === 1 ? tr('message', 'संदेश') : tr('messages', 'संदेश')}
          </span>
        </div>

        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {visibleMessages.length === 0 ? (
            <p className="text-xs text-muted py-4 text-center">{tr('No room messages yet. Say hello!', 'अभी रूम में कोई संदेश नहीं है। हेलो बोलिए!')}</p>
          ) : (
            visibleMessages.map((m) => (
              <div key={m.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-border/60 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-foreground">{m.senderName}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReportMessage(m)}
                      title={tr('Report message', 'संदेश रिपोर्ट करें')}
                      className="text-muted hover:text-amber-500"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlockedNames((b) => [...b, m.senderName])}
                      title={tr('Block user', 'यूज़र को ब्लॉक करें')}
                      className="text-muted hover:text-red-500"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => handleModerateDelete(m.id)}
                        title={tr('Remove message', 'संदेश हटाएं')}
                        className="text-muted hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm text-foreground">{m.text}</p>
                <div className="flex items-center gap-1.5 pt-1">
                  {['❤️', '🔥', '🎉'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => handleReact(m.id, em)}
                      className="px-2 py-0.5 rounded-full text-xs border border-border hover:border-primary/40"
                    >
                      {em} {m.reactions?.[em] || ''}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSendMessage} className="flex flex-col gap-2">
          <div className="sm:max-w-xs">
            <Input
              placeholder={tr('Your name', 'आपका नाम')}
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              aria-label={tr('Your name', 'आपका नाम')}
            />
          </div>
          <Input
            placeholder={tr('Write a message to the room...', 'रूम में संदेश लिखें...')}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={tr('Message', 'संदेश')}
          />
          <Button type="submit" variant="primary" className="min-h-[44px] w-full sm:w-auto sm:self-end">
            {tr('Send', 'भेजें')}
          </Button>
        </form>
      </Card>

      {/* Random Guest & Team Picker */}
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <Shuffle className="w-4 h-4 text-primary" />
            {tr('Random Guest & Team Picker', 'रैंडम गेस्ट और टीम पिकर')}
          </h3>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted">{tr('Team size', 'टीम का साइज़')}</label>
            <input
              type="number"
              min={1}
              max={10}
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              className="w-16 px-2 py-1 rounded-lg border border-border bg-surface text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={runRandomPicker} disabled={!canPick}>
              {tr('Pick & Shuffle', 'चुनें और मिलाएं')}
            </Button>
          </div>
        </div>
        {!canPick && (
          <p className="text-xs text-muted">
            {tr(
              "Need at least 2 RSVP'd guests to shuffle teams.",
              'टीम बनाने के लिए कम से कम 2 RSVP करने वाले मेहमान चाहिए।'
            )}
          </p>
        )}
        {canPick && randomPick && (
          <p className="text-xs text-foreground">
            🎲 {tr('Random Guest Spotlight:', 'रैंडम गेस्ट स्पॉटलाइट:')} <strong>{randomPick}</strong>
          </p>
        )}
        {canPick && teams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {teams.map((grp, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs">
                <strong>{tr('Team', 'टीम')} {idx + 1}:</strong> {grp.join(', ')}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Adult-Only Opt-In Mutual Crush & Roses */}
      <Card className="p-5 space-y-3">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500" />
          {tr('Crush & Roses (18+ Opt-In Mutual Match)', 'क्रश और रोज़ेज़ (18+ ऑप्ट-इन म्यूचुअल मैच)')}
        </h3>
        <p className="text-xs text-muted">
          {tr(
            'Private selections are never shown to the host or to unmatched guests. Identities are only revealed on mutual selection.',
            'निजी चुनाव होस्ट या बिना मैच वाले मेहमानों को कभी नहीं दिखते। पहचान तभी खुलती है जब दोनों एक-दूसरे को चुनें।'
          )}
        </p>
        <form onSubmit={handleCrushSubmit} className="space-y-3">
          <div className="flex flex-col gap-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isAdult} onChange={(e) => setIsAdult(e.target.checked)} />
              <span>{tr('I confirm I am 18 years or older.', 'मैं पुष्टि करता/करती हूं कि मेरी उम्र 18 साल या उससे ज़्यादा है।')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
              <span>{tr('I opt in to mutual-only Crush & Roses matching for this event.', 'मैं इस इवेंट के लिए सिर्फ़ म्यूचुअल क्रश और रोज़ेज़ मैचिंग में शामिल होना चाहता/चाहती हूं।')}</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Input
              placeholder={tr('Your name', 'आपका नाम')}
              value={myCrushName}
              onChange={(e) => setMyCrushName(e.target.value)}
            />
            <Input
              placeholder={tr('Guest name', 'मेहमान का नाम')}
              value={targetCrushName}
              onChange={(e) => setTargetCrushName(e.target.value)}
            />
            <select
              value={crushKind}
              onChange={(e) => setCrushKind(e.target.value as any)}
              className="min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              <option value="crush">💘 {tr('Secret Crush', 'सीक्रेट क्रश')}</option>
              <option value="rose">🌹 {tr('Send Rose', 'गुलाब भेजें')}</option>
            </select>
          </div>
          {crushFeedback && (
            <p className="text-xs font-medium text-primary">{crushFeedback}</p>
          )}
          <Button type="submit" variant="secondary" size="sm" className="min-h-[44px]">
            {tr('Submit Private Selection', 'निजी चुनाव जमा करें')}
          </Button>
        </form>
      </Card>
    </div>
  );
}
