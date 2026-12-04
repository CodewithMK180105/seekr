'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SearchMode } from '@seekr/types';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import {
  DashboardSidebar,
  DashboardTab,
  HistoryEntry,
} from '@/components/dashboard/DashboardSidebar';
import { DashboardTelemetryView } from '@/components/dashboard/DashboardTelemetryView';
import { SearchBox } from '@/components/search/SearchBox';
import { SearchResults } from '@/components/search/SearchResults';
import { SearchAnalyticsModal } from '@/components/search/SearchAnalyticsModal';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { ScrollReadingProgress } from '@/components/ui/ScrollReveal';
import { Spinner } from '@/components/ui/loaders';
import {
  executeSearchProgressive,
  fetchSearchAnalytics,
  fetchSystemHealth,
  SearchAnalyticsData,
  SearchResponseData,
  SearchResultItem,
  SystemHealthData,
} from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Database,
  ShieldCheck,
  Sparkles,
  Zap,
  ArrowUpRight,
  BarChart2,
  RotateCcw,
  Menu,
  Home,
  Bookmark,
  History,
  ExternalLink,
  Trash2,
  Clock,
  Activity,
  Gauge,
  Layers,
  CheckCircle2,
} from 'lucide-react';

const CURATED_TOPICS = [
  {
    title: 'Data Storage & Recovery',
    description: 'How modern memory stores save snapshots and recover after unexpected crashes.',
    query: 'How does Redis persistence and snapshotting work?',
    icon: Database,
    tag: 'Database',
    accent: 'text-blue-500',
  },
  {
    title: 'Web Security & Protection',
    description: 'Preventing private network leaks and SSRF vulnerabilities in automated crawlers.',
    query: 'What protects web crawlers against SSRF vulnerabilities?',
    icon: ShieldCheck,
    tag: 'Security',
    accent: 'text-emerald-500',
  },
  {
    title: 'Concept & Semantic Search',
    description: 'Finding relevant knowledge by meaning and context even when words differ.',
    query: 'How does vector similarity search find related concepts?',
    icon: Sparkles,
    tag: 'Discovery',
    accent: 'text-purple-500',
  },
  {
    title: 'High-Speed Caching',
    description: 'Accelerating repeated queries and eliminating rate limits with tiered memory.',
    query: 'How does tiered caching speed up retrieval?',
    icon: Zap,
    tag: 'Performance',
    accent: 'text-amber-500',
  },
];

const VALID_MODES: SearchMode[] = ['HYBRID', 'SEMANTIC', 'KEYWORD'];
const HISTORY_STORAGE_KEY = 'seekr-dashboard-history';
const BOOKMARKS_STORAGE_KEY = 'seekr-dashboard-bookmarks';

const TAB_LABELS: Record<DashboardTab, string> = {
  search: 'Search Console',
  bookmarks: 'Saved Bookmarks',
  history: 'Query History',
  telemetry: 'Engine Telemetry',
};

function DashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [activeTab, setActiveTab] = useState<DashboardTab>('search');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [searchData, setSearchData] = useState<SearchResponseData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const [activeQuery, setActiveQuery] = useState('');
  const [activeMode, setActiveMode] = useState<SearchMode>('HYBRID');
  const [selectedSourceFilter, setSelectedSourceFilter] = useState<string | null>(null);
  const [isAiResponseEnabled, setIsAiResponseEnabled] = useState(false);
  const [progressivePhase, setProgressivePhase] = useState<{ phase: string; message: string } | null>(null);

  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(true);

  const [analytics, setAnalytics] = useState<SearchAnalyticsData | null>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [bookmarks, setBookmarks] = useState<SearchResultItem[]>([]);

  const cancelSearchRef = useRef<(() => void) | null>(null);
  const lastBootQueryRef = useRef<string | null>(null);

  // Load persisted history & bookmarks
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (savedHistory) setHistory(JSON.parse(savedHistory));
      const savedBookmarks = localStorage.getItem(BOOKMARKS_STORAGE_KEY);
      if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistHistory = useCallback((next: HistoryEntry[]) => {
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const persistBookmarks = useCallback((next: SearchResultItem[]) => {
    setBookmarks(next);
    try {
      localStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }, []);

  const bookmarkedIds = useMemo(
    () => new Set(bookmarks.map((b) => b.chunkId)),
    [bookmarks]
  );

  const handleToggleBookmark = useCallback(
    (item: SearchResultItem) => {
      const exists = bookmarks.some((b) => b.chunkId === item.chunkId);
      const next = exists
        ? bookmarks.filter((b) => b.chunkId !== item.chunkId)
        : [item, ...bookmarks].slice(0, 50);
      persistBookmarks(next);
    },
    [bookmarks, persistBookmarks]
  );

  // Poll engine health
  useEffect(() => {
    let mounted = true;
    const check = async () => {
      const data = await fetchSystemHealth();
      if (mounted) {
        setHealth(data);
        setIsCheckingHealth(false);
      }
    };
    check();
    const interval = setInterval(check, 30000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  // Load dashboard telemetry
  const loadAnalytics = useCallback(async () => {
    setLoadingAnalytics(true);
    const data = await fetchSearchAnalytics();
    setAnalytics(data);
    setLoadingAnalytics(false);
  }, []);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const recordHistoryEntry = useCallback(
    (query: string, mode: SearchMode, totalResults?: number, latencyMs?: number) => {
      setHistory((prev) => {
        const filtered = prev.filter(
          (item) => !(item.query.toLowerCase() === query.toLowerCase() && item.mode === mode)
        );
        const next: HistoryEntry[] = [
          {
            query,
            mode,
            timestamp: new Date().toISOString(),
            totalResults,
            latencyMs,
          },
          ...filtered,
        ].slice(0, 25);
        try {
          localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  const runSearch = useCallback(
    (query: string, mode: SearchMode, page = 1, syncUrl = true) => {
      const trimmed = query.trim();
      if (!trimmed) return;

      cancelSearchRef.current?.();

      setActiveTab('search');
      setIsLoading(true);
      setError(null);
      setActiveQuery(trimmed);
      setActiveMode(mode);
      setProgressivePhase(null);
      if (page === 1) {
        setSelectedSourceFilter(null);
      }

      if (syncUrl && typeof window !== 'undefined') {
        const params = new URLSearchParams();
        params.set('q', trimmed);
        if (mode !== 'HYBRID') params.set('mode', mode);
        if (page > 1) params.set('page', String(page));
        router.replace(`/dashboard?${params.toString()}`, { scroll: false });
      }

      cancelSearchRef.current = executeSearchProgressive(
        { q: trimmed, mode, page, limit: 10 },
        {
          onPhase: (phase, message) => {
            setProgressivePhase({ phase, message });
          },
          onLocalResults: (data) => {
            setSearchData(data);
            setIsLoading(false);
          },
          onComplete: (data) => {
            setSearchData(data);
            setIsLoading(false);
            setProgressivePhase(null);
            if (page === 1) {
              recordHistoryEntry(trimmed, mode, data.pagination.total, data.latencyMs);
            }
            if (page > 1 && typeof window !== 'undefined') {
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }
          },
          onError: (err: any) => {
            console.error('[DashboardPage] Search execution failed:', err);
            setError(err?.message || 'Search failed. Please ensure the search service is running.');
            setIsLoading(false);
            setProgressivePhase(null);
          },
        }
      );
    },
    [router, recordHistoryEntry]
  );

  // Trigger initial search if URL carries ?q=...
  useEffect(() => {
    const qParam = searchParams.get('q')?.trim() || '';
    const rawMode = (searchParams.get('mode') || 'HYBRID').toUpperCase() as SearchMode;
    const modeParam: SearchMode = VALID_MODES.includes(rawMode) ? rawMode : 'HYBRID';
    const pageParam = Math.max(1, Number(searchParams.get('page') || 1) || 1);
    const aiParam = searchParams.get('ai') === '1';

    if (aiParam) {
      setIsAiResponseEnabled(true);
    }

    const bootKey = `${qParam}::${modeParam}::${pageParam}`;
    if (qParam && lastBootQueryRef.current !== bootKey) {
      lastBootQueryRef.current = bootKey;
      runSearch(qParam, modeParam, pageParam, false);
    }
  }, [searchParams, runSearch]);

  useEffect(() => {
    return () => {
      cancelSearchRef.current?.();
    };
  }, []);

  const handleResetDashboard = () => {
    cancelSearchRef.current?.();
    lastBootQueryRef.current = null;
    setActiveTab('search');
    setSearchData(null);
    setActiveQuery('');
    setError(null);
    setIsLoading(false);
    setProgressivePhase(null);
    setSelectedSourceFilter(null);
    router.replace('/dashboard', { scroll: false });
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const totalQueries = analytics?.totalQueries ?? 0;
  const avgLatency = analytics?.avgLatencyMs ?? 0;
  const p50Latency = analytics?.p50LatencyMs ?? 0;
  const searchCtr = analytics?.searchCtr ?? 0;
  const ctrPercent = Number(searchCtr > 1 ? searchCtr : searchCtr * 100);

  return (
    <div className="relative min-h-screen flex selection:bg-blue-600 selection:text-white">
      <ScrollReadingProgress />
      <AmbientBackground />

      {/* Persistent Left Dashboard Sidebar */}
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        isAiResponseEnabled={isAiResponseEnabled}
        onToggleAiResponse={setIsAiResponseEnabled}
        bookmarkCount={bookmarks.length}
        history={history}
        onRunHistoryQuery={(q, m) => runSearch(q, m, 1)}
        onClearHistory={() => persistHistory([])}
        health={health}
        isCheckingHealth={isCheckingHealth}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Dashboard Column */}
      <div className="flex-1 min-w-0 flex flex-col p-3 sm:p-4 lg:p-5 gap-4">
        {/* Compact Sticky Workspace Topbar */}
        <header className="sticky top-3 z-30 glass-panel rounded-2xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Open dashboard sidebar"
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 transition"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 font-medium">
                Workspace
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600">/</span>
              <h1 className="font-bold text-slate-900 dark:text-white truncate">
                {TAB_LABELS[activeTab]}
              </h1>
              <Badge variant="glass" className="hidden md:inline-flex text-[10px] font-mono">
                {activeMode}
              </Badge>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {(searchData || activeQuery) && activeTab === 'search' && (
              <Button
                type="button"
                variant="glass"
                size="sm"
                onClick={handleResetDashboard}
                className="gap-1.5 text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clear Search</span>
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsAnalyticsOpen(true)}
              className="gap-1.5 text-xs"
            >
              <BarChart2 className="w-3.5 h-3.5 text-blue-500" />
              <span className="hidden sm:inline">Quick Insights</span>
            </Button>

            <Link href="/" className="hidden sm:inline-flex">
              <Button variant="glass" size="sm" className="gap-1.5 text-xs">
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Button>
            </Link>

            <div className="h-4 w-px bg-slate-200 dark:bg-white/10 mx-0.5" />
            <ThemeToggle />
          </div>
        </header>

        {/* Main Workspace Body */}
        <main className="flex-1 flex flex-col gap-5 min-w-0">
          {/* TAB 1: SEARCH CONSOLE */}
          {activeTab === 'search' && (
            <>
              {/* Full-Width Glass Search Command Panel */}
              <section
                aria-label="Search console"
                className="glass-card rounded-3xl p-4 sm:p-6"
              >
                <SearchBox
                  variant="dashboard"
                  onSearch={(q, m) => runSearch(q, m, 1)}
                  isLoading={isLoading}
                  initialQuery={activeQuery}
                  initialMode={activeMode}
                />
              </section>

              {/* Error Alert */}
              {error && (
                <div className="p-4 rounded-2xl glass-panel bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 text-sm flex items-center justify-between gap-3">
                  <span>{error}</span>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    className="text-xs underline font-semibold hover:opacity-80 shrink-0"
                  >
                    Dismiss
                  </button>
                </div>
              )}

              {/* Active Search Results */}
              {(searchData || isLoading) && (
                <SearchResults
                  data={searchData}
                  isLoading={isLoading}
                  activeQuery={activeQuery}
                  onPageChange={(page) => runSearch(activeQuery, activeMode, page)}
                  selectedSourceFilter={selectedSourceFilter}
                  onSelectSourceFilter={setSelectedSourceFilter}
                  isAiResponseEnabled={isAiResponseEnabled}
                  onToggleAiResponse={setIsAiResponseEnabled}
                  progressivePhase={progressivePhase}
                  bookmarkedIds={bookmarkedIds}
                  onToggleBookmark={handleToggleBookmark}
                />
              )}

              {/* Idle Search Console Overview (KPIs + Collections + Trending Queries) */}
              {!searchData && !isLoading && (
                <div className="space-y-5 animate-in fade-in duration-300">
                  {/* Live Engine KPI Strip */}
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
                    <Card className="p-4 glass-card space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <span>Total Queries</span>
                        <Activity className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                        {analytics ? totalQueries.toLocaleString() : '—'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {analytics ? 'Live telemetry total' : 'Connecting to analytics'}
                      </div>
                    </Card>

                    <Card className="p-4 glass-card space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <span>Avg Latency</span>
                        <Gauge className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="text-2xl font-extrabold font-mono text-blue-600 dark:text-blue-400">
                        {analytics ? `${avgLatency.toFixed(1)}ms` : '18.0ms'}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {analytics ? `P50: ${p50Latency.toFixed(0)}ms` : 'P50 local target'}
                      </div>
                    </Card>

                    <Card className="p-4 glass-card space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <span>Match CTR</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-500" />
                      </div>
                      <div className="text-2xl font-extrabold font-mono text-emerald-600 dark:text-emerald-400">
                        {analytics ? `${ctrPercent.toFixed(1)}%` : '—'}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Searches with source clicks
                      </div>
                    </Card>

                    <Card className="p-4 glass-card space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        <span>Saved Sources</span>
                        <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                      </div>
                      <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                        {bookmarks.length}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Bookmarked in workspace
                      </div>
                    </Card>
                  </div>

                  {/* 2-Column Dashboard Grid */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                    {/* Left: Knowledge Collections */}
                    <div className="xl:col-span-7 space-y-3">
                      <div className="flex items-center justify-between px-1">
                        <div>
                          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            Knowledge Collections
                          </h2>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Launch a pre-configured hybrid search across verified topics
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {CURATED_TOPICS.map((topic) => {
                          const Icon = topic.icon;
                          return (
                            <Card
                              key={topic.title}
                              onClick={() => runSearch(topic.query, activeMode, 1)}
                              className="p-5 glass-card cursor-pointer group hover:-translate-y-1 flex flex-col justify-between space-y-3"
                            >
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <div
                                    className={`p-2 rounded-xl bg-slate-100/80 dark:bg-white/10 ${topic.accent}`}
                                  >
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <Badge variant="glass" className="text-[10px] font-normal">
                                    {topic.tag}
                                  </Badge>
                                </div>
                                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                  {topic.title}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2">
                                  {topic.description}
                                </p>
                              </div>

                              <div className="pt-1 flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                <span>Query collection</span>
                                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 group-hover:opacity-100 transition-opacity" />
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    </div>

                    {/* Right: Trending Queries + Pipeline Status */}
                    <div className="xl:col-span-5 space-y-4">
                      <Card className="p-5 glass-card space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                            Top Searched Queries
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('telemetry')}
                            className="text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                          >
                            Full telemetry →
                          </button>
                        </div>

                        {analytics?.topQueries && analytics.topQueries.length > 0 ? (
                          <ul className="space-y-1.5">
                            {analytics.topQueries.slice(0, 5).map((q, idx) => (
                              <li key={idx}>
                                <button
                                  type="button"
                                  onClick={() => runSearch(q.query, activeMode, 1)}
                                  className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl glass-pill hover:border-blue-500/30 text-left text-xs transition-all"
                                >
                                  <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                                    {q.query}
                                  </span>
                                  <span className="shrink-0 font-mono text-[10px] text-slate-400">
                                    {q.count}×
                                  </span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                            Run your first query above or select a knowledge collection to begin populating telemetry.
                          </p>
                        )}
                      </Card>

                      <Card className="p-5 glass-card space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <Layers className="w-3.5 h-3.5 text-blue-500" />
                          <span>Active Retrieval Pipeline</span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/10">
                            <span className="text-slate-600 dark:text-slate-300">Hybrid Fusion</span>
                            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                              RRF (k=60)
                            </span>
                          </div>
                          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/10">
                            <span className="text-slate-600 dark:text-slate-300">Vector Index</span>
                            <span className="font-mono font-semibold text-purple-600 dark:text-purple-400">
                              pgvector 768d HNSW
                            </span>
                          </div>
                          <div className="flex items-center justify-between py-1.5 border-b border-slate-200/60 dark:border-white/10">
                            <span className="text-slate-600 dark:text-slate-300">Crawler Security</span>
                            <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                              SSRF Guard Active
                            </span>
                          </div>
                          <div className="flex items-center justify-between py-1.5">
                            <span className="text-slate-600 dark:text-slate-300">AI Synthesis</span>
                            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                              {isAiResponseEnabled ? 'Enabled' : 'On Demand'}
                            </span>
                          </div>
                        </div>
                      </Card>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB 2: SAVED BOOKMARKS */}
          {activeTab === 'bookmarks' && (
            <section className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Saved Bookmarks ({bookmarks.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Starred articles and verified documentation saved during your research sessions
                  </p>
                </div>
                {bookmarks.length > 0 && (
                  <Button
                    type="button"
                    variant="glass"
                    size="sm"
                    onClick={() => persistBookmarks([])}
                    className="gap-1.5 text-xs text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </Button>
                )}
              </div>

              {bookmarks.length === 0 ? (
                <Card className="p-12 text-center space-y-3 glass-card">
                  <Bookmark className="w-8 h-8 text-amber-500 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    No saved bookmarks yet
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Click the star icon on any search result in the Search Console to save it here for quick reference.
                  </p>
                  <div className="pt-2">
                    <Button size="sm" onClick={() => setActiveTab('search')}>
                      Go to Search Console
                    </Button>
                  </div>
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {bookmarks.map((item) => (
                    <Card
                      key={item.chunkId}
                      className="p-5 glass-card flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1.5"
                          >
                            <span>{item.title}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-60" />
                          </a>
                          <button
                            type="button"
                            onClick={() => handleToggleBookmark(item)}
                            title="Remove bookmark"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 transition-colors shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                          {item.content}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-mono text-blue-600 dark:text-blue-400">
                          {item.url}
                        </span>
                        <Badge variant="secondary" className="text-[10px] shrink-0">
                          {item.sourceType}
                        </Badge>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* TAB 3: QUERY HISTORY */}
          {activeTab === 'history' && (
            <section className="space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                    Query History ({history.length})
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Click any previous query to re-run it immediately in the Search Console
                  </p>
                </div>
                {history.length > 0 && (
                  <Button
                    type="button"
                    variant="glass"
                    size="sm"
                    onClick={() => persistHistory([])}
                    className="gap-1.5 text-xs text-rose-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear History</span>
                  </Button>
                )}
              </div>

              {history.length === 0 ? (
                <Card className="p-12 text-center space-y-3 glass-card">
                  <History className="w-8 h-8 text-blue-500 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    No recent search history
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                    Your executed queries, selected modes, and response latencies will be logged here automatically.
                  </p>
                  <div className="pt-2">
                    <Button size="sm" onClick={() => setActiveTab('search')}>
                      Start Searching
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="glass-card divide-y divide-slate-200/60 dark:divide-white/10 overflow-hidden">
                  {history.map((entry, idx) => (
                    <div
                      key={`${entry.query}-${idx}`}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/40 dark:hover:bg-white/5 transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <button
                          type="button"
                          onClick={() => runSearch(entry.query, entry.mode, 1)}
                          className="text-sm font-semibold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 text-left truncate block max-w-full"
                        >
                          {entry.query}
                        </button>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          <Badge variant="glass" className="text-[10px] font-mono">
                            {entry.mode}
                          </Badge>
                          {typeof entry.totalResults === 'number' && (
                            <span>{entry.totalResults} results</span>
                          )}
                          {typeof entry.latencyMs === 'number' && (
                            <span className="font-mono">{entry.latencyMs}ms</span>
                          )}
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {new Date(entry.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        variant="glass"
                        size="sm"
                        onClick={() => runSearch(entry.query, entry.mode, 1)}
                        className="gap-1.5 text-xs shrink-0 self-start sm:self-center"
                      >
                        <span>Re-run</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ))}
                </Card>
              )}
            </section>
          )}

          {/* TAB 4: ENGINE TELEMETRY */}
          {activeTab === 'telemetry' && (
            <DashboardTelemetryView
              analytics={analytics}
              loading={loadingAnalytics}
              onRefresh={loadAnalytics}
              onRunQuery={(q, m) => runSearch(q, m || activeMode, 1)}
            />
          )}
        </main>
      </div>

      <SearchAnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
      />
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center p-8">
          <div className="glass-panel rounded-2xl px-6 py-4 flex items-center gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
            <Spinner size="sm" label="Loading Search Dashboard" />
            <span>Loading Search Dashboard...</span>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
