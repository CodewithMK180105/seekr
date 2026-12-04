'use client';

import React from 'react';
import { SearchMode } from '@seekr/types';
import {
  BarChart3,
  RefreshCw,
  Layers,
  Sparkles,
  Binary,
  ArrowUpRight,
  Clock,
  MousePointerClick,
} from 'lucide-react';
import { SearchAnalyticsData } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { AnalyticsSkeletonLoader, Spinner } from '@/components/ui/loaders';

interface DashboardTelemetryViewProps {
  analytics: SearchAnalyticsData | null;
  loading: boolean;
  onRefresh: () => void;
  onRunQuery: (query: string, mode?: SearchMode) => void;
}

export function DashboardTelemetryView({
  analytics,
  loading,
  onRefresh,
  onRunQuery,
}: DashboardTelemetryViewProps) {
  const totalQueries = analytics?.totalQueries ?? 0;
  const avgLatency = analytics?.avgLatencyMs ?? 0;
  const p50Latency = analytics?.p50LatencyMs ?? 0;
  const p95Latency = analytics?.p95LatencyMs ?? 0;
  const searchCtr = analytics?.searchCtr ?? 0;
  const resultCtr = analytics?.resultCtr ?? 0;

  const getModeStats = (key: string) => {
    if (analytics && Array.isArray((analytics as any).searchModeDistribution)) {
      const match = (analytics as any).searchModeDistribution.find(
        (m: any) => m?.mode?.toUpperCase() === key.toUpperCase()
      );
      if (match) {
        return {
          count: Number(match.count ?? 0),
          percentage: Number(match.percentage ?? 0),
        };
      }
    }
    if (!analytics?.modeDistribution) return { count: 0, percentage: 0 };
    const dist = analytics.modeDistribution as any;
    const raw = dist[key] ?? dist[key.toLowerCase()] ?? dist[key.toUpperCase()];
    if (typeof raw === 'number') {
      return {
        count: raw,
        percentage: totalQueries > 0 ? (raw / totalQueries) * 100 : 0,
      };
    }
    if (raw && typeof raw === 'object') {
      const count = Number(raw.count ?? 0);
      const percentage = Number(
        raw.percentage ?? (totalQueries > 0 ? (count / totalQueries) * 100 : 0)
      );
      return { count, percentage };
    }
    return { count: 0, percentage: 0 };
  };

  const hybridStats = getModeStats('HYBRID');
  const semanticStats = getModeStats('SEMANTIC');
  const keywordStats = getModeStats('KEYWORD');

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Engine Telemetry &amp; Search Insights
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live query throughput, latency percentiles, retrieval mode mix, and CTR metrics
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="glass"
          size="sm"
          onClick={onRefresh}
          disabled={loading}
          className="gap-1.5 self-start sm:self-auto"
        >
          {loading ? (
            <Spinner size="xs" label="Refreshing telemetry" />
          ) : (
            <RefreshCw className="w-3.5 h-3.5" />
          )}
          <span>Refresh Telemetry</span>
        </Button>
      </div>

      {loading && !analytics ? (
        <AnalyticsSkeletonLoader />
      ) : !analytics ? (
        <Card className="p-10 text-center space-y-2 glass-card">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            No live analytics available yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Ensure the Seekr API server is running and execute a few searches to populate telemetry.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 glass-card space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Searches
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-slate-900 dark:text-white">
                {totalQueries.toLocaleString()}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Logged corpus queries
              </div>
            </Card>

            <Card className="p-5 glass-card space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Average Speed
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                {avgLatency.toFixed(1)}ms
              </div>
              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                P50: {p50Latency.toFixed(0)}ms · P95: {p95Latency.toFixed(0)}ms
              </div>
            </Card>

            <Card className="p-5 glass-card space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Relevant Matches
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                {Number(searchCtr > 1 ? searchCtr : searchCtr * 100).toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Searches with clicks
              </div>
            </Card>

            <Card className="p-5 glass-card space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Click-Through Rate
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold font-mono text-purple-600 dark:text-purple-400">
                {Number(resultCtr > 1 ? resultCtr : resultCtr * 100).toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Result engagement
              </div>
            </Card>
          </div>

          {/* Mode Distribution */}
          <Card className="p-5 glass-card space-y-4">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Retrieval Mode Breakdown
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {[
                {
                  label: 'Smart Match (Hybrid)',
                  stats: hybridStats,
                  icon: Layers,
                  color: 'text-blue-600 dark:text-blue-400',
                  bar: 'bg-blue-500',
                },
                {
                  label: 'By Meaning (Semantic)',
                  stats: semanticStats,
                  icon: Sparkles,
                  color: 'text-purple-600 dark:text-purple-400',
                  bar: 'bg-purple-500',
                },
                {
                  label: 'Exact Words (Keyword)',
                  stats: keywordStats,
                  icon: Binary,
                  color: 'text-emerald-600 dark:text-emerald-400',
                  bar: 'bg-emerald-500',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="p-4 rounded-2xl glass-panel space-y-2.5">
                    <div className={`flex items-center gap-2 text-xs font-semibold ${item.color}`}>
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    <div className="flex items-baseline justify-between">
                      <span className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                        {item.stats.percentage.toFixed(1)}%
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                        {item.stats.count} queries
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-200/70 dark:bg-white/10 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.bar}`}
                        style={{ width: `${Math.min(100, Math.max(2, item.stats.percentage))}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Top Queries & Top Clicked Docs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5 glass-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Clock className="w-3.5 h-3.5 text-blue-500" />
                <span>Top Searched Queries</span>
              </div>
              <ul className="space-y-2">
                {(analytics.topQueries || []).slice(0, 6).map((q, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200/60 dark:border-white/10 last:border-none"
                  >
                    <button
                      type="button"
                      onClick={() => onRunQuery(q.query)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 truncate text-left"
                    >
                      <span className="truncate">{q.query}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                    </button>
                    <span className="shrink-0 font-mono text-[11px] px-2 py-0.5 rounded-md glass-pill text-slate-600 dark:text-slate-300">
                      {q.count} searches
                    </span>
                  </li>
                ))}
                {(!analytics.topQueries || analytics.topQueries.length === 0) && (
                  <li className="text-xs text-slate-400">No query logs recorded yet.</li>
                )}
              </ul>
            </Card>

            <Card className="p-5 glass-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <MousePointerClick className="w-3.5 h-3.5 text-emerald-500" />
                <span>Top Clicked Articles</span>
              </div>
              <ul className="space-y-2">
                {(analytics.topClickedDocuments || []).slice(0, 6).map((doc, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-200/60 dark:border-white/10 last:border-none"
                  >
                    <a
                      href={doc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 truncate"
                    >
                      <span className="truncate">{doc.title || doc.url}</span>
                      <ArrowUpRight className="w-3 h-3 shrink-0 opacity-60" />
                    </a>
                    <span className="shrink-0 font-mono text-[11px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {doc.clicks} clicks
                    </span>
                  </li>
                ))}
                {(!analytics.topClickedDocuments || analytics.topClickedDocuments.length === 0) && (
                  <li className="text-xs text-slate-400">No document clicks recorded yet.</li>
                )}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
