'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import type { InvitationPreviewData } from '@/components/events/InvitationPreviewDialog';
import styles from './InviteRingCarousel3D.module.css';

export type InviteCarouselItem = InvitationPreviewData & {
  subtitle?: string;
};

type InviteRingCarousel3DProps = {
  items: InviteCarouselItem[];
  onSelect?: (index: number, item: InviteCarouselItem) => void;
  autoplay?: boolean;
  speed?: number;
  className?: string;
};

const DRAG_THRESHOLD = 6;

export function InviteRingCarousel3D({
  items,
  onSelect,
  autoplay = true,
  speed = 12,
  className = '',
}: InviteRingCarousel3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const angleRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const rafRef = useRef(0);
  const visibleRef = useRef(true);
  const wakeRef = useRef<() => void>(() => {});
  const dragRef = useRef<{
    id: number;
    x: number;
    startAngle: number;
    moved: boolean;
  } | null>(null);
  const reducedRef = useRef(false);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [radius, setRadius] = useState(340);

  const count = items.length;
  const step = 360 / Math.max(count, 1);

  const nearest = useCallback(
    (angle: number) => Math.round(angle / step) * step,
    [step]
  );

  const focusIndex = useCallback(
    (index: number) => {
      const i = ((index % count) + count) % count;
      let target = -i * step;
      target += 360 * Math.round((angleRef.current - target) / 360);
      targetRef.current = target;
      wakeRef.current();
    },
    [count, step]
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => {
      const saveData = Boolean(
        (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
          ?.saveData
      );
      const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
      const lowMem = (typeof mem === 'number' && mem <= 4) || (navigator.hardwareConcurrency || 4) <= 4;
      // Cruise autoplay is expensive on phones — keep interaction-driven motion only.
      reducedRef.current = mq.matches || saveData || lowMem;
    };
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const w = root.clientWidth;
      const card = w < 640 ? 188 : 210;
      const next = Math.max(260, Math.min(420, (card + 28) / (2 * Math.sin(Math.PI / Math.max(count, 3)))));
      setRadius(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [count]);

  useEffect(() => {
    let last = performance.now();

    const frame = (now: number) => {
      rafRef.current = 0;
      if (!visibleRef.current || document.hidden) {
        last = 0;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;

      if (!dragRef.current) {
        if (targetRef.current != null) {
          const remaining = targetRef.current - angleRef.current;
          angleRef.current += remaining * (1 - Math.exp(-dt * 8));
          velRef.current = 0;
          if (Math.abs(remaining) < 0.05) {
            angleRef.current = targetRef.current;
            targetRef.current = null;
          }
        } else {
          const cruise = autoplay && !reducedRef.current ? -speed : 0;
          velRef.current += (cruise - velRef.current) * (1 - Math.exp(-dt / 0.45));
          angleRef.current += velRef.current * dt;
          if (Math.abs(velRef.current) < 0.2 && cruise === 0) {
            targetRef.current = nearest(angleRef.current);
          }
        }
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
      }

      const index = ((Math.round(-angleRef.current / step) % count) + count) % count;
      setActive((prev) => (prev === index ? prev : index));

      const busy =
        dragRef.current != null ||
        targetRef.current != null ||
        Math.abs(velRef.current) > 0.05 ||
        (autoplay && !reducedRef.current);
      if (busy) rafRef.current = requestAnimationFrame(frame);
      else last = 0;
    };

    const wake = () => {
      if (!rafRef.current && visibleRef.current && !document.hidden) {
        last = performance.now();
        rafRef.current = requestAnimationFrame(frame);
      }
    };
    wakeRef.current = wake;

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry?.isIntersecting ?? true;
        if (visibleRef.current) wake();
        else {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
        }
      },
      { rootMargin: '80px', threshold: 0.05 }
    );
    if (rootRef.current) io.observe(rootRef.current);

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      } else wake();
    };
    document.addEventListener('visibilitychange', onVis);
    wake();

    return () => {
      cancelAnimationFrame(rafRef.current);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [autoplay, count, nearest, speed, step]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      startAngle: angleRef.current,
      moved: false,
    };
    targetRef.current = null;
    velRef.current = 0;
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    if (!drag.moved) {
      drag.moved = true;
      setDragging(true);
      try {
        rootRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }
    const perPx = 180 / (Math.PI * radius);
    angleRef.current = drag.startAngle + dx * perPx;
    velRef.current = 0;
    if (ringRef.current) {
      ringRef.current.style.transform = `rotateY(${angleRef.current}deg)`;
    }
  };

  const endDrag = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (drag.moved) {
      targetRef.current = nearest(angleRef.current);
      wakeRef.current();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      focusIndex(active + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focusIndex(active - 1);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect?.(active, items[active]);
    }
  };

  const current = items[active] || items[0];
  const slots = useMemo(() => items.map((_, i) => i), [items]);

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${className}`.trim()}
      style={{ ['--ring-radius' as string]: `${radius}px` }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Dimensional invitation carousel"
      tabIndex={0}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
    >
      <div className={styles.stage}>
        <div ref={ringRef} className={styles.ring}>
          {slots.map((index) => {
            const item = items[index];
            const delta = Math.min(
              (index - active + count) % count,
              (active - index + count) % count
            );
            // Only hydrate nearby 3D cards — far faces stay cheap colored shells.
            const live = delta <= 1;
            return (
              <div
                key={`${item.title}-${index}`}
                className={styles.slot}
                style={{ transform: `rotateY(${index * step}deg)` }}
              >
                <div
                  className={styles.cardWrap}
                  data-active={index === active ? 'true' : 'false'}
                >
                  {live ? (
                    <EventPreview3D
                      {...item}
                      enlargeable
                      onEnlarge={() => {
                        focusIndex(index);
                        onSelect?.(index, item);
                      }}
                    />
                  ) : (
                    <button
                      type="button"
                      className={styles.shell}
                      style={{ background: item.accentColor || 'var(--primary)' }}
                      aria-label={`Show ${item.title}`}
                      onClick={() => {
                        focusIndex(index);
                        onSelect?.(index, item);
                      }}
                    >
                      <span>{item.title}</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {current && (
        <div className={styles.caption} aria-hidden="true">
          <span className={styles.title}>{current.title}</span>
          {current.subtitle ? <span className={styles.subtitle}>{current.subtitle}</span> : null}
          <span className={styles.count}>
            {String(active + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
          </span>
        </div>
      )}

      <div className={styles.live} aria-live="polite" aria-atomic="true">
        {current
          ? `${current.title}, ${active + 1} of ${count}`
          : null}
      </div>
    </div>
  );
}
