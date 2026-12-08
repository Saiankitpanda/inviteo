import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import { getThemeById } from '@/lib/themes';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Product introduction — the bridge between the existing showcase and the
 * publisher content below it. Uses the existing EventPreview3D treatment;
 * no second 3D engine, no new assets.
 */
export function ProductIntroduction() {
  const theme = getThemeById('garden-brunch');

  return (
    <section className={styles.intro} aria-labelledby="product-intro-title">
      <div>
        <h2 id="product-intro-title">The Smartest Way to Invite People to Your Events</h2>
        <p className={styles.lede}>
          Create beautiful digital invitations that capture the feeling of your celebration and
          give every guest a simple way to respond. Inviteo brings event details, RSVP tracking
          and invitation sharing together in one place, so you can spend less time coordinating
          and more time celebrating.
        </p>
        <div className={styles.actions}>
          <Link href="/app/events/new">
            <Button variant="primary" size="lg" className="min-h-[44px]">
              Create Your Event Free
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link href="/#how-it-works" className={styles.quietLink}>
            See How It Works
          </Link>
        </div>
      </div>
      <div className={styles.introCard} aria-hidden="true">
        <EventPreview3D
          title="Garden Brunch"
          description="Sun 21 Mar 2027 · 11:00 AM · Lotus Lawn"
          startAt="2027-03-21T11:00:00Z"
          accentColor={theme.colors.primary}
          badgeColor={theme.colors.badgeBg}
          textColor={theme.colors.onPrimary}
          effect={theme.defaultEffect}
          emojis={['🌸', '🥂', '🍓', '🌿']}
          href="/sample?theme=garden-brunch"
          actionLabel="Preview"
          timeZone="UTC"
        />
      </div>
    </section>
  );
}
