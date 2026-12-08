'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { trackPublicEvent } from '@/lib/analytics';
import styles from '@/components/landing/LandingSections.module.css';

interface FaqItem {
  q: string;
  a: string;
}

/**
 * 20-question FAQ for the homepage. Every answer is audited against actual
 * product behaviour. The full copy is present in the server-rendered HTML —
 * expanding a question only reveals it visually; nothing is fetched on open.
 * Disclosure controls use aria-expanded / aria-controls and native buttons.
 */
const FAQS: FaqItem[] = [
  {
    q: 'What is inviteo?',
    a: 'inviteo is a digital event invitation and RSVP platform. Hosts create invitation pages with themes, fonts and cover art, then share a single link. Guests open the link in any browser, see the event details and respond with Going, Maybe or Can\u2019t make it. Hosts track responses in a guest list and can add event rooms, announcements and reminders.',
  },
  {
    q: 'Is inviteo free to use?',
    a: 'Yes — inviteo is free for hosts and guests, always. There are no paid plans, no trials and no credit cards. Invitations, RSVPs, guest lists, event rooms, reminders and photo albums are all included at no cost.',
  },
  {
    q: 'Do guests need to create an account to RSVP?',
    a: 'Guests don\u2019t create an inviteo account or download an app. To respond, they simply sign in with their Google account — which takes a few seconds — so their RSVP is saved to them and the host sees who is coming. There is no inviteo password to remember.',
  },
  {
    q: 'How do I share my event invitation?',
    a: 'After publishing, your event page has a share action with the unique link, a QR code, and WhatsApp and copy options. You can also share the link yourself in any messaging app or by email. Guests can add the event to Google Calendar or download an .ics file for Apple Calendar and Outlook.',
  },
  {
    q: 'Can I edit my event after publishing?',
    a: 'Yes. Open the event from My Events and choose Manage. Changes go live on the same link, so guests always see the latest details. Editing the page does not notify guests automatically — send an announcement or a reminder when you want people to know something changed.',
  },
  {
    q: 'How do I see who has RSVP\u2019d?',
    a: 'Open your event\u2019s guest list. It shows each guest\u2019s response — Going, Maybe, Can\u2019t make it or pending — along with plus-ones and any answers they gave to your questions. The dashboard also shows response totals and the total headcount, including plus-ones.',
  },
  {
    q: 'Can I send reminders to guests?',
    a: 'Yes. From the event workspace you can schedule a reminder for everyone or only for guests who have not responded yet. Choose a date and time, then send it immediately or let it go out later. You can cancel a pending reminder before it is sent.',
  },
  {
    q: 'How does inviteo protect my event information?',
    a: 'Invitations are unlisted by default: only people with the link can open them, and invitation pages are kept out of search engines. You can add an optional password and hide the exact venue until a guest responds. Guest contact details are visible only to you. See the Privacy Policy for details.',
  },
  {
    q: 'Can guests bring a plus-one?',
    a: 'You decide. When creating the event you can allow plus-ones and set the maximum number of additional guests per response. Guests then indicate how many extra people they are bringing, and your headcount includes them.',
  },
  {
    q: 'What types of events can I create?',
    a: 'Any occasion: birthdays, weddings, dinners, festivals, corporate events, farewells, college reunions and more. You can create in-person events with a venue, online events with a meeting link such as Google Meet, or both. The theme studio has looks for many different celebrations.',
  },
  {
    q: 'Does inviteo work on mobile?',
    a: 'Yes. Invitations are designed for phone screens first and work in any modern mobile or desktop browser. Guests can read the details, respond and get directions in a few taps, and every page is tested across a range of screen sizes, in light and dark mode.',
  },
  {
    q: 'Can I add a custom cover photo?',
    a: 'Yes. In the event builder you can upload your own cover image and crop it to fit the invitation. You can also choose a theme, a heading font, a background effect and an accent colour to complete the look.',
  },
  {
    q: 'How many guests can I invite?',
    a: 'inviteo does not impose a guest-count limit on your event. If your venue has a limit, you can set an optional capacity and a maximum number of plus-ones per response. The headcount in your guest list always includes plus-ones.',
  },
  {
    q: 'Can I cancel or delete an event?',
    a: 'Yes. You can cancel an event — guests then see the cancelled status on the invitation page — or delete it entirely, which removes its guest records and related content. You can also archive past events to keep your dashboard tidy.',
  },
  {
    q: 'Are guests notified about event changes?',
    a: 'Editing your event updates the page guests see, but it does not send a notification on its own. To tell guests something changed, post an announcement in the event room or schedule a reminder; both go out to the audience you choose.',
  },
  {
    q: 'Can I use inviteo for private events?',
    a: 'Yes — privacy is the default. Invitation links are unlisted, so only people with the link can open them. You can add a password, hide the exact address until a guest responds, and keep guest contact details visible only to you.',
  },
  {
    q: 'Is there a limit on event creation?',
    a: 'There is no limit on the number of events or invitations you can create. Drafts are saved as you work, so you can start an invitation now and finish it later from any device.',
  },
  {
    q: 'How does inviteo differ from social media event pages?',
    a: 'Social platforms bury event details in a feed and surround them with noise. inviteo gives your event its own designed page — details, RSVPs, guest list and updates in one place — unlisted by default, without a feed around it, and with no third-party advertising inside the invitation.',
  },
  {
    q: 'Can I collect additional information during RSVP?',
    a: 'Yes. When creating the event you can add questions for guests — for example dietary preferences or song requests — and their answers appear in your guest list. Guests can also add the names of their plus-ones where you allow them.',
  },
  {
    q: 'How do I contact inviteo support?',
    a: 'Visit the Contact page to send a message with your name, email and a description of the issue; the form validates your submission and confirms it was received. You can also browse the Help Centre for quick answers, or write to the support address shown on the Contact page.',
  },
];

export function FrequentlyAskedQuestions() {
  const [open, setOpen] = useState<Record<number, boolean>>({});

  const toggle = (index: number) => {
    const isOpen = !open[index];
    setOpen((prev) => ({ ...prev, [index]: isOpen }));
    if (isOpen) trackPublicEvent('faq_opened');
  };

  return (
    <section
      id="faq"
      className={`${styles.bleed} ${styles.contentBand} scroll-mt-24`}
      aria-labelledby="faq-title"
    >
      <div className={styles.bandHead}>
        <h2 id="faq-title">Questions, answered</h2>
        <p className={styles.bandLede}>
          The things hosts and guests ask most often — answered from how the product actually
          works.
        </p>
      </div>
      <div className="space-y-2 max-w-3xl">
        {FAQS.map((faq, index) => {
          const isOpen = Boolean(open[index]);
          const panelId = `faq-panel-${index}`;
          return (
            <div key={faq.q} className="glass overflow-hidden">
              <h3>
                <button
                  type="button"
                  onClick={() => toggle(index)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="w-full flex items-center justify-between gap-3 text-left px-5 py-4 min-h-[44px] hover:bg-canvas transition-colors"
                >
                  <span className="text-sm font-bold leading-snug">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-muted transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </h3>
              {/* Content stays in the initial HTML; opening only reveals it. */}
              <div
                id={panelId}
                hidden={!isOpen}
                className="px-5 pb-4 text-sm text-muted leading-relaxed"
              >
                {faq.a}
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-6 text-sm text-muted">
        Still have a question?{' '}
        <Link href="/help" className="underline underline-offset-4 hover:opacity-80">
          Browse the Help Centre
        </Link>{' '}
        or{' '}
        <Link href="/contact" className="underline underline-offset-4 hover:opacity-80">
          contact us
        </Link>
        .
      </p>
    </section>
  );
}
