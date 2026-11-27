'use client';

import React, { useEffect, useRef, useState } from 'react';

type LazyWhenVisibleProps = {
  children: React.ReactNode;
  /** Placeholder height while waiting to mount. */
  minHeight?: number | string;
  rootMargin?: string;
  className?: string;
};

/**
 * Mounts children only after the sentinel enters (or nears) the viewport.
 * Keeps heavy carousels / canvases off the initial main-thread budget.
 */
export function LazyWhenVisible({
  children,
  minHeight = 420,
  rootMargin = '160px 0px',
  className = '',
}: LazyWhenVisibleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [rootMargin, visible]);

  return (
    <div
      ref={ref}
      className={className}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? children : null}
    </div>
  );
}
