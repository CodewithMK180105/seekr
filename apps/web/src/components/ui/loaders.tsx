'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface SpinnerProps {
  label?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  xs: { size: '14px', thickness: '2px' },
  sm: { size: '18px', thickness: '2px' },
  md: { size: '24px', thickness: '2.5px' },
  lg: { size: '36px', thickness: '3px' },
};

/**
 * Accessible loading spinner backed by a native indeterminate <progress> element.
 */
export function Spinner({
  label = 'Loading',
  size = 'md',
  className,
}: SpinnerProps) {
  const dims = SIZE_MAP[size];

  return (
    <progress
      aria-label={label}
      className={cn('seekr-spinner', className)}
      style={
        {
          '--spinner-size': dims.size,
          '--spinner-thickness': dims.thickness,
        } as React.CSSProperties
      }
    />
  );
}

interface ProgressBarProps {
  label?: string;
  value?: number;
  max?: number;
  className?: string;
}

/**
 * Accessible horizontal progress bar (indeterminate when value is omitted).
 */
export function ProgressBar({
  label = 'Loading progress',
  value,
  max = 100,
  className,
}: ProgressBarProps) {
  return (
    <progress
      aria-label={label}
      value={value}
      max={value !== undefined ? max : undefined}
      className={cn('seekr-progress', className)}
    />
  );
}

interface SearchPipelineLoaderProps {
  query?: string;
  phaseMessage?: string | null;
}

/**
 * Structured multi-stage loader displayed while Seekr executes hybrid retrieval,
 * web discovery, and ranking.
 */
export function SearchPipelineLoader({
  query,
  phaseMessage,
}: SearchPipelineLoaderProps) {
  return (
    <div
      className="w-full max-w-7xl mx-auto space-y-5 pt-6 animate-in fade-in duration-200"
      role="status"
      aria-live="polite"
    >
      {/* Active Pipeline Status Card */}
      <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-blue-500/25 dark:border-blue-400/20 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-3">
            <Spinner size="md" label="Searching knowledge library" />
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {phaseMessage || (query ? `Searching for "${query}"...` : 'Searching knowledge library...')}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Running hybrid lexical + vector retrieval and reciprocal rank fusion
              </div>
            </div>
          </div>

          <span className="self-start sm:self-center text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            Retrieving
          </span>
        </div>

        <ProgressBar label="Search execution progress" />
      </div>

      {/* Skeleton Layout Mirroring Results Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" aria-hidden="true">
        <div className="lg:col-span-3 space-y-4">
          <div className="p-4 rounded-2xl glass-panel border border-slate-200/80 dark:border-white/10 space-y-4">
            <div className="h-4 w-24 rounded bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
            <div className="space-y-2.5">
              <div className="h-7 w-full rounded-lg bg-slate-200/60 dark:bg-slate-800/50 animate-pulse" />
              <div className="h-7 w-full rounded-lg bg-slate-200/50 dark:bg-slate-800/40 animate-pulse" />
              <div className="h-7 w-4/5 rounded-lg bg-slate-200/40 dark:bg-slate-800/30 animate-pulse" />
            </div>
          </div>
        </div>

        <div className="lg:col-span-9 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="p-6 rounded-2xl glass-panel border border-slate-200/80 dark:border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="h-5 w-2/3 rounded-lg bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
                <div className="h-4 w-24 rounded-md bg-slate-200/50 dark:bg-slate-800/50 animate-pulse" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-3.5 w-full rounded bg-slate-200/50 dark:bg-slate-800/50 animate-pulse" />
                <div className="h-3.5 w-11/12 rounded bg-slate-200/50 dark:bg-slate-800/40 animate-pulse" />
                <div className="h-3.5 w-4/6 rounded bg-slate-200/40 dark:bg-slate-800/30 animate-pulse" />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <div className="h-5 w-16 rounded-md bg-slate-200/60 dark:bg-slate-800/50 animate-pulse" />
                <div className="h-5 w-24 rounded-md bg-slate-200/50 dark:bg-slate-800/40 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Structured skeleton + spinner loader for Search Insights analytics modal.
 */
export function AnalyticsSkeletonLoader() {
  return (
    <div className="space-y-6 pt-2" role="status" aria-live="polite">
      <div className="flex items-center gap-3 p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs text-blue-700 dark:text-blue-300">
        <Spinner size="sm" label="Loading search analytics" />
        <span className="font-medium">Aggregating real-time search telemetry & percentiles...</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-4 rounded-2xl glass-panel border border-slate-200/70 dark:border-white/10 space-y-2.5 animate-pulse"
          >
            <div className="h-3 w-20 rounded bg-slate-200/70 dark:bg-slate-800/60" />
            <div className="h-7 w-16 rounded bg-slate-200/80 dark:bg-slate-800/70" />
            <div className="h-2.5 w-24 rounded bg-slate-200/50 dark:bg-slate-800/40" />
          </div>
        ))}
      </div>

      <div
        className="p-5 rounded-2xl glass-panel border border-slate-200/70 dark:border-white/10 space-y-3 animate-pulse"
        aria-hidden="true"
      >
        <div className="h-3.5 w-36 rounded bg-slate-200/70 dark:bg-slate-800/60" />
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-xl bg-slate-200/50 dark:bg-slate-800/50" />
          ))}
        </div>
      </div>
    </div>
  );
}
