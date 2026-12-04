'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'card' | 'text' | 'sweep';
  as?: 'div' | 'h2' | 'h3' | 'p' | 'section';
}

/**
 * Applies CSS Scroll-Driven Animations (`animation-timeline: view()`) with an
 * IntersectionObserver fallback for browsers without view-timeline support,
 * while strictly respecting `prefers-reduced-motion`.
 */
export function ScrollReveal({
  children,
  className,
  variant = 'card',
  as: Tag = 'div',
}: ScrollRevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [fallbackState, setFallbackState] = useState<'none' | 'pending' | 'visible'>('none');

  useEffect(() => {
    if (typeof window === 'undefined' || !ref.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const supportsViewTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

    if (supportsViewTimeline) return;

    // Fallback for browsers without native CSS view() timeline support
    setFallbackState('pending');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setFallbackState('visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  const variantClass =
    variant === 'text'
      ? 'scroll-reveal-text'
      : variant === 'sweep'
        ? 'scroll-text-sweep'
        : 'scroll-reveal';

  const fallbackClass =
    fallbackState === 'pending'
      ? 'scroll-reveal-pending'
      : fallbackState === 'visible'
        ? 'scroll-reveal-visible'
        : '';

  return (
    <Tag
      ref={ref as any}
      className={cn(variantClass, fallbackClass, className)}
    >
      {children}
    </Tag>
  );
}

/**
 * Thin top scroll progress indicator powered by CSS Scroll-Driven Animations.
 */
export function ScrollReadingProgress() {
  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-50 pointer-events-none bg-transparent"
    >
      <div className="scroll-progress-bar h-full w-full bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400" />
    </div>
  );
}
