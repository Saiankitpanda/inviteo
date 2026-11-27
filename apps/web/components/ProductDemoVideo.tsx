'use client';

import React, { useEffect, useRef, useState } from 'react';
import styles from './ProductDemoVideo.module.css';

type ProductDemoVideoProps = {
  className?: string;
  caption?: string;
};

const POSTER = '/assets/media/group-chat-demo-poster.jpg';
/** Compressed web hero (~720p, no audio) — far smaller than the full master. */
const SRC_LIGHT = '/assets/media/group-chat-demo-720.mp4';
const SRC_FULL = '/assets/media/group-chat-demo.mp4';

function preferLightSource() {
  if (typeof window === 'undefined') return true;
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
  );
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const narrow = window.matchMedia('(max-width: 640px)').matches;
  const cores = navigator.hardwareConcurrency || 4;
  return saveData || narrow || (typeof mem === 'number' && mem <= 4) || cores <= 4;
}

/**
 * Product demo: host↔guest chat exchange video.
 * Instant poster paint; loads/plays only when visible. Light source on low-RAM devices.
 */
export function ProductDemoVideo({
  className,
  caption = 'Share the invite in chat — guests RSVP from the link.',
}: ProductDemoVideoProps) {
  const wrapRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeSrc, setActiveSrc] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;

    let loaded = false;
    const load = () => {
      if (loaded) return;
      loaded = true;
      setActiveSrc(preferLightSource() ? SRC_LIGHT : SRC_FULL);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) {
          videoRef.current?.pause();
          return;
        }
        load();
        const v = videoRef.current;
        if (v && v.dataset.ready === '1' && !reduced) {
          void v.play().catch(() => {});
        }
      },
      { rootMargin: '120px', threshold: 0.15 }
    );
    io.observe(node);

    // Absolute fallback so hero never stays blank forever.
    const t = window.setTimeout(load, 1800);

    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [reduced]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !activeSrc) return;
    const onReady = () => {
      v.dataset.ready = '1';
      if (!reduced && !document.hidden) void v.play().catch(() => {});
    };
    v.addEventListener('loadeddata', onReady);
    if (v.readyState >= 2) onReady();
    return () => v.removeEventListener('loadeddata', onReady);
  }, [activeSrc, reduced]);

  return (
    <figure ref={wrapRef} className={[styles.wrap, className].filter(Boolean).join(' ')}>
      <div className={styles.frame}>
        <video
          ref={videoRef}
          className={styles.video}
          poster={POSTER}
          src={activeSrc ?? undefined}
          muted
          loop
          playsInline
          preload="none"
          controls={false}
          aria-label="Animated group chat showing an inviteo invitation being shared"
        />
      </div>
      {caption ? <figcaption className={styles.caption}>{caption}</figcaption> : null}
    </figure>
  );
}
