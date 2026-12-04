'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, BarChart2, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

interface CTASectionProps {
  onOpenAnalytics: () => void;
}

export function CTASection({ onOpenAnalytics }: CTASectionProps) {
  return (
    <section
      id="cta"
      className="w-full max-w-6xl mx-auto px-2"
      aria-labelledby="cta-heading"
    >
      <ScrollReveal variant="card">
        <div className="relative overflow-hidden rounded-3xl glass-card p-8 sm:p-12 text-center space-y-6">
          {/* Ambient Frosted Glow Accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[480px] h-[220px] rounded-full bg-gradient-to-r from-blue-500/25 via-indigo-500/25 to-cyan-400/25 blur-3xl"
          />

          <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-pill text-xs font-semibold text-blue-600 dark:text-blue-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Ready to Search Smarter</span>
          </div>

          <div className="relative z-10 space-y-3 max-w-2xl mx-auto">
            <h2
              id="cta-heading"
              className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              Experience hybrid search &amp; grounded research in seconds
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              Open the dedicated Search Dashboard to run real-time hybrid queries, filter verified
              domains, and generate citation-linked Gemini answers.
            </p>
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2 px-7 shadow-lg shadow-blue-500/25">
                <Search className="w-4 h-4" />
                <span>Open Search Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <Button
              type="button"
              variant="glass"
              size="lg"
              onClick={onOpenAnalytics}
              className="gap-2 px-6"
            >
              <BarChart2 className="w-4 h-4 text-blue-500" />
              <span>View Engine Telemetry</span>
            </Button>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
