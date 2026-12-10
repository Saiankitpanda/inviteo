import React from 'react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Evergreen, on-page event-planning resources — two practical references for
 * hosts. (Owner decision 2026-12-10: the invitation-wording examples and the
 * interactive checklist were removed.)
 */
export function EventPlanningResources() {
  return (
    <section className={`${styles.bleed} ${styles.contentBand}`} aria-labelledby="resources-title">
      <div className={styles.bandHead}>
        <h2 id="resources-title">Event planning, the practical way</h2>
        <p className={styles.bandLede}>
          Short, useful references for the moments before and after you send the invitation.
        </p>
      </div>

      <div className="space-y-12">
        {/* A. What should a digital invitation include? */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6">
          <div>
            <h3 className="text-xl font-serif font-bold leading-snug">
              What should a digital invitation include?
            </h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              A complete invitation removes the need for follow-up messages. Aim for these
              essentials, in this order of importance:
            </p>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm leading-relaxed">
            <li>
              <strong className="font-semibold">Date and time, with timezone.</strong> State the
              timezone when guests travel; inviteo stores the event time in your zone.
            </li>
            <li>
              <strong className="font-semibold">Venue and directions.</strong> Name, address and a
              landmark or parking note. You can hide the exact address until guests respond.
            </li>
            <li>
              <strong className="font-semibold">Host information.</strong> Who is hosting and how
              guests reach them with questions.
            </li>
            <li>
              <strong className="font-semibold">Dress code.</strong> One line — formal, festive,
              come-as-you-are — saves everyone an awkward guess.
            </li>
            <li>
              <strong className="font-semibold">Arrival instructions.</strong> Gate codes, check-in
              steps or when the doors close.
            </li>
            <li>
              <strong className="font-semibold">Accessibility information.</strong> Stairs,
              lifts, quiet spaces or anything guests with different needs should know.
            </li>
            <li>
              <strong className="font-semibold">RSVP deadline.</strong> A clear date by which you
              need an answer, so responses arrive in time for planning.
            </li>
          </ul>
        </div>

        {/* B. How to manage event attendance */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] gap-6">
          <div>
            <h3 className="text-xl font-serif font-bold leading-snug">How to manage event attendance</h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">
              Attendance only works when responses are collected, chased and read the right way.
            </p>
          </div>
          <ul className="space-y-3 text-sm leading-relaxed">
            <li>
              <strong className="font-semibold">Set an RSVP deadline.</strong> Choose a date a few
              days before you must confirm vendors or buy supplies, and put it on the invitation.
            </li>
            <li>
              <strong className="font-semibold">Follow up with guests.</strong> Use a scheduled
              reminder targeted at people who have not responded yet — it is more effective than
              messaging everyone.
            </li>
            <li>
              <strong className="font-semibold">Handle &ldquo;maybe&rdquo; honestly.</strong> Treat
              Maybe as its own number. Plan a little flex for maybes, or ask them to firm up by
              the deadline.
            </li>
            <li>
              <strong className="font-semibold">Plan from confirmed responses.</strong> Count
              Going plus their plus-ones — not the number of people invited — when ordering food
              and arranging seating.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
