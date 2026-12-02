'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/context/AuthContext';
import { cacheGoogleAccessToken, getGoogleAccessToken } from '@/lib/googleOAuth';
import { createGoogleMeetLinkWithToken, isValidMeetUrl } from '@/lib/googleMeet';
import { GoogleConnectionNote } from '@/components/GoogleConnectionNote';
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
  const { user } = useAuth();
  const { tr } = useAppTheme();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const ready = Boolean(title.trim() && startAt);

  const generate = async () => {
    if (!ready || busy) return;
    setBusy(true);
    setError('');
    setNote('');
    try {
      const token = await getGoogleAccessToken(user);
      cacheGoogleAccessToken(token);
      const created = await createGoogleMeetLinkWithToken(token, {
        title: title.trim(),
        startAt,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      });
      onChange(created.meetUrl);
      setNote(tr('Meet link ready. It is saved on the invite when you publish.', 'Meet लिंक तैयार है। प्रकाशित करते समय यह निमंत्रण पर सेव हो जाएगा।'));
    } catch (err) {
      setError(err instanceof Error ? err.message : tr('Could not generate a Meet link.', 'Meet लिंक नहीं बन सका।'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2 text-left">
      <p className="text-xs font-semibold uppercase tracking-wider text-[#777777]">{tr('Meeting link', 'मीटिंग लिंक')}</p>
      {isValidMeetUrl(value) ? (
        <a
          href={value}
          target="_blank"
          rel="noreferrer"
          className="block break-all rounded-2xl border border-[#D7FF00] bg-[#221f1c] px-4 py-3 text-sm font-bold text-[#D7FF00]"
        >
          {value}
        </a>
      ) : (
        <p className="rounded-2xl border border-[#3a3a3a] bg-[#221f1c] px-4 py-3 text-sm text-[#f5f2ea]">
          {tr('No meeting link yet.', 'अभी कोई मीटिंग लिंक नहीं है।')}
        </p>
      )}
      <button
        type="button"
        onClick={generate}
        disabled={!ready || busy}
        className="min-h-[48px] w-full rounded-full bg-[#D7FF00] px-4 text-base font-bold text-[#151515] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {busy
          ? tr('Generating the Meet link…', 'Meet लिंक बनाया जा रहा है…')
          : isValidMeetUrl(value)
            ? tr('Generate a new Meet link', 'नया Meet लिंक बनाएं')
            : tr('Generate Meet link', 'Meet लिंक बनाएं')}
      </button>
      {!isValidMeetUrl(value) && (
        <label className="block text-xs font-semibold text-[#f5f2ea]">
          {tr('Or paste a Meet link', 'या कोई Meet लिंक पेस्ट करें')}
          <input
            value={value}
            onChange={(event) => {
              onChange(event.target.value.trim());
              setError('');
              setNote('');
            }}
            placeholder={tr('Paste a meet.google.com link', 'meet.google.com लिंक पेस्ट करें')}
            autoComplete="off"
            spellCheck={false}
            className="mt-1.5 w-full min-h-[48px] rounded-2xl border border-[#3a3a3a] bg-[#221f1c] px-4 text-sm font-semibold text-[#f5f2ea] placeholder:text-[#777777] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D7FF00]"
          />
        </label>
      )}
      {!ready && <p className="text-xs font-semibold text-[#f5f2ea]">{tr('Add the event title and a date first.', 'पहले इवेंट का शीर्षक और तारीख़ जोड़ें।')}</p>}
      <GoogleConnectionNote />
      {note && <p className="text-xs font-semibold text-[#D7FF00]">{note}</p>}
      {error && <p className="text-xs font-semibold text-[#FF3D9A]">{error}</p>}
    </div>
  );
}
