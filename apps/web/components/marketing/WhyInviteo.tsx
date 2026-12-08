import React from 'react';
import { MessagesSquare, Gift, ClipboardList, Users } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * "More celebrating. Less coordinating." — a balanced comparison with the
 * scattered group chats, forwarded messages and manual tallies that
 * traditional coordination usually means. No competitor is named or
 * criticized; the comparison is with generic methods.
 */
const BENEFITS = [
  {
    icon: MessagesSquare,
    title: 'One page instead of a busy group chat',
    copy: 'In a group chat, the address, time and dress code get buried under forty messages. An inviteo invitation keeps every detail on a single page — date, venue, directions, what to bring — that guests can reopen whenever they need it.',
  },
  {
    icon: Gift,
    title: 'An invitation that looks like your celebration',
    copy: 'Instead of forwarding a screenshot of a text message, you publish a designed invitation page with a theme, cover art and typography that match the occasion — from an intimate dinner to a full wedding week.',
  },
  {
    icon: ClipboardList,
    title: 'A clear record of who is coming',
    copy: 'No more counting thumbs-ups and "maybe next time" replies by hand. Every guest responds with Going, Maybe or Can\u2019t make it, and your guest list shows the totals — with plus-ones included — whenever you check.',
  },
  {
    icon: Users,
    title: 'Ready for any size of gathering',
    copy: 'The same link and guest list work for a dinner for six or a hall for hundreds. If the venue has limits, set an optional capacity and a maximum for plus-ones so the responses you receive match the room you booked.',
  },
];

export function WhyInviteo() {
  return (
    <section className={`${styles.bleed} ${styles.inkBand}`} aria-labelledby="why-title">
      <div className={styles.bandHead}>
        <h2 id="why-title">
          More celebrating.
          <br />
          Less coordinating.
        </h2>
        <p className={styles.bandLede}>
          Hosting has enough to-dos. The invitation and the attendance should be the easy part.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-10">
        {BENEFITS.map((benefit) => {
          const Icon = benefit.icon;
          return (
            <div key={benefit.title} className="flex items-start gap-4">
              <span className="flex items-center justify-center w-11 h-11 shrink-0 rounded-xl border border-[rgba(245,242,234,0.28)] bg-[#221f1c]">
                <Icon className="w-5 h-5 text-[#d7ff00]" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-bold leading-snug">{benefit.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#878787]">{benefit.copy}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
