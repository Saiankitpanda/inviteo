'use client';

import React, { useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { INVITE_THEMES, FONT_OPTIONS, pickRandomThemeSelection, FontOptionId } from '@/lib/themes';
import { InviteCardRenderer } from '@/components/InviteCardRenderer';
import { Shuffle, Printer } from 'lucide-react';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { fontLabel, themeName } from '@/lib/themesHi';

export default function GreetingCardsPage() {
  const { locale, tr } = useAppTheme();
  const [titleDraft, setTitle] = useState<string | null>(null);
  const [messageDraft, setMessage] = useState<string | null>(null);
  const [fromNameDraft, setFromName] = useState<string | null>(null);
  const title = titleDraft ?? tr('Happy Birthday, Ananya!', 'जन्मदिन मुबारक हो, अनन्या!');
  const message =
    messageDraft ??
    tr(
      'Wishing you a year full of warmth, laughter, and unforgettable memories.',
      'आपका आने वाला साल अपनेपन, हंसी और यादगार पलों से भरा रहे।',
    );
  const fromName = fromNameDraft ?? tr('From all of us', 'हम सबकी तरफ़ से');
  const [themeId, setThemeId] = useState('birthday');
  const [fontId, setFontId] = useState<FontOptionId>('serif-luxe');

  return (
    <div className="max-w-5xl mx-auto py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">{tr('Greeting Cards Studio', 'ग्रीटिंग कार्ड स्टूडियो')}</h1>
          <p className="text-sm text-muted">
            {tr(
              'Craft personalized digital or printable greeting cards using Inviteo themes.',
              'inviteo थीम से अपने हिसाब के डिजिटल या प्रिंट होने वाले ग्रीटिंग कार्ड बनाएं।',
            )}
          </p>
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
            {tr('Shuffle Style', 'स्टाइल बदलें')}
          </Button>
          <Button
            variant="primary"
            className="min-h-[44px]"
            onClick={() => window.print()}
          >
            <Printer className="w-4 h-4 mr-1.5" />
            {tr('Print / Save PDF', 'प्रिंट / PDF सेव करें')}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-6 space-y-4">
          <Input label={tr('Card Headline', 'कार्ड की हेडलाइन')} value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">{tr('Message', 'संदेश')}</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-border bg-surface/50 text-foreground text-sm"
            />
          </div>
          <Input label={tr('Signed By', 'भेजने वाला')} value={fromName} onChange={(e) => setFromName(e.target.value)} />

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">{tr('Theme', 'थीम')}</label>
            <select
              value={themeId}
              onChange={(e) => setThemeId(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              {INVITE_THEMES.map((t) => (
                <option key={t.id} value={t.id}>{themeName(t, locale)}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-muted uppercase tracking-wider">{tr('Font', 'फ़ॉन्ट')}</label>
            <select
              value={fontId}
              onChange={(e) => setFontId(e.target.value as FontOptionId)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-border bg-surface text-foreground text-sm"
            >
              {FONT_OPTIONS.map((f) => (
                <option key={f.id} value={f.id}>{fontLabel(f, locale)}</option>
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
              locationName: tr('Digital Greeting Card', 'डिजिटल ग्रीटिंग कार्ड'),
            }}
          />
        </div>
      </div>
    </div>
  );
}
