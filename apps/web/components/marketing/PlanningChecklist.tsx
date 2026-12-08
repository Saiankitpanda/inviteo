'use client';

import React, { useEffect, useState } from 'react';

/**
 * Interactive event-preparation checklist.
 * Purely client-side: tick state lives in this browser's localStorage
 * (`inviteo_planning_checklist`), never on a server.
 */

const STORAGE_KEY = 'inviteo_planning_checklist';

interface ChecklistGroup {
  id: string;
  title: string;
  items: string[];
}

const GROUPS: ChecklistGroup[] = [
  {
    id: 'before-publishing',
    title: 'Before publishing',
    items: [
      'Confirm the date, start time and timezone with the venue or host.',
      'Write the venue name, address and a directions note for guests.',
      'Decide plus-one rules and any capacity limit for the venue.',
      'Set an RSVP deadline so responses arrive before you plan quantities.',
      'Preview the invitation on a phone — it is how most guests will see it.',
    ],
  },
  {
    id: 'after-sharing',
    title: 'After sharing',
    items: [
      'Send the link through the channels your guests actually check.',
      'Add the event to your own calendar and share the .ics link.',
      'Keep an eye on responses; follow up with people who have not opened the link.',
      'Post an announcement in the event room for anything guests should know.',
    ],
  },
  {
    id: 'before-the-event',
    title: 'Before the event',
    items: [
      'Reconfirm quantities — food, drinks, seating — against Going and plus-ones.',
      'Reach out to guests who answered Maybe with a gentle nudge.',
      'Check the venue address reveals correctly for guests who have RSVP\u2019d.',
      'Schedule a reminder for the day before, if you have not already.',
    ],
  },
  {
    id: 'last-minute-changes',
    title: 'Handling last-minute changes',
    items: [
      'Edit the event page — the same link shows the corrected details.',
      'Send an announcement or reminder so guests know something changed.',
      'For a venue change, update directions and any hidden-address settings.',
      'If the event is cancelled, cancel it in inviteo so guests see the status.',
    ],
  },
];

export function PlanningChecklist() {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setChecked(JSON.parse(raw));
    } catch {
      // Ignore — checklist simply starts fresh.
    }
  }, []);

  const toggle = (key: string) => {
    setChecked((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Quota/unavailable — keep the in-memory state.
      }
      return next;
    });
  };

  const doneCount = Object.values(checked).filter(Boolean).length;
  const totalCount = GROUPS.reduce((sum, group) => sum + group.items.length, 0);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {GROUPS.map((group) => (
          <fieldset key={group.id}>
            <legend className="text-sm font-bold">{group.title}</legend>
            <ul className="mt-3 space-y-1">
              {group.items.map((item) => {
                const key = `${group.id}:${item}`;
                return (
                  <li key={key}>
                    <label className="flex items-start gap-3 min-h-[44px] py-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(checked[key])}
                        onChange={() => toggle(key)}
                        className="mt-0.5 w-5 h-5 shrink-0 accent-[#151515] cursor-pointer"
                      />
                      <span className="text-sm text-muted leading-relaxed">{item}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted" aria-live="polite">
        {doneCount} of {totalCount} checked. Your progress is saved only in this browser.
      </p>
    </div>
  );
}
