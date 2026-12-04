'use client';

import React from 'react';
import {
  Layers,
  Globe,
  Sparkles,
  ShieldCheck,
  Zap,
  Cpu,
  BarChart3,
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { RainbowCardRow } from '@/components/ui/RainbowCardRow';
import { cn } from '@/lib/utils';

const FEATURE_CARDS = [
  {
    title: 'Hybrid RRF Retrieval',
    badge: 'k=60 Fusion',
    description:
      'Combines PostgreSQL tsvector cover-density ranking with 768-dimensional pgvector HNSW cosine similarity to balance exact terms and natural language.',
    icon: Layers,
    accent: 'text-blue-600 dark:text-blue-400 bg-blue-500/15 border-blue-500/25',
  },
  {
    title: 'Autonomous Web Discovery',
    badge: 'Self-Growing Corpus',
    description:
      'Evaluates candidate density and domain diversity on every query. When local knowledge is sparse, it crawls Wikipedia and verified docs on the fly.',
    icon: Globe,
    accent: 'text-cyan-600 dark:text-cyan-400 bg-cyan-500/15 border-cyan-500/25',
  },
  {
    title: 'Grounded AI Synthesis',
    badge: 'Sentence Citations',
    description:
      'Synthesizes structured markdown answers strictly bounded by retrieved document chunks, attaching interactive [1] and [2] citation pills.',
    icon: Sparkles,
    accent: 'text-indigo-600 dark:text-indigo-400 bg-indigo-500/15 border-indigo-500/25',
  },
  {
    title: 'SSRF-Hardened Crawler',
    badge: 'DNS & Subnet Guard',
    description:
      'Resolves target hostnames before socket connection and blocks RFC 1918 private networks, loopback ranges, and cloud metadata IPs.',
    icon: ShieldCheck,
    accent: 'text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 border-emerald-500/25',
  },
  {
    title: '2-Tier Semantic Cache',
    badge: 'L1 Exact + L2 Vector',
    description:
      'Matches identical queries in Redis in under 5ms and recognizes semantically equivalent phrasing (>= 0.88 cosine similarity).',
    icon: Zap,
    accent: 'text-amber-600 dark:text-amber-400 bg-amber-500/15 border-amber-500/25',
  },
  {
    title: 'Fail-Fast Circuit Breaker',
    badge: '0ms Lexical Fallback',
    description:
      'Detects upstream embedding rate limits (429), opens a 5-minute circuit breaker immediately, and keeps search online via full-text search.',
    icon: Cpu,
    accent: 'text-purple-600 dark:text-purple-400 bg-purple-500/15 border-purple-500/25',
  },
];

export function FeaturesSection() {
  const firstRow = FEATURE_CARDS.slice(0, 3);
  const secondRow = FEATURE_CARDS.slice(3, 6);

  const renderFeatureCard = (feature: (typeof FEATURE_CARDS)[number]) => {
    const Icon = feature.icon;
    return (
      <Card
        key={feature.title}
        className="h-full p-6 glass-card hover:-translate-y-1.5 flex flex-col justify-between space-y-4"
      >
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className={cn('p-2.5 rounded-xl border backdrop-blur-md', feature.accent)}>
              <Icon className="w-4 h-4" />
            </div>
            <Badge variant="glass" className="text-[10px] font-mono">
              {feature.badge}
            </Badge>
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
            {feature.title}
          </h3>
          <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
            {feature.description}
          </p>
        </div>
      </Card>
    );
  };

  return (
    <section
      id="features"
      className="w-full max-w-6xl mx-auto space-y-8 scroll-mt-24 overflow-x-clip px-2"
      aria-labelledby="features-heading"
    >
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-pill text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Built for Speed, Precision &amp; Trust</span>
        </div>
        <ScrollReveal
          as="h2"
          variant="sweep"
          className="text-2xl sm:text-4xl font-extrabold tracking-tight"
        >
          Everything powering Seekr under the hood
        </ScrollReveal>
        <ScrollReveal
          as="p"
          variant="text"
          className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed"
        >
          Engineered as an autonomous hybrid retrieval platform—uniting owned vector indexes with safe live web discovery.
        </ScrollReveal>
      </div>

      <div className="space-y-6 pt-2">
        <RainbowCardRow columns={3}>
          {firstRow.map(renderFeatureCard)}
        </RainbowCardRow>

        <RainbowCardRow columns={3}>
          {secondRow.map(renderFeatureCard)}
        </RainbowCardRow>
      </div>
    </section>
  );
}
