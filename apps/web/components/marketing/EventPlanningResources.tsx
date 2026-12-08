import React from 'react';
import { CopyWordingButton } from '@/components/marketing/CopyWordingButton';
import { PlanningChecklist } from '@/components/marketing/PlanningChecklist';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Evergreen, on-page event-planning resources — a substantive content layer,
 * not a blog and not a set of near-identical landing pages.
 */

const WORDING_EXAMPLES = [
  {
    id: 'birthday-wording',
    title: 'Birthday',
    text: 'You are invited to celebrate Meera\u2019s 30th birthday!\n\nSaturday, 12 June 2027 at 7:00 PM\nSkyline Lounge, Worli\n\nJoin us for an evening of cake, music and bad dancing. Please RSVP by 5 June so we can plan the food and the seating.\n\nReply on this invitation — we would love to know if you can make it!',
  },
  {
    id: 'wedding-wording',
    title: 'Wedding',
    text: 'Together with our families,\nAisha and Karan\nrequest the pleasure of your company at their sangeet night.\n\nSaturday, 3 July 2027 at 7:00 PM\nGarden Pavilion, Jaipur\n\nDinner and celebrations to follow. Kindly RSVP by 20 June. Please share any food preferences with your response.',
  },
  {
    id: 'farewell-wording',
    title: 'Farewell',
    text: 'After six wonderful years, Rohan is moving to Singapore — let\u2019s send him off properly.\n\nFriday, 21 May 2027 at 6:30 PM\nThe Fern House, Indiranagar\n\nDrinks and dinner are on the table; we are collecting a contribution for a farewell gift if you would like to join in. RSVP by 16 May.',
  },
  {
    id: 'housewarming-wording',
    title: 'Housewarming',
    text: 'We finally moved in — come see the new place!\n\nSunday, 18 April 2027, drop in between 4:00 and 8:00 PM\nOur home in Bandra West (full address shared after you RSVP)\n\nChai, snacks and a house tour included. Kids welcome. Let us know you are coming so we can keep the plate count right.',
  },
];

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
              <strong className="font-semibold">Handle &ldquo;maybe&rdquo; honestly.</strong> Treat Maybe as
              its own number. Plan a little flex for maybes, or ask them to firm up by the
              deadline.
            </li>
            <li>
              <strong className="font-semibold">Plan from confirmed responses.</strong> Count
              Going plus their plus-ones — not the number of people invited — when ordering food
              and arranging seating.
            </li>
          </ul>
        </div>

        {/* C. Invitation wording examples */}
        <div>
          <h3 className="text-xl font-serif font-bold leading-snug">Invitation wording examples</h3>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            Four original, editable messages. Copy one, then adjust the names, dates and tone to
            fit your celebration.
          </p>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {WORDING_EXAMPLES.map((example) => (
              <div key={example.id} className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="text-sm font-bold">{example.title}</h4>
                  <CopyWordingButton text={example.text} />
                </div>
                <pre className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted font-sans">
                  {example.text}
                </pre>
              </div>
            ))}
          </div>
        </div>

        {/* D. Event preparation checklist */}
        <div>
          <h3 className="text-xl font-serif font-bold leading-snug">Event preparation checklist</h3>
          <p className="mt-2 text-sm text-muted leading-relaxed">
            Work through these before you publish, after you share, and in the final days. Your
            progress stays in this browser only.
          </p>
          <div className="mt-5">
            <PlanningChecklist />
          </div>
        </div>
      </div>
    </section>
  );
}
