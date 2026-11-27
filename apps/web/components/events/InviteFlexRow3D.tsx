'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { EventPreview3D } from '@/components/events/EventPreview3D';
import type { InviteCarouselItem } from '@/components/events/InviteRingCarousel3D';
import styles from './InviteFlexRow3D.module.css';

type InviteFlexRow3DProps = {
  items: InviteCarouselItem[];
  onSelect?: (index: number, item: InviteCarouselItem) => void;
  className?: string;
};

const DRAG_THRESHOLD = 6;
const GAP = 18;

export function InviteFlexRow3D({
  items,
  onSelect,
  className = '',
}: InviteFlexRow3DProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const velRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const cardWRef = useRef(188);
  const visibleRef = useRef(true);
  const dragRef = useRef<{
    id: number;
    x: number;
    start: number;
    moved: boolean;
  } | null>(null);
  const [active, setActive] = useState(0);
  const [dragging, setDragging] = useState(false);

  const count = items.length;
  const stride = () => cardWRef.current + GAP;

  const clampOffset = useCallback(
    (value: number) => {
      const max = 0;
      const min = -Math.max(0, (count - 1) * stride());
      return Math.min(max, Math.max(min, value));
    },
    [count]
  );

  const nearest = useCallback(
    (value: number) => {
      const s = stride();
      const index = Math.round(-value / s);
      return clampOffset(-index * s);
    },
    [clampOffset]
  );

  const tick = useCallback(
    (now: number) => {
      rafRef.current = 0;
      if (!visibleRef.current || document.hidden) {
        lastRef.current = 0;
        return;
      }

      const last = lastRef.current || now;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      lastRef.current = now;

      if (!dragRef.current) {
        if (targetRef.current != null) {
          const remaining = targetRef.current - offsetRef.current;
          offsetRef.current += remaining * (1 - Math.exp(-dt * 10));
          velRef.current = 0;
          if (Math.abs(remaining) < 0.4) {
            offsetRef.current = targetRef.current;
            targetRef.current = null;
          }
        } else if (Math.abs(velRef.current) > 8) {
          offsetRef.current = clampOffset(offsetRef.current + velRef.current * dt);
          velRef.current *= Math.exp(-dt * 4.2);
          if (Math.abs(velRef.current) < 12) {
            targetRef.current = nearest(offsetRef.current);
            velRef.current = 0;
          }
        }
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }

      const index = Math.max(
        0,
        Math.min(count - 1, Math.round(-offsetRef.current / stride()))
      );
      setActive((prev) => (prev === index ? prev : index));

      const busy =
        dragRef.current != null ||
        targetRef.current != null ||
        Math.abs(velRef.current) > 1;
      if (busy) rafRef.current = requestAnimationFrame(tick);
      else lastRef.current = 0;
    },
    [clampOffset, count, nearest]
  );

  const wake = useCallback(() => {
    if (rafRef.current || !visibleRef.current || document.hidden) return;
    lastRef.current = performance.now();
    rafRef.current = requestAnimationFrame(tick);
  }, [tick]);

  const focusIndex = useCallback(
    (index: number) => {
      const i = Math.max(0, Math.min(count - 1, index));
      targetRef.current = -i * stride();
      wake();
    },
    [count, wake]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      cardWRef.current = root.clientWidth < 640 ? 188 : 210;
      offsetRef.current = clampOffset(offsetRef.current);
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry?.isIntersecting ?? true;
        if (visibleRef.current) wake();
        else {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = 0;
          lastRef.current = 0;
        }
      },
      { rootMargin: '80px', threshold: 0.05 }
    );
    io.observe(root);

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
        lastRef.current = 0;
      } else wake();
    };
    document.addEventListener('visibilitychange', onVis);
    wake();

    return () => {
      cancelAnimationFrame(rafRef.current);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [clampOffset, wake]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragRef.current = {
      id: e.pointerId,
      x: e.clientX,
      start: offsetRef.current,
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
    const next = clampOffset(drag.start + dx);
    velRef.current = (next - offsetRef.current) * 40;
    offsetRef.current = next;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
  };

  const endDrag = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || drag.id !== e.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (drag.moved) {
      targetRef.current = nearest(offsetRef.current + velRef.current * 0.08);
      wake();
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

  const onWheel = (e: React.WheelEvent) => {
    const dx =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    if (!dx) return;
    e.preventDefault();
    offsetRef.current = clampOffset(offsetRef.current - dx);
    targetRef.current = nearest(offsetRef.current);
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
    }
    wake();
  };

  const current = items[active] || items[0];

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${className}`.trim()}
      role="region"
      aria-roledescription="carousel"
      aria-label="Template invitation carousel"
      tabIndex={0}
      data-dragging={dragging ? '' : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      onWheel={onWheel}
    >
      <div ref={trackRef} className={styles.track}>
        {items.map((item, index) => {
          const delta = index - active;
          const far = Math.abs(delta) > 2;
          const live = Math.abs(delta) <= 1;
          return (
            <div
              key={`${item.title}-${index}`}
              className={styles.item}
              data-active={index === active ? 'true' : 'false'}
              style={{
                transform: far
                  ? undefined
                  : `rotateY(${Math.max(-14, Math.min(14, delta * -7))}deg)${
                      index === active ? ' translateZ(28px) scale(1.04)' : ''
                    }`,
                contentVisibility: far ? 'auto' : undefined,
              }}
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
          );
        })}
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
        {current ? `${current.title}, ${active + 1} of ${count}` : null}
      </div>
    </div>
  );
}
