'use client';

/**
 * In-house Chroma Halo–inspired atmosphere.
 * Soft ink/smoke blooms behind the cursor (and an idle autoplay path).
 * Inspired by React Bits Pro “Chroma Halo” — implemented locally for Inviteo tokens.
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
  low: 0.35,
  medium: 0.55,
  high: 0.8,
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

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const reduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduced) root.setAttribute('data-reduced', '');

    let raf = 0;
    let alive = true;
    let width = 1;
    let height = 1;
    let scale = QUALITY_SCALE.medium;
    let last = performance.now();
    let pointer = { x: 0, y: 0, px: 0, py: 0, inside: false, active: false };
    let idleAt = performance.now();
    let auto = { x: 0, y: 0, tx: 0, ty: 0, angle: 0 };
    let ink: RGB = { r: 98, g: 64, b: 180 };
    let smokeMode = false;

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
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      scale = QUALITY_SCALE[propsRef.current.quality] || 0.55;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const tw = Math.max(1, Math.floor(width * scale * dpr));
      const th = Math.max(1, Math.floor(height * scale * dpr));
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

    const stamp = (x: number, y: number, vx: number, vy: number) => {
      const p = propsRef.current;
      const speed = Math.hypot(vx, vy);
      const push = Math.min(1.8, 0.35 + speed / 900) * p.force;
      const radius = Math.max(18, p.size * (0.85 + push * 0.35));
      const alpha = Math.min(0.42, (0.08 + push * 0.12) * p.intensity) * p.opacity;
      const sx = x * scale * Math.min(window.devicePixelRatio || 1, 2);
      const sy = y * scale * Math.min(window.devicePixelRatio || 1, 2);
      const sr = radius * scale * Math.min(window.devicePixelRatio || 1, 2);

      const aheadX = sx + (vx / Math.max(speed, 1)) * 10 * p.force * scale;
      const aheadY = sy + (vy / Math.max(speed, 1)) * 10 * p.force * scale;

      const grad = ctx.createRadialGradient(aheadX, aheadY, 0, aheadX, aheadY, sr);
      if (smokeMode) {
        grad.addColorStop(0, `rgba(${ink.r},${ink.g},${ink.b},${alpha})`);
        grad.addColorStop(0.45, `rgba(${ink.r},${ink.g},${ink.b},${alpha * 0.35})`);
        grad.addColorStop(1, `rgba(${ink.r},${ink.g},${ink.b},0)`);
      } else {
        const deepR = Math.max(0, ink.r * 0.35);
        const deepG = Math.max(0, ink.g * 0.35);
        const deepB = Math.max(0, ink.b * 0.45);
        grad.addColorStop(0, `rgba(${deepR},${deepG},${deepB},${alpha * 1.15})`);
        grad.addColorStop(0.4, `rgba(${ink.r},${ink.g},${ink.b},${alpha * 0.55})`);
        grad.addColorStop(1, `rgba(${ink.r},${ink.g},${ink.b},0)`);
      }

      ctx.globalCompositeOperation = smokeMode ? 'lighter' : 'source-over';
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(aheadX, aheadY, sr, 0, Math.PI * 2);
      ctx.fill();
    };

    const fade = (dt: number) => {
      const p = propsRef.current;
      // trail ~ seconds to mostly clear
      const keep = Math.pow(0.08, dt / Math.max(0.15, p.trail));
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = `rgba(0,0,0,${keep})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();

      // soft bleed / blur feel
      if (p.blur > 0 && !reduced) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.22, 0.04 + p.drift * 0.08);
        ctx.globalCompositeOperation = 'source-atop';
        const bleed = Math.max(0.5, p.blur * 0.04);
        ctx.drawImage(canvas, -bleed, 0);
        ctx.drawImage(canvas, bleed, 0);
        ctx.drawImage(canvas, 0, -bleed);
        ctx.drawImage(canvas, 0, bleed);
        ctx.restore();
      }
    };

    const frame = (now: number) => {
      if (!alive) return;
      raf = requestAnimationFrame(frame);
      const p = propsRef.current;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;

      if (p.paused) return;

      fade(dt);

      let paintX = pointer.x;
      let paintY = pointer.y;
      let vx = pointer.x - pointer.px;
      let vy = pointer.y - pointer.py;

      const idleMs = now - idleAt;
      const useAuto =
        p.autoplay &&
        !reduced &&
        (!p.interactive || !pointer.inside || idleMs > p.idleDelay * 1000);

      if (useAuto) {
        auto.angle += dt * 0.7 * p.autoplaySpeed;
        const cx = width * 0.5;
        const cy = height * 0.48;
        const rx = width * 0.28;
        const ry = height * 0.22;
        auto.tx = cx + Math.cos(auto.angle) * rx + Math.sin(auto.angle * 0.7) * 24;
        auto.ty = cy + Math.sin(auto.angle * 1.15) * ry;
        const ease = 1 - Math.exp(-dt * (2.2 * p.autoplaySpeed));
        const nx = auto.x + (auto.tx - auto.x) * ease;
        const ny = auto.y + (auto.ty - auto.y) * ease;
        vx = nx - auto.x;
        vy = ny - auto.y;
        auto.x = nx;
        auto.y = ny;
        paintX = auto.x;
        paintY = auto.y;
        stamp(paintX, paintY, vx * 18, vy * 18);
      } else if (p.interactive && pointer.active && !reduced) {
        stamp(paintX, paintY, vx, vy);
      }

      pointer.px = pointer.x;
      pointer.py = pointer.y;
    };

    const onMove = (e: PointerEvent) => {
      if (!propsRef.current.interactive) return;
      const rect = root.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointer.active = true;
      idleAt = performance.now();
    };

    const onLeave = () => {
      pointer.inside = false;
      pointer.active = false;
      idleAt = performance.now();
    };

    const onVisibility = () => {
      if (!document.hidden) last = performance.now();
    };

    readThemeColor();
    resize();
    const ro = new ResizeObserver(() => {
      resize();
      readThemeColor();
    });
    ro.observe(root);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    window.addEventListener('blur', onLeave);
    document.addEventListener('visibilitychange', onVisibility);

    const themeObserver = new MutationObserver(() => readThemeColor());
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-mode', 'style'],
    });

    last = performance.now();
    raf = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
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
