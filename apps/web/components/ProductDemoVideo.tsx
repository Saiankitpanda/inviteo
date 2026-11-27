'use client';

import React from 'react';
import styles from './ProductDemoVideo.module.css';

type ProductDemoVideoProps = {
  className?: string;
  caption?: string;
};

/**
 * Product demo: host↔guest chat exchange video.
 * Autoplay muted + loop for landing; respects reduced motion (shows paused first frame).
 */
export function ProductDemoVideo({
  className,
  caption = 'Share the invite in chat — guests RSVP from the link.',
}: ProductDemoVideoProps) {
  return (
    <figure className={[styles.wrap, className].filter(Boolean).join(' ')}>
      <div className={styles.frame}>
        <video
          className={styles.video}
          src="/assets/media/group-chat-demo.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          controls={false}
          aria-label="Animated group chat showing an inviteo invitation being shared"
        />
      </div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
