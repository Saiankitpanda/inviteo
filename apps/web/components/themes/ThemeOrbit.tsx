'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { InviteThemeConfig } from '@/lib/themes';
import { placeOnOrbit } from '@/lib/orbit';
import { useAppTheme } from '@/lib/context/ThemeContext';
import { themeName } from '@/lib/themesHi';
import { ThemePreviewCard } from './ThemePreviewCard';
import styles from './ThemeOrbit.module.css';

interface ThemeOrbitProps {
  themes: InviteThemeConfig[];
  selectedThemeId?: string;
  onPreview: (theme: InviteThemeConfig) => void;
  onUse: (theme: InviteThemeConfig) => void;
  previewHref?: (theme: InviteThemeConfig) => string;
  themeUseHref?: (theme: InviteThemeConfig) => string;
}

const SPEED = 0.18;

export function ThemeOrbit({
  themes,
  selectedThemeId,
  onPreview,
  onUse,
  previewHref,
  themeUseHref,
}: ThemeOrbitProps) {
  const { locale, tr } = useAppTheme();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLDivElement | null>>([]);
  const angleRef = useRef(0);
  const targetRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const reducedRef = useRef(false);
  const visibleRef = useRef(true);
  const rafRef = useRef(0);
  const lastRef = useRef(0);
  const swipeRef = useRef<number | null>(null);
  const heldRef = useRef<number | null>(null);
  const growRef = useRef<number[]>([]);
  const themesKey = themes.map((theme) => theme.id).join('|');
  const frontRef = useRef(0);
  const [frontIndex, setFrontIndex] = useState(0);

  const easeGrow = (dt: number) => {
    const count = themes.length;
    let moving = false;
    const step = reducedRef.current ? 1 : 1 - Math.exp(-dt * 8);
    for (let index = 0; index < count; index += 1) {
      const current = growRef.current[index] ?? 0;
      const target = heldRef.current === index ? 1 : 0;
      const next = current + (target - current) * step;
      growRef.current[index] = Math.abs(target - next) < 0.01 ? target : next;
      if (growRef.current[index] !== target) moving = true;
    }
    return moving;
  };

  const apply = (angle: number) => {
    const stage = stageRef.current;
    const count = themes.length;
    if (!stage || count === 0) return;
    const radius = Number.parseFloat(getComputedStyle(stage).getPropertyValue('--radius')) || 220;
    const compact = radius < 150;
    let frontIndex = 0;
    let frontDepth = -1;
    const spots = cardsRef.current.map((node, index) => {
      if (!node || index >= count) return null;
      const spot = placeOnOrbit(index, count, angle, radius);
      if (spot.depth > frontDepth) {
        frontDepth = spot.depth;
        frontIndex = index;
      }
      return spot;
    });
    spots.forEach((spot, index) => {
      const node = cardsRef.current[index];
      if (!node || !spot) return;
      const grow = growRef.current[index] ?? 0;
      const hidden = compact && spot.depth < 0.42 && grow < 0.2;
      const scale = spot.scale * (1 + grow * 0.1);
      const depth = (spot.depth - 0.5) * 90;
      node.style.transform = `translate(-50%, -50%) translate3d(${spot.x}px, ${spot.y}px, ${depth}px) rotateY(${spot.tilt}deg) scale(${scale})`;
      node.style.transformStyle = 'preserve-3d';
      node.style.opacity = hidden ? '0' : '1';
      node.style.zIndex = String(Math.round(spot.z + grow * 120) + (index === frontIndex ? 1 : 0));
      node.dataset.front = index === frontIndex ? 'true' : 'false';
      node.style.pointerEvents = hidden ? 'none' : 'auto';
    });
    if (frontRef.current !== frontIndex) {
      frontRef.current = frontIndex;
      setFrontIndex(frontIndex);
    }
  };

  const tick = (time: number) => {
    const last = lastRef.current || time;
    const dt = Math.min(0.05, (time - last) / 1000);
    lastRef.current = time;
    const target = targetRef.current;
    let moving = false;
    if (target !== null) {
      const diff = target - angleRef.current;
      if (Math.abs(diff) < 0.004) {
        angleRef.current = target;
        targetRef.current = null;
      } else {
        angleRef.current += diff * Math.min(1, dt * 4);
        moving = true;
      }
    } else if (!pausedRef.current && !reducedRef.current && visibleRef.current) {
      angleRef.current += SPEED * dt;
      moving = true;
    }
    if (easeGrow(dt)) moving = true;
    apply(angleRef.current);
    rafRef.current = moving ? window.requestAnimationFrame(tick) : 0;
  };

  const start = () => {
    if (rafRef.current) return;
    lastRef.current = 0;
    rafRef.current = window.requestAnimationFrame(tick);
  };

  const step = (dir: number) => {
    const count = themes.length;
    if (count < 2) return;
    const base = targetRef.current ?? angleRef.current;
    targetRef.current = base - dir * ((Math.PI * 2) / count);
    start();
  };

  const bringToFront = (index: number) => {
    const count = themes.length;
    if (count < 2) return;
    const desired = -index * ((Math.PI * 2) / count);
    const current = targetRef.current ?? angleRef.current;
    const turns = Math.round((current - desired) / (Math.PI * 2));
    targetRef.current = desired + turns * Math.PI * 2;
    start();
  };

  useLayoutEffect(() => {
    angleRef.current = 0;
    targetRef.current = null;
    growRef.current = [];
    apply(0);
    const node = stageRef.current;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarse = window.matchMedia('(pointer: coarse)');
    const onReduce = () => {
      reducedRef.current = reduce.matches;
      if (coarse.matches) pausedRef.current = true;
      if (!reduce.matches && !coarse.matches) start();
    };
    onReduce();
    reduce.addEventListener('change', onReduce);
    coarse.addEventListener('change', onReduce);
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) start();
      },
      { threshold: 0.15 },
    );
    if (node) observer.observe(node);
    if (!reducedRef.current && !coarse.matches) start();
    return () => {
      reduce.removeEventListener('change', onReduce);
      coarse.removeEventListener('change', onReduce);
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
    // themesKey resets the ring when the filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themesKey]);

  const activatePreview = (event: React.MouseEvent, theme: InviteThemeConfig, index: number) => {
    const card = cardsRef.current[index];
    if (card?.dataset.front !== 'true') {
      event.preventDefault();
      bringToFront(index);
      return;
    }
    if (!previewHref) {
      event.preventDefault();
      onPreview(theme);
    }
  };

  return (
    <div
      className={styles.orbit}
      role="region"
      aria-label={tr('Theme orbit', 'थीम ऑर्बिट')}
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          step(1);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          step(-1);
        }
      }}
    >
      <div
        ref={stageRef}
        className={styles.stage}
        onPointerLeave={(event) => {
          if (event.pointerType !== 'mouse') return;
          heldRef.current = null;
          pausedRef.current = false;
          apply(angleRef.current);
          if (!reducedRef.current && visibleRef.current) start();
        }}
        onFocusCapture={() => {
          pausedRef.current = true;
        }}
        onBlurCapture={(event) => {
          const next = event.relatedTarget as Node | null;
          if (!stageRef.current?.contains(next)) {
            heldRef.current = null;
            pausedRef.current = false;
            apply(angleRef.current);
            if (!reducedRef.current && visibleRef.current) start();
          }
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== 'mouse') swipeRef.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (swipeRef.current === null) return;
          const dx = event.clientX - swipeRef.current;
          swipeRef.current = null;
          if (dx > 48) step(-1);
          else if (dx < -48) step(1);
        }}
      >
        {themes.map((theme, index) => {
          const previewTo = previewHref?.(theme);
          const displayName = themeName(theme, locale);
          const useTo = themeUseHref?.(theme);
          const face = (
            <>
              <ThemePreviewCard
                theme={theme}
                effect={['starfield', 'orbs', 'gingham', 'stripes', 'confetti', 'hearts', 'balloons'][index % 7]}
              />
            </>
          );
          return (
            <div
              key={theme.id}
              ref={(node) => {
                cardsRef.current[index] = node;
              }}
              data-orbit-card=""
              className={`${styles.card} ${selectedThemeId === theme.id ? styles.selected : ''}`}
              onPointerEnter={(event) => {
                if (event.pointerType !== 'mouse') return;
                heldRef.current = index;
                pausedRef.current = true;
                start();
              }}
              onPointerLeave={(event) => {
                if (event.pointerType !== 'mouse') return;
                if (heldRef.current !== index) return;
                const next = event.relatedTarget;
                const nextCard =
                  next instanceof Element ? next.closest('[data-orbit-card]') : null;
                heldRef.current = null;
                if (!nextCard) pausedRef.current = false;
                start();
              }}
              onFocusCapture={() => {
                heldRef.current = index;
                pausedRef.current = true;
                bringToFront(index);
              }}
            >
              {previewTo ? (
                <Link
                  href={previewTo}
                  className={styles.face}
                  aria-label={tr(`Preview ${theme.name}`, `${displayName} का प्रीव्यू देखें`)}
                  onClick={(event) => activatePreview(event, theme, index)}
                >
                  {face}
                </Link>
              ) : (
                <button
                  type="button"
                  className={styles.face}
                  aria-label={tr(`Preview ${theme.name}`, `${displayName} का प्रीव्यू देखें`)}
                  onClick={(event) => activatePreview(event, theme, index)}
                >
                  {face}
                </button>
              )}
              {useTo ? (
                <Link
                  href={useTo}
                  className={styles.use}
                  aria-label={tr(`Use ${theme.name}`, `${displayName} इस्तेमाल करें`)}
                  onClick={(event) => event.stopPropagation()}
                >
                  {tr('Use →', 'इस्तेमाल करें →')}
                </Link>
              ) : (
                <button
                  type="button"
                  className={styles.use}
                  aria-label={tr(`Use ${theme.name}`, `${displayName} इस्तेमाल करें`)}
                  onClick={(event) => {
                    event.stopPropagation();
                    onUse(theme);
                  }}
                >
                  {selectedThemeId === theme.id ? tr('Selected', 'चुनी हुई') : tr('Use →', 'इस्तेमाल करें →')}
                </button>
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.controls}>
        <button
          type="button"
          className={styles.arrow}
          aria-label={tr('Previous theme', 'पिछली थीम')}
          disabled={themes.length < 2}
          onClick={() => step(-1)}
        >
          ←
        </button>
        <button
          type="button"
          className={styles.arrow}
          aria-label={tr('Next theme', 'अगली थीम')}
          disabled={themes.length < 2}
          onClick={() => step(1)}
        >
          →
        </button>
      </div>
      {themes[frontIndex] &&
        (themeUseHref ? (
          <Link
            href={themeUseHref(themes[frontIndex])}
            className={styles.useBar}
          >
            {tr(`Use ${themeName(themes[frontIndex], locale)}`, `${themeName(themes[frontIndex], locale)} इस्तेमाल करें`)}
          </Link>
        ) : (
          <button type="button" className={styles.useBar} onClick={() => onUse(themes[frontIndex])}>
            {selectedThemeId === themes[frontIndex].id
              ? tr('Selected', 'चुनी हुई')
              : tr(`Use ${themeName(themes[frontIndex], locale)}`, `${themeName(themes[frontIndex], locale)} इस्तेमाल करें`)}
          </button>
        ))}
    </div>
  );
}
