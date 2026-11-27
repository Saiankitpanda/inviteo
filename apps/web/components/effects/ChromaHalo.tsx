'use client';

/**
 * In-house Chroma Halo–inspired atmosphere (performance-tuned).
 * Soft ink/smoke blooms behind the cursor with idle autoplay.
 */

import React, { useEffect, useRef } from 'react';
import styles from './ChromaHalo.module.css';

export type ChromaHaloMode = 'auto' | 'ink' | 'smoke';
export type ChromaHaloQuality = 'low' | 'medium' | 'high';

export type ChromaHaloProps = {
  color?: string;
  mode?: ChromaHaloMode;
  backgroundColor?: string;
  size?: number;
  force?: number;
  intensity?: number;
  trail?: number;
  drift?: number;
  blur?: number;
  opacity?: number;
  quality?: ChromaHaloQuality;
  autoplay?: boolean;
  autoplaySpeed?: number;
  idleDelay?: number;
  interactive?: boolean;
  paused?: boolean;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
};

type RGB = { r: number; g: number; b: number };

function parseCssColor(input: string, fallback: RGB): RGB {
  const value = input.trim();
  if (!value) return fallback;
  if (value.startsWith('#')) {
    const hex = value.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split('')
            .map((c) => c + c)
            .join('')
        : hex.slice(0, 6);
    if (full.length !== 6) return fallback;
    return {
      r: parseInt(full.slice(0, 2), 16),
      g: parseInt(full.slice(2, 4), 16),
      b: parseInt(full.slice(4, 6), 16),
    };
  }
  const rgb = value.match(/rgba?\(([^)]+)\)/i);
  if (rgb) {
    const parts = rgb[1].split(',').map((p) => Number(p.trim()));
    if (parts.length >= 3 && parts.every((n) => Number.isFinite(n))) {
      return { r: parts[0], g: parts[1], b: parts[2] };
    }
  }
  return fallback;
}

function luminance(c: RGB) {
  return (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
}

const QUALITY_SCALE: Record<ChromaHaloQuality, number> = {
  low: 0.18,
  medium: 0.34,
  high: 0.52,
};

/** Target frame interval (ms). Low quality caps near 24fps. */
const QUALITY_FRAME_MS: Record<ChromaHaloQuality, number> = {
  low: 42,
  medium: 28,
  high: 16,
};

export function ChromaHalo({
  color,
  mode = 'auto',
  backgroundColor = 'transparent',
  size = 56,
  force = 1,
  intensity = 1,
  trail = 0.6,
  drift = 0.6,
  blur = 8,
  opacity = 1,
  quality = 'medium',
  autoplay = true,
  autoplaySpeed = 1,
  idleDelay = 1.5,
  interactive = true,
  paused = false,
  className = '',
  style,
  children,
}: ChromaHaloProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef({
    color,
    mode,
    size,
    force,
    intensity,
    trail,
    drift,
    blur,
    opacity,
    quality,
    autoplay,
    autoplaySpeed,
    idleDelay,
    interactive,
    paused,
  });
  propsRef.current = {
    color,
    mode,
    size,
    force,
    intensity,
    trail,
    drift,
    blur,
    opacity,
    quality,
    autoplay,
    autoplaySpeed,
    idleDelay,
    interactive,
    paused,
  };

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    const reduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) {
      root.setAttribute('data-reduced', '');
      // No continuous animation for reduced-motion users.
      return;
    }

    let raf = 0;
    let alive = true;
    let running = false;
    let pageVisible = !document.hidden;
    let inView = true;
    let width = 1;
    let height = 1;
    let scale = QUALITY_SCALE.medium;
    let pixelRatio = 1;
    let last = performance.now();
    const pointer = { x: 0, y: 0, px: 0, py: 0, inside: false, moved: false };
    let idleAt = performance.now();
    const auto = { x: 0, y: 0, tx: 0, ty: 0, angle: 0 };
    let ink: RGB = { r: 98, g: 64, b: 180 };
    let smokeMode = false;
    let activity = 0;
    let bleedTick = 0;
    let moveQueued = false;
    const moveSample = { x: 0, y: 0 };
    let rootRect = { left: 0, top: 0, right: 0, bottom: 0 };

    const readThemeColor = () => {
      const p = propsRef.current;
      const css =
        p.color ||
        getComputedStyle(document.documentElement).getPropertyValue('--primary').trim() ||
        '#6240b4';
      ink = parseCssColor(css, { r: 98, g: 64, b: 180 });
      if (p.mode === 'ink') smokeMode = false;
      else if (p.mode === 'smoke') smokeMode = true;
      else {
        const canvasBg = parseCssColor(
          getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim() ||
            '#18161d',
          { r: 24, g: 22, b: 29 }
        );
        smokeMode = luminance(canvasBg) < 0.45;
      }
    };

    const resize = () => {
      const rect = root.getBoundingClientRect();
      rootRect = {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
      };
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      scale = QUALITY_SCALE[propsRef.current.quality] || QUALITY_SCALE.medium;
      pixelRatio = Math.min(
        window.devicePixelRatio || 1,
        propsRef.current.quality === 'low' ? 1 : 1.15
      );
      const tw = Math.max(1, Math.floor(width * scale * pixelRatio));
      const th = Math.max(1, Math.floor(height * scale * pixelRatio));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      auto.x = width * 0.35;
      auto.y = height * 0.4;
      auto.tx = width * 0.65;
      auto.ty = height * 0.55;
    };

    const toBuffer = (v: number) => v * scale * pixelRatio;

    const stamp = (x: number, y: number, vx: number, vy: number) => {
      const p = propsRef.current;
      const speed = Math.hypot(vx, vy);
      if (speed < 0.35 && activity < 0.02) return;
      const push = Math.min(1.6, 0.3 + speed / 1000) * p.force;
      const radius = Math.max(16, p.size * (0.8 + push * 0.3));
      const alpha = Math.min(0.34, (0.06 + push * 0.1) * p.intensity) * p.opacity;
      const sx = toBuffer(x);
      const sy = toBuffer(y);
      const sr = toBuffer(radius);
      const aheadX = sx + (vx / Math.max(speed, 1)) * 8 * p.force * scale * pixelRatio;
      const aheadY = sy + (vy / Math.max(speed, 1)) * 8 * p.force * scale * pixelRatio;

      const grad = ctx.createRadialGradient(aheadX, aheadY, 0, aheadX, aheadY, sr);
      if (smokeMode) {
        grad.addColorStop(0, `rgba(${ink.r},${ink.g},${ink.b},${alpha})`);
        grad.addColorStop(0.5, `rgba(${ink.r},${ink.g},${ink.b},${alpha * 0.28})`);
        grad.addColorStop(1, `rgba(${ink.r},${ink.g},${ink.b},0)`);
      } else {
        const deepR = Math.max(0, ink.r * 0.35);
        const deepG = Math.max(0, ink.g * 0.35);
        const deepB = Math.max(0, ink.b * 0.45);
        grad.addColorStop(0, `rgba(${deepR},${deepG},${deepB},${alpha * 1.05})`);
        grad.addColorStop(0.45, `rgba(${ink.r},${ink.g},${ink.b},${alpha * 0.45})`);
        grad.addColorStop(1, `rgba(${ink.r},${ink.g},${ink.b},0)`);
      }

      ctx.globalCompositeOperation = smokeMode ? 'lighter' : 'source-over';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(aheadX, aheadY, sr, 0, Math.PI * 2);
      ctx.fill();
      activity = Math.min(1, activity + 0.2);
    };

    const fade = (dt: number) => {
      const p = propsRef.current;
      const keep = Math.pow(0.06, dt / Math.max(0.2, p.trail));
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = `rgba(0,0,0,${keep})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      activity *= keep;

      // Cheap single-axis bleed every other frame instead of 4 drawImage passes
      bleedTick += 1;
      if (p.blur > 0 && bleedTick % 2 === 0 && activity > 0.01) {
        const bleed = Math.max(0.4, p.blur * 0.03);
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = Math.min(0.14, 0.03 + p.drift * 0.05);
        ctx.drawImage(canvas, bleed, 0);
        ctx.globalAlpha = 1;
      }
    };

    const shouldRun = () =>
      alive && pageVisible && inView && !propsRef.current.paused;

    const frame = (now: number) => {
      raf = 0;
      if (!shouldRun()) {
        running = false;
        return;
      }
      running = true;
      const p = propsRef.current;
      const minFrame = QUALITY_FRAME_MS[p.quality] || QUALITY_FRAME_MS.medium;
      if (now - last < minFrame) {
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (moveQueued) {
        pointer.x = moveSample.x;
        pointer.y = moveSample.y;
        moveQueued = false;
      }

      const idleMs = now - idleAt;
      const useAuto =
        p.autoplay && (!p.interactive || !pointer.inside || idleMs > p.idleDelay * 1000);

      let painted = false;
      if (useAuto) {
        auto.angle += dt * 0.55 * p.autoplaySpeed;
        const cx = width * 0.5;
        const cy = height * 0.48;
        const rx = width * 0.26;
        const ry = height * 0.2;
        auto.tx = cx + Math.cos(auto.angle) * rx + Math.sin(auto.angle * 0.7) * 18;
        auto.ty = cy + Math.sin(auto.angle * 1.1) * ry;
        const ease = 1 - Math.exp(-dt * (1.8 * p.autoplaySpeed));
        const nx = auto.x + (auto.tx - auto.x) * ease;
        const ny = auto.y + (auto.ty - auto.y) * ease;
        const vx = nx - auto.x;
        const vy = ny - auto.y;
        auto.x = nx;
        auto.y = ny;
        stamp(auto.x, auto.y, vx * 16, vy * 16);
        painted = true;
      } else if (p.interactive && pointer.moved) {
        const vx = pointer.x - pointer.px;
        const vy = pointer.y - pointer.py;
        if (Math.hypot(vx, vy) > 0.4) {
          stamp(pointer.x, pointer.y, vx, vy);
          painted = true;
        }
        pointer.moved = false;
      }

      pointer.px = pointer.x;
      pointer.py = pointer.y;

      if (painted || activity > 0.008) fade(dt);

      // Stop the loop when fully idle (no autoplay / no residual ink)
      const keepGoing =
        useAuto ||
        pointer.inside ||
        activity > 0.008 ||
        now - idleAt < p.idleDelay * 1000 + 400;
      if (keepGoing) raf = requestAnimationFrame(frame);
      else running = false;
    };

    const wake = () => {
      if (!shouldRun() || running) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      // Re-sample bounds only when the layout may have shifted (scroll/resize).
      if (e.type === 'pointerdown' || !width) resize();
      moveSample.x = e.clientX - rootRect.left;
      moveSample.y = e.clientY - rootRect.top;
      pointer.inside =
        e.clientX >= rootRect.left &&
        e.clientX <= rootRect.right &&
        e.clientY >= rootRect.top &&
        e.clientY <= rootRect.bottom;
      pointer.moved = true;
      moveQueued = true;
      idleAt = performance.now();
      wake();
    };

    const onScroll = () => {
      // Keep pointer mapping accurate without per-move layout thrash.
      rootRect = (() => {
        const r = root.getBoundingClientRect();
        return { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
      })();
    };

    const onLeave = () => {
      pointer.inside = false;
      pointer.moved = false;
      idleAt = performance.now();
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible) wake();
      else {
        cancelAnimationFrame(raf);
        raf = 0;
        running = false;
      }
    };

    readThemeColor();
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      readThemeColor();
    });
    ro.observe(root);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry?.isIntersecting ?? true;
        if (inView) wake();
        else {
          cancelAnimationFrame(raf);
          raf = 0;
          running = false;
        }
      },
      { threshold: 0.01 }
    );
    io.observe(root);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', onVisibility);

    const themeObserver = new MutationObserver(() => readThemeColor());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-mode', 'style'],
    });

    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('blur', onLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <div
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(' ')}
      style={{ backgroundColor, ...style }}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className={styles.canvas} />
      {children}
    </div>
  );
}

export default ChromaHalo;
