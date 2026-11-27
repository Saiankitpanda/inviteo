import Link from 'next/link';
import { HomeDemoAnimation } from '@/components/HomeDemoAnimation';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { ArrowRight, Calendar, CheckCircle2, Heart, Link2 } from 'lucide-react';
import styles from './page.module.css';

const THEMES = [
  { title: 'Rooftop Supper', description: 'Dinner under the stars', startAt: '2026-12-12T14:00:00Z', accentColor: '#263d30', coverPath: '/assets/covers/festival.svg', href: '/sample?theme=rooftop', label: 'Little get-togethers' },
  { title: 'Midnight House Party', description: 'Good music, better company', startAt: '2026-12-12T14:00:00Z', accentColor: '#542060', coverPath: '/assets/covers/house-party.svg', href: '/sample?theme=disco', label: 'Big nights' },
  { title: 'Meera & Kabir', description: 'An evening to remember', startAt: '2026-12-12T14:00:00Z', accentColor: '#75451e', coverPath: '/assets/covers/wedding.svg', href: '/sample?theme=wedding', label: 'Milestones' },
  { title: 'Goa Beach Bonfire', description: 'Sunset, waves and friends', startAt: '2026-12-12T14:00:00Z', accentColor: '#9a3412', coverPath: '/assets/covers/trip.svg', href: '/sample?theme=beach', label: 'Weekend escapes' },
];

const STEPS = [
  { featureStep: 1, title: 'Make it yours', description: 'Choose a cover, font and effect. Add the details and preview your invitation.', accentColor: '#263d30', href: '/app/events/new', actionLabel: 'Create an invite' },
  { featureStep: 2, title: 'Send one link', description: 'Share your invite in a group chat. Guests can RSVP without downloading an app.', accentColor: '#75451e', href: '/sample#sample-rsvp', actionLabel: 'Try a sample RSVP' },
  { featureStep: 3, title: 'Get together', description: 'Keep track of replies, share updates and help everyone remember the date.', accentColor: '#542060', href: '/app', actionLabel: 'Open workspace' },
];

export default function HomePage() {
  return (
    <div className={styles.home}>
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.intro}>
          <p className={styles.kicker}><Heart size={14} aria-hidden="true" /> Made for moments together</p>
          <h1 id="home-title">Good times start<br className={styles.desktopBreak} /> with an <em>invite.</em></h1>
          <p className={styles.lede}>From dinner with friends to life&apos;s big celebrations. Create something beautiful, share one link, and let everyone RSVP.</p>
          <div className={styles.actions}>
            <Link href="/app/events/new" className={styles.primary}>Create an invitation <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link href="/sample" className={styles.secondary}>Explore a sample</Link>
          </div>
          <ul className={styles.benefits}>
            <li><Link2 size={15} aria-hidden="true" /> One shareable link</li>
            <li><CheckCircle2 size={15} aria-hidden="true" /> No guest app needed</li>
            <li><Calendar size={15} aria-hidden="true" /> Easy RSVPs</li>
          </ul>
        </div>
        <HomeDemoAnimation />
      </section>
      <section className={styles.section} aria-labelledby="themes-heading">
        <div className={styles.sectionHeader}>
          <div><p className={styles.eyebrow}>THE INVITATION EDIT</p><h2 id="themes-heading">Whatever the occasion.</h2><p>Find a look that feels like you. Every card is a little different.</p></div>
          <Link href="/app/templates" className={styles.inlineLink}>Browse all themes <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
        <div className={styles.themes}>
          {THEMES.map(({label, ...theme}) => (
            <article key={theme.title} className={styles.theme}>
              <EventPreview3D {...theme} actionLabel="Preview" editorial />
              <p>{label}</p>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.section} aria-labelledby="steps-heading">
        <div className={styles.sectionHeader}>
          <div><p className={styles.eyebrow}>LESS PLANNING, MORE LIVING</p><h2 id="steps-heading">Three simple steps.</h2><p>From the first idea to the day you finally get together.</p></div>
        </div>
        <div className={styles.steps}>
          {STEPS.map(step => <EventPreview3D key={step.featureStep} {...step} />)}
        </div>
      </section>
      <section className={styles.closing} aria-label="Create your first invitation">
        <Heart size={24} aria-hidden="true" />
        <h2>Make the next plan happen.</h2>
        <p>Start with a blank canvas or a theme you love.</p>
        <Link href="/app/events/new" className={styles.primary}>Create my invitation <ArrowRight size={18} aria-hidden="true" /></Link>
      </section>
    </div>
  );
}
