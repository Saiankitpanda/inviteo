import React from 'react';
import { Cake, HeartHandshake, Briefcase, GraduationCap, House, Baby, Plane, Sparkles } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Eight original use-case entries. Each is specific to its occasion — the
 * details a host should include and the coordination problem inviteo solves
 * for that kind of event. No generic copy pasted across occasion names.
 */
const USE_CASES = [
  {
    icon: Cake,
    title: 'Birthday Parties',
    copy: 'A birthday brings people of different ages, diets and punctuality habits to one place. The invitation is where you set the tone: venue, arrival time, what to wear, and whether the party is kid-friendly or adults-only.',
    include: 'Venue name and landmark, arrival time, rough guest count, dietary notes, gift guidance if any.',
    helps: 'Guests RSVP with plus-ones and dietary notes, so the cake order and seating match who is actually coming.',
  },
  {
    icon: HeartHandshake,
    title: 'Wedding Celebrations',
    copy: 'Weddings span several events — ceremony, sangeet, reception — each with its own time, dress code and venue. Families need clarity about who is invited to which function and how to reach each location.',
    include: 'Ceremony and reception timings, venue directions, dress code per function, clarity on invited guests.',
    helps: 'One invitation page per celebration, updated as plans settle; hidden-address mode keeps venue details private until guests confirm.',
  },
  {
    icon: Briefcase,
    title: 'Office and Corporate Events',
    copy: 'Offsites, town halls and client events need punctuality and headcounts. Organizers must communicate schedules, arrival instructions and accessibility without drowning colleagues in email chains.',
    include: 'Schedule and agenda, arrival instructions, parking or transit, accessibility details, attendance deadline.',
    helps: 'A single link posted in the team channel; RSVPs feed directly into catering and seating planning.',
  },
  {
    icon: GraduationCap,
    title: 'College Fests and Reunions',
    copy: 'A reunion or fest invites a scattered batch across campuses and cities. People need the date early, campus access details, and a way to see who else is coming before they commit.',
    include: 'Reunion date, campus entry or registration steps, host contacts, group-by-batch or committee details.',
    helps: 'Alumni respond from any device without an app; the guest list becomes the attendance register for badges and catering.',
  },
  {
    icon: House,
    title: 'House Parties and Gatherings',
    copy: 'A house party is personal: you are sharing an address, parking realities and food plans. You want enough food and chairs without broadcasting your home to the internet.',
    include: 'Arrival window, parking notes, food and drinks plan, sharing-the-address precautions.',
    helps: 'Unlisted links keep the gathering off public search, and you can hide the exact address until a guest RSVPs.',
  },
  {
    icon: Baby,
    title: 'Baby Showers and Gender Reveal Celebrations',
    copy: 'These celebrations are often organized by a small circle for an expectant parent, with a schedule, a venue and gentle gift preferences. Guest comfort and timing matter more than scale.',
    include: 'Celebration schedule, venue, gift preferences if shared, guest comfort notes.',
    helps: 'The hosts co-manage one page — updates, guest list and reminders stay in sync without group-chat archaeology.',
  },
  {
    icon: Plane,
    title: 'Farewell Parties',
    copy: 'A farewell gathers the people who matter before someone moves on. Organizers often coordinate a shared contribution, a venue and a time that works for the person being celebrated.',
    include: 'Gathering details, contribution guidance when appropriate, attendance confirmation.',
    helps: 'RSVPs show who can make it, and a room for messages lets everyone leave notes even if they cannot attend.',
  },
  {
    icon: Sparkles,
    title: 'Festival Celebrations',
    copy: 'Festival gatherings carry cultural context: timings tied to traditions, dress guidance and shared food arrangements. Invitations must convey both the logistics and the occasion\u2019s spirit.',
    include: 'Celebration timing and traditions, venue, dress guidance, food arrangements.',
    helps: 'Festival themes and effects set the mood, while the details section keeps rituals, timings and contributions organized.',
  },
];

export function EventUseCases() {
  return (
    <section
      id="use-cases"
      className={`${styles.bleed} ${styles.contentBand} scroll-mt-24`}
      aria-labelledby="use-cases-title"
    >
      <div className={styles.bandHead}>
        <h2 id="use-cases-title">An invitation for every occasion</h2>
        <p className={styles.bandLede}>
          The same invitation page adapts to whatever you are planning — here is what to include
          for eight common celebrations.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
        {USE_CASES.map((useCase) => {
          const Icon = useCase.icon;
          return (
            <article key={useCase.title}>
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-10 h-10 shrink-0 rounded-xl border border-border bg-surface">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="text-base font-bold leading-snug">{useCase.title}</h3>
              </div>
              <p className="mt-3 text-sm text-muted leading-relaxed">{useCase.copy}</p>
              <p className="mt-3 text-sm leading-relaxed">
                <strong className="font-semibold">Include:</strong> {useCase.include}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted">{useCase.helps}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
