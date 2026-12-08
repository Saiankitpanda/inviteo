import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { ArrowRight } from 'lucide-react';
import styles from '@/components/landing/LandingSections.module.css';

/**
 * Final conversion section — the last element of the homepage before the
 * footer (and the single policy-gated ad placement after it).
 */
export function FinalCTA() {
  return (
    <section className={`${styles.bleed} ${styles.inkBand} ${styles.finalCta}`} aria-labelledby="final-cta-title">
      <h2 id="final-cta-title">Ready to make your next event unforgettable?</h2>
      <p>
        Bring your guests together with an invitation that feels like your celebration. Create
        your event, share the details and keep track of responses in one place.
      </p>
      <div className={styles.actions}>
        <Link href="/app/events/new">
          <Button variant="primary" size="lg" className="min-h-[44px]">
            Create Your Event — It&apos;s Free
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
