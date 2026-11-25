'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { authFetch } from '@/lib/authFetch';
import { MessageSquare, Shuffle, Heart, Flag, Ban, Trash2 } from 'lucide-react';

interface EventRoomPanelProps {
  eventId: string;
  guestNames?: string[];
  isHost?: boolean;
}

export function EventRoomPanel({ eventId, guestNames = [], isHost = false }: EventRoomPanelProps) {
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
    alert('Message reported to moderation.');
  };

  const runRandomPicker = () => {
    const pool = guestNames.length > 0 ? guestNames : ['Alex', 'Priya', 'Kabir', 'Meera'];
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
            Event Room Chat
          </h3>
          <span className="text-xs text-muted">{visibleMessages.length} messages</span>
        </div>

        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
          {visibleMessages.length === 0 ? (
            <p className="text-xs text-muted py-4 text-center">No room messages yet. Say hello!</p>
          ) : (
            visibleMessages.map((m) => (
              <div key={m.id} className="p-3 rounded-2xl bg-black/5 dark:bg-white/5 border border-border/60 space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-foreground">{m.senderName}</span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleReportMessage(m)}
                      title="Report message"
                      className="text-muted hover:text-amber-500"
                    >
                      <Flag className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setBlockedNames((b) => [...b, m.senderName])}
                      title="Block user"
                      className="text-muted hover:text-red-500"
                    >
                      <Ban className="w-3.5 h-3.5" />
                    </button>
                    {isHost && (
                      <button
                        type="button"
                        onClick={() => handleModerateDelete(m.id)}
                        title="Remove message"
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

        <form onSubmit={handleSendMessage} className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Your name"
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            className="sm:w-36"
          />
          <Input
            placeholder="Write a message to the room..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" variant="primary" className="min-h-[44px] shrink-0">
            Send
          </Button>
        </form>
      </Card>

      {/* Random Guest & Team Picker */}
      <Card className="p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-foreground flex items-center gap-2">
            <Shuffle className="w-4 h-4 text-primary" />
            Random Guest &amp; Team Picker
          </h3>
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted">Team size</label>
            <input
              type="number"
              min={1}
              max={10}
              value={teamSize}
              onChange={(e) => setTeamSize(Number(e.target.value))}
              className="w-16 px-2 py-1 rounded-lg border border-border bg-surface text-xs"
            />
            <Button type="button" variant="secondary" size="sm" onClick={runRandomPicker}>
              Pick &amp; Shuffle
            </Button>
          </div>
        </div>
        {randomPick && (
          <p className="text-xs text-foreground">
            🎲 Random Guest Spotlight: <strong>{randomPick}</strong>
          </p>
        )}
        {teams.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {teams.map((grp, idx) => (
              <div key={idx} className="p-2.5 rounded-xl bg-black/5 dark:bg-white/5 text-xs">
                <strong>Team {idx + 1}:</strong> {grp.join(', ')}
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Adult-Only Opt-In Mutual Crush & Roses */}
      <Card className="p-5 space-y-3">
        <h3 className="text-base font-bold text-foreground flex items-center gap-2">
          <Heart className="w-4 h-4 text-rose-500" />
          Crush &amp; Roses (18+ Opt-In Mutual Match)
        </h3>
        <p className="text-xs text-muted">
          Private selections are never shown to the host or to unmatched guests. Identities are only revealed on mutual selection.
        </p>
        <form onSubmit={handleCrushSubmit} className="space-y-3">
          <div className="flex flex-col gap-2 text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={isAdult} onChange={(e) => setIsAdult(e.target.checked)} />
              <span>I confirm I am 18 years or older.</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
              <span>I opt in to mutual-only Crush &amp; Roses matching for this event.</span>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <Input
              placeholder="Your name"
              value={myCrushName}
              onChange={(e) => setMyCrushName(e.target.value)}
            />
            <Input
              placeholder="Guest name"
              value={targetCrushName}
              onChange={(e) => setTargetCrushName(e.target.value)}
            />
            <select
              value={crushKind}
              onChange={(e) => setCrushKind(e.target.value as any)}
              className="min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              <option value="crush">💘 Secret Crush</option>
              <option value="rose">🌹 Send Rose</option>
            </select>
          </div>
          {crushFeedback && (
            <p className="text-xs font-medium text-primary">{crushFeedback}</p>
          )}
          <Button type="submit" variant="secondary" size="sm" className="min-h-[44px]">
            Submit Private Selection
          </Button>
        </form>
      </Card>
    </div>
  );
}
