'use client';

import React from 'react';
import { isValidMeetUrl } from '@/lib/googleMeet';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function MeetLinkField({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
  title: string;
  startAt: string;
}) {
  const { tr } = useAppTheme();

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
