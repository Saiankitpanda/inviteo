'use client';

import React, { useState } from 'react';
import { Video } from 'lucide-react';
import { isValidMeetUrl, createGoogleMeetLinkWithToken } from '@/lib/googleMeet';
import { CALENDAR_EVENTS_SCOPE, requestGoogleScopedAccessToken } from '@/lib/googleOAuth';
import { clientTimeZone } from '@/lib/dates';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function MeetLinkField({
  value,
  onChange,
  title,
  startAt,
}: {
  value: string;
  onChange: (url: string) => void;
  title: string;
  startAt: string;
}) {
  const { tr } = useAppTheme();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');

  /**
   * Auto-generates a Google Meet link. Google asks for Calendar access only
   * when this button is tapped (sign-in stays basic).
   */
  const handleGenerate = async () => {
    setBusy(true);
    setNote('');
    try {
      const token = await requestGoogleScopedAccessToken(CALENDAR_EVENTS_SCOPE);
      const created = await createGoogleMeetLinkWithToken(token, {
        title: (title || '').trim() || 'inviteo Event',
        startAt: startAt || undefined,
        timeZone: clientTimeZone(),
      });
      onChange(created.meetUrl);
      setNote(tr('Meet link added automatically.', 'Meet लिंक अपने आप जुड़ गया।'));
    } catch (err: unknown) {
      setNote(
        err instanceof Error
          ? err.message
          : tr('Could not create a Meet link.', 'Meet लिंक नहीं बन सका।'),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2 text-left">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#777777]">
        {tr('Meeting link', 'मीटिंग लिंक')}
        <input
          value={value}
          onChange={(event) => onChange(event.target.value.trim())}
          placeholder={tr('Paste a meet.google.com link', 'meet.google.com लिंक पेस्ट करें')}
          autoComplete="off"
          spellCheck={false}
          className="mt-1.5 w-full min-h-11 rounded-2xl border border-[#3a3a3a] bg-[#221f1c] px-4 text-sm font-semibold text-[#f5f2ea] placeholder:text-[#777777] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D7FF00]"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={busy}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl border border-[#3a3a3a] text-xs font-semibold text-[#f5f2ea] hover:border-[#D7FF00] transition-colors disabled:opacity-50"
        >
          <Video className="w-3.5 h-3.5" aria-hidden="true" />
          {busy
            ? tr('Generating…', 'बन रहा है…')
            : tr('Generate Google Meet link', 'Google Meet लिंक बनाएं')}
        </button>
        {note && <span className="text-xs text-[#777777]">{note}</span>}
      </div>
      {isValidMeetUrl(value) && (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="block break-all text-sm font-bold text-[#D7FF00]"
        >
          {value}
        </a>
      )}
    </div>
  );
}
