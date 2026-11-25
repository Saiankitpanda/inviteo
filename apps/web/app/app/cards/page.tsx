'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { INVITE_THEMES, FONT_OPTIONS, pickRandomThemeSelection, FontOptionId } from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { Shuffle, Printer } from 'lucide-react';

export default function GreetingCardsPage() {
  const [title, setTitle] = useState('Happy Birthday, Ananya!');
  const [message, setMessage] = useState('Wishing you a year full of warmth, laughter, and unforgettable memories.');
  const [fromName, setFromName] = useState('From all of us');
  const [themeId, setThemeId] = useState('birthday');
  const [fontId, setFontId] = useState<FontOptionId>('serif-luxe');

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Greeting Cards Studio</h1>
          <p className="text-sm text-muted">Craft personalized digital or printable greeting cards using Inviteo themes.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            className="min-h-[44px]"
            onClick={() => {
              const pick = pickRandomThemeSelection();
              setThemeId(pick.themeId);
              setFontId(pick.fontId);
            }}
          >
            <Shuffle className="w-4 h-4 mr-1.5" />
            Shuffle Style
          </Button>
          <Button
            variant="primary"
            className="min-h-[44px]"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4 mr-1.5" />
            Print / Save PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-4">
          <Input label="Card Headline" value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
            />
          </div>
          <Input label="Signed By" value={fromName} onChange={(e) => setFromName(e.target.value)} />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">Theme</label>
            <select
              value={themeId}
              onChange={(e) => setThemeId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              {INVITE_THEMES.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">Font</label>
            <select
              value={fontId}
              onChange={(e) => setFontId(e.target.value as FontOptionId)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>{f.label}</option>
              ))}
            </select>
          </div>
        </Card>

        <div className="lg:col-span-7">
          <InviteCardRenderer
            data={{
              title,
              description: message,
              themeId,
              fontId,
              hostName: fromName,
              locationName: 'Digital Greeting Card',
            }}
          />
        </div>
      </div>
    </div>
  );
}
