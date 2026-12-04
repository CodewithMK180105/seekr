'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SearchMode } from '@seekr/types';
import {
  Sparkles,
  CheckCircle2,
  ArrowUpRight,
  ExternalLink,
  Database,
  Lock,
  Globe,
  Play,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { cn } from '@/lib/utils';

type DemoTabId = 'hybrid' | 'discovery' | 'synthesis' | 'insights';

const DEMO_TABS: Array<{
  id: DemoTabId;
  label: string;
  tag: string;
  sampleQuery: string;
  sampleMode: SearchMode;
  enableAi?: boolean;
  summary: string;
}> = [
  {
    id: 'hybrid',
    label: 'Hybrid Search (RRF)',
    tag: '18ms P50 Local',
    sampleQuery: 'How does Redis persistence and snapshotting work?',
    sampleMode: 'HYBRID',
    summary:
      'Runs PostgreSQL full-text tsvector and 768-dim pgvector HNSW similarity concurrently, then merges rankings via Reciprocal Rank Fusion.',
  },
  {
    id: 'discovery',
    label: 'Autonomous Discovery',
    tag: 'Live Web Crawl',
    sampleQuery: 'What is pgvector HNSW indexing?',
    sampleMode: 'HYBRID',
    summary:
      'When local results fall below sufficiency thresholds, Seekr discovers authoritative pages, validates DNS against SSRF, and indexes chunks live.',
  },
  {
    id: 'synthesis',
    label: 'AI Research Synthesis',
    tag: 'Grounded Citations',
    sampleQuery: 'What protects web crawlers against SSRF vulnerabilities?',
    sampleMode: 'HYBRID',
    enableAi: true,
    summary:
      'Assembles top retrieved chunks within a strict token budget and delivers a structured Gemini answer with clickable [1] [2] source deep-links.',
  },
  {
    id: 'insights',
    label: 'Telemetry & Cache',
    tag: 'Observability',
    sampleQuery: 'How does tiered caching speed up retrieval?',
    sampleMode: 'SEMANTIC',
    summary:
      'Tracks P50/P95 latency, mode breakdown, and CTR while Redis L1 exact and L2 cosine-similarity caches accelerate repeat queries.',
  },
];

export function DemoView() {
  const [activeTab, setActiveTab] = useState<DemoTabId>('hybrid');
  const currentDemo = DEMO_TABS.find((t) => t.id === activeTab) || DEMO_TABS[0];

  const dashboardHref = `/dashboard?q=${encodeURIComponent(currentDemo.sampleQuery)}&mode=${currentDemo.sampleMode}${
    currentDemo.enableAi ? '&ai=1' : ''
  }`;

  return (
    <section
      id="demo"
      className="w-full max-w-6xl mx-auto space-y-6 scroll-mt-24 px-2"
      aria-labelledby="demo-view-heading"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full glass-pill text-[11px] font-semibold text-blue-600 dark:text-blue-400">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Demo View</span>
          </div>
          <ScrollReveal
            as="h2"
            variant="sweep"
            className="text-2xl sm:text-4xl font-extrabold tracking-tight"
          >
            See how Seekr retrieves, crawls, and synthesizes answers
          </ScrollReveal>
          <ScrollReveal
            as="p"
            variant="text"
            className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed"
          >
            Switch between core dashboard states below to inspect how the workspace operates—or launch any preview directly in the Search Dashboard.
          </ScrollReveal>
        </div>

        <Link href={dashboardHref} className="self-start md:self-auto shrink-0">
          <Button type="button" size="sm" className="gap-2 shadow-sm">
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Try this view in Dashboard</span>
          </Button>
        </Link>
      </div>

      {/* Interactive Frosted Glass Browser Frame */}
      <ScrollReveal variant="card">
        <div className="rounded-3xl glass-card overflow-hidden">
          {/* Mock Browser Chrome + View Selector Tabs */}
          <div className="px-4 sm:px-6 py-3.5 border-b border-slate-200/70 dark:border-white/10 bg-white/40 dark:bg-slate-900/40 backdrop-blur-md flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/85" />
              </div>
              <div className="flex items-center gap-2 px-3 py-1 rounded-xl glass-pill text-[11px] font-mono text-slate-600 dark:text-slate-300">
                <img
                  src="/seekr-icon.png"
                  alt=""
                  width={14}
                  height={14}
                  loading="lazy"
                  className="w-3.5 h-3.5 object-contain"
                />
                <span>seekr.app / dashboard</span>
              </div>
            </div>

            {/* Tab Switcher */}
            <div
              role="tablist"
              aria-label="Seekr service interface views"
              className="flex items-center gap-1.5 flex-wrap"
            >
              {DEMO_TABS.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                      isActive
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10'
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Preview Viewport */}
          <div className="p-5 sm:p-7 space-y-5">
            {/* Mock Search Omnibox */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl glass-input">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/seekr-icon.png"
                  alt=""
                  width={22}
                  height={22}
                  loading="lazy"
                  className="w-5 h-5 object-contain shrink-0"
                />
                <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                  {currentDemo.sampleQuery}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="text-[10px] font-mono">
                  {currentDemo.sampleMode}
                </Badge>
                <Badge variant="primary" className="text-[10px]">
                  {currentDemo.tag}
                </Badge>
              </div>
            </div>

            {/* View 1: Hybrid Search (RRF) */}
            {activeTab === 'hybrid' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-in fade-in duration-200">
                <div className="lg:col-span-4 p-4 rounded-2xl glass-panel space-y-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Source Facets
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-300 font-medium">
                      <span>Documentation</span>
                      <span className="font-mono text-[10px]">6</span>
                    </div>
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300">
                      <span>redis.io</span>
                      <span className="font-mono text-[10px]">4</span>
                    </div>
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg text-slate-600 dark:text-slate-300">
                      <span>en.wikipedia.org</span>
                      <span className="font-mono text-[10px]">2</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>Query latency</span>
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      18 ms
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-8 space-y-3">
                  {[
                    {
                      rank: 1,
                      title: 'Redis persistence — RDB snapshots & AOF durability',
                      url: 'https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/',
                      snippet:
                        'RDB performs point-in-time snapshots of your dataset at specified intervals, while AOF logs every write operation received by the server...',
                      score: '0.94',
                      match: 'Hybrid: Keyword #1 + Vector #1',
                    },
                    {
                      rank: 2,
                      title: 'Redis — Real-time data for agents & apps',
                      url: 'https://redis.io/',
                      snippet:
                        'Configurable durability tiers combine fast in-memory operations with background fork() snapshotting and append-only file rewrites...',
                      score: '0.87',
                      match: 'Semantic Vector #2',
                    },
                  ].map((item) => (
                    <div
                      key={item.rank}
                      className="p-4 rounded-2xl glass-panel space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          <span className="text-blue-600 dark:text-blue-400 mr-1.5">
                            {item.rank}.
                          </span>
                          {item.title}
                        </div>
                        <span className="shrink-0 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                          RRF {item.score}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.snippet}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1 text-[11px] font-mono text-slate-400">
                        <span className="truncate text-blue-600 dark:text-blue-400">
                          {item.url}
                        </span>
                        <span className="shrink-0 text-slate-500 dark:text-slate-400">
                          {item.match}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* View 2: Autonomous Discovery Pipeline */}
            {activeTab === 'discovery' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 animate-in fade-in duration-200">
                {[
                  {
                    step: '01 · Sufficiency Gate',
                    title: 'Knowledge Gap Detected',
                    detail:
                      'Local matches < 3 unique domains. Autonomous policy triggers web discovery.',
                    status: 'TRIGGER_WEB_DISCOVERY',
                    icon: Database,
                  },
                  {
                    step: '02 · SSRF-Hardened Fetch',
                    title: 'DNS & Subnet Verified',
                    detail:
                      'Candidate URLs checked against RFC 1918, loopback, and metadata IPs before fetch.',
                    status: 'HTTP 200 · HTML Clean',
                    icon: Lock,
                  },
                  {
                    step: '03 · Real-Time Indexing',
                    title: 'Chunked & Vectorized',
                    detail:
                      'Extracted text split into 400-token chunks, embedded (768d), and saved to pgvector.',
                    status: '12 Chunks Indexed',
                    icon: Globe,
                  },
                ].map((stage) => {
                  const Icon = stage.icon;
                  return (
                    <div
                      key={stage.step}
                      className="p-4 rounded-2xl glass-panel space-y-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono text-blue-600 dark:text-blue-400">
                        <span>{stage.step}</span>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {stage.title}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {stage.detail}
                      </p>
                      <div className="pt-1">
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3 h-3" />
                          {stage.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* View 3: AI Research Synthesis */}
            {activeTab === 'synthesis' && (
              <div className="p-5 rounded-2xl glass-panel border-blue-500/25 bg-gradient-to-br from-blue-500/10 via-transparent to-indigo-500/10 space-y-3 animate-in fade-in duration-200">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-600 text-white">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
                      Gemini Research Synthesis
                    </span>
                  </div>
                  <Badge variant="secondary" className="text-[10px] gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                    Grounding Verified
                  </Badge>
                </div>

                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
                  <p>
                    Seekr protects automated web crawlers against{' '}
                    <strong>Server-Side Request Forgery (SSRF)</strong> by resolving target
                    hostnames prior to socket connection and rejecting private or internal IP
                    ranges{' '}
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-300 font-mono text-[11px]">
                      [1]
                    </span>
                    .
                  </p>
                  <p>
                    Requests targeting loopback interfaces (
                    <code className="font-mono text-[11px]">127.0.0.0/8</code>), RFC 1918
                    subnets, or cloud metadata endpoints (
                    <code className="font-mono text-[11px]">169.254.169.254</code>) are blocked
                    before HTTP headers are sent{' '}
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-700 dark:text-blue-300 font-mono text-[11px]">
                      [2]
                    </span>
                    .
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center gap-2 flex-wrap text-[11px]">
                  <span className="font-semibold text-slate-400 uppercase">Citations:</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md glass-pill text-blue-700 dark:text-blue-300 font-medium">
                    [1] Seekr SSRF Guard Architecture
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md glass-pill text-blue-700 dark:text-blue-300 font-medium">
                    [2] OWASP SSRF Prevention Cheat Sheet
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </span>
                </div>
              </div>
            )}

            {/* View 4: Search Insights & Telemetry */}
            {activeTab === 'insights' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-in fade-in duration-200">
                {[
                  {
                    label: 'P50 Local Speed',
                    value: '18ms',
                    sub: 'P95: 62ms under load',
                    color: 'text-blue-600 dark:text-blue-400',
                  },
                  {
                    label: 'Semantic Cache',
                    value: '< 5ms',
                    sub: 'Redis L1 + L2 >= 0.88',
                    color: 'text-cyan-600 dark:text-cyan-400',
                  },
                  {
                    label: 'Benchmark Pass',
                    value: '96.0%',
                    sub: '50-query IR suite',
                    color: 'text-indigo-600 dark:text-indigo-400',
                  },
                  {
                    label: 'Lexical Fallback',
                    value: '0ms',
                    sub: '5m quota circuit breaker',
                    color: 'text-emerald-600 dark:text-emerald-400',
                  },
                ].map((kpi) => (
                  <div key={kpi.label} className="p-4 rounded-2xl glass-panel space-y-1">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </div>
                    <div className={cn('text-xl sm:text-2xl font-bold font-mono', kpi.color)}>
                      {kpi.value}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {kpi.sub}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Bottom Caption */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-200/60 dark:border-white/10 text-xs text-slate-600 dark:text-slate-300">
              <span>{currentDemo.summary}</span>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1 font-semibold text-blue-600 dark:text-blue-400 hover:underline shrink-0"
              >
                <span>Open in Dashboard</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
