'use client';

import React from 'react';
import { Gauge, CheckCircle2, ShieldCheck, Database, Activity } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { RainbowCardRow } from '@/components/ui/RainbowCardRow';

interface StatsSectionProps {
  onOpenAnalytics: () => void;
}

const REALISTIC_STATS = [
  {
    value: '18 ms',
    label: 'P50 Local Search Latency',
    detail: 'Measured median retrieval across tsvector + pgvector HNSW indexes (< 5 ms on Redis cache hit).',
    icon: Gauge,
    accent: 'text-blue-600 dark:text-blue-400',
    glow: 'from-blue-500/20 to-cyan-500/10',
  },
  {
    value: '96.0%',
    label: 'IR Benchmark Pass Rate',
    detail: 'Evaluated on our 50-query suite: 100% in-corpus factual recall & 90% live web discovery.',
    icon: CheckCircle2,
    accent: 'text-emerald-600 dark:text-emerald-400',
    glow: 'from-emerald-500/20 to-teal-500/10',
  },
  {
    value: '100%',
    label: 'SSRF Subnet Protection',
    detail: 'Pre-connection DNS resolution blocks RFC 1918 private ranges, loopbacks, and metadata IPs.',
    icon: ShieldCheck,
    accent: 'text-indigo-600 dark:text-indigo-400',
    glow: 'from-indigo-500/20 to-purple-500/10',
  },
  {
    value: '768-dim',
    label: 'HNSW Vector Precision',
    detail: 'Gemini embeddings indexed in PostgreSQL pgvector with 0.0% document duplication rate.',
    icon: Database,
    accent: 'text-amber-600 dark:text-amber-400',
    glow: 'from-amber-500/20 to-orange-500/10',
  },
];

const BENCHMARK_BREAKDOWN = [
  { metric: 'In-Corpus Factual Retrieval', value: '25 / 25 (100%)' },
  { metric: 'L1 / L2 Cache Hit Speed', value: '< 5 ms' },
  { metric: 'Adversarial / Gibberish Guard', value: '5 / 5 (100%)' },
  { metric: 'Quota Circuit Breaker Fallback', value: '0 ms lexical' },
];

export function StatsSection({ onOpenAnalytics }: StatsSectionProps) {
  return (
    <section
      id="stats"
      className="w-full max-w-6xl mx-auto space-y-8 scroll-mt-24 overflow-x-clip px-2"
      aria-labelledby="stats-heading"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-pill text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <Activity className="w-3.5 h-3.5" />
            <span>Measured Engine Benchmarks</span>
          </div>
          <ScrollReveal
            as="h2"
            variant="sweep"
            className="text-2xl sm:text-4xl font-extrabold tracking-tight"
          >
            Realistic performance backed by telemetry
          </ScrollReveal>
          <ScrollReveal
            as="p"
            variant="text"
            className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed"
          >
            Every query is benchmarked for sub-20ms retrieval, adversarial input resilience, and zero-hallucination citation grounding.
          </ScrollReveal>
        </div>

        <Button
          type="button"
          variant="glass"
          size="sm"
          onClick={onOpenAnalytics}
          className="self-start md:self-auto gap-2 shrink-0"
        >
          <Activity className="w-3.5 h-3.5 text-emerald-500" />
          <span>Inspect Live Search Insights</span>
        </Button>
      </div>

      {/* 4 Stat Cards in Rainbow Arch -> Straight Horizontal Line on Scroll */}
      <RainbowCardRow columns={4}>
        {REALISTIC_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="h-full p-6 glass-card hover:-translate-y-1.5 flex flex-col justify-between space-y-4 overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.glow} border border-white/40 dark:border-white/10`}
                >
                  <Icon className={`w-4 h-4 ${stat.accent}`} />
                </div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                  Verified
                </span>
              </div>

              <div className="space-y-1.5">
                <div className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${stat.accent}`}>
                  {stat.value}
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  {stat.label}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {stat.detail}
                </p>
              </div>
            </Card>
          );
        })}
      </RainbowCardRow>

      {/* Secondary Benchmark Strip */}
      <ScrollReveal variant="card">
        <div className="glass-panel rounded-2xl p-4 sm:p-5 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {BENCHMARK_BREAKDOWN.map((item) => (
            <div
              key={item.metric}
              className="flex flex-col gap-1 px-2 border-l-2 border-blue-500/30 dark:border-blue-400/30"
            >
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {item.metric}
              </span>
              <span className="text-sm font-bold font-mono text-slate-900 dark:text-slate-100">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
