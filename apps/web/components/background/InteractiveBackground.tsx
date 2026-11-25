'use client';

import React, { useState, useEffect } from 'react';

const FLOATING_ORBS = [
  { id: 'orb-1', label: '🎂 Birthdays', top: '10%', left: '8%', color: 'rgba(109, 40, 217, 0.22)', depth: 18 },
  { id: 'orb-2', label: '🥂 Dinners', top: '18%', right: '8%', color: 'rgba(236, 72, 153, 0.20)', depth: 26 },
  { id: 'orb-3', label: '🪔 Festivals', bottom: '18%', left: '10%', color: 'rgba(245, 158, 11, 0.20)', depth: 14 },
  { id: 'orb-4', label: '🎧 House Parties', bottom: '14%', right: '10%', color: 'rgba(14, 165, 233, 0.20)', depth: 22 },
];

export function InteractiveBackground() {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const handleMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [reducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10"
    >
      {FLOATING_ORBS.map((orb) => (
        <div
          key={orb.id}
          className="hidden md:flex items-center gap-1.5 px-4 py-2 rounded-full border border-border/50 backdrop-blur-md text-xs font-semibold text-foreground/75 shadow-lg transition-transform duration-300 ease-out"
          style={{
            position: 'absolute',
            top: orb.top,
            left: orb.left,
            right: orb.right,
            bottom: orb.bottom,
            backgroundColor: orb.color,
            transform: reducedMotion
              ? 'none'
              : `translate3d(${offset.x * orb.depth}px, ${offset.y * orb.depth}px, 0)`,
          }}
        >
          {orb.label}
        </div>
      ))}
    </div>
  );
}
