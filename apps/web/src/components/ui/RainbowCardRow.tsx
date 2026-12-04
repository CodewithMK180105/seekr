'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface RainbowArchSpec {
  rotate: string;
  y: string;
  scale: number;
}

const ARCH_3_COL: RainbowArchSpec[] = [
  { rotate: '-5.5deg', y: '28px', scale: 0.96 },
  { rotate: '0deg', y: '-10px', scale: 1 },
  { rotate: '5.5deg', y: '28px', scale: 0.96 },
];

const ARCH_4_COL: RainbowArchSpec[] = [
  { rotate: '-6.5deg', y: '34px', scale: 0.95 },
  { rotate: '-2.2deg', y: '4px', scale: 0.985 },
  { rotate: '2.2deg', y: '4px', scale: 0.985 },
  { rotate: '6.5deg', y: '34px', scale: 0.95 },
];

interface RainbowCardRowProps {
  children: React.ReactNode;
  columns?: 3 | 4;
  className?: string;
}

/**
 * Renders a horizontal row of cards arranged in a subtle rainbow arch that
 * smoothly flattens into a straight horizontal line as the user scrolls.
 * Uses native CSS Scroll-Driven Animations (`animation-timeline: view()`)
 * with an IntersectionObserver + scroll progress fallback for older browsers,
 * and respects `prefers-reduced-motion`.
 */
export function RainbowCardRow({
  children,
  columns = 3,
  className,
}: RainbowCardRowProps) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const [fallbackProgress, setFallbackProgress] = useState<number>(0);

  useEffect(() => {
    if (typeof window === 'undefined' || !rowRef.current) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    if (prefersReducedMotion) {
      setFallbackProgress(0);
      return;
    }

    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    if (supportsViewTimeline) {
      return;
    }

    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = rowRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      // 0 = card row has scrolled up into straight-line zone (~62% down viewport)
      // 1 = card row is near/below bottom edge of viewport (rainbow arch state)
      const startY = vh * 0.96;
      const endY = vh * 0.56;
      const raw = (rect.top - endY) / Math.max(1, startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));
      setFallbackProgress(clamped);
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const items = React.Children.toArray(children);
  const specs = columns === 4 ? ARCH_4_COL : ARCH_3_COL;

  const gridColsClass =
    columns === 4
      ? 'rainbow-cols-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : 'rainbow-cols-3 grid-cols-1 md:grid-cols-3';

  return (
    <div
      ref={rowRef}
      className={cn('grid gap-5 py-4', gridColsClass, className)}
    >
      {items.map((child, idx) => {
        const spec = specs[idx % specs.length];
        return (
          <div
            key={idx}
            className="rainbow-arch-slot h-full"
            style={
              {
                '--arch-rotate': spec.rotate,
                '--arch-y': spec.y,
                '--arch-scale': String(spec.scale),
                '--arch-progress': String(fallbackProgress),
              } as React.CSSProperties
            }
          >
            {child}
          </div>
        );
      })}
    </div>
  );
}
