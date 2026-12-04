'use client';

import React from 'react';
import Link from 'next/link';
import { SearchMode } from '@seekr/types';
import {
  Search,
  Bookmark,
  History,
  BarChart3,
  Sparkles,
  Layers,
  Compass,
  Binary,
  Home,
  ExternalLink,
  Activity,
  X,
  Trash2,
  Clock,
} from 'lucide-react';
import { Spinner } from '@/components/ui/loaders';
import { SystemHealthData } from '@/lib/api';
import { cn } from '@/lib/utils';

export type DashboardTab = 'search' | 'bookmarks' | 'history' | 'telemetry';

export interface HistoryEntry {
  query: string;
  mode: SearchMode;
  timestamp: string;
  totalResults?: number;
  latencyMs?: number;
}

interface DashboardSidebarProps {
  activeTab: DashboardTab;
  onSelectTab: (tab: DashboardTab) => void;
  activeMode: SearchMode;
  onSelectMode: (mode: SearchMode) => void;
  isAiResponseEnabled: boolean;
  onToggleAiResponse: (enabled: boolean) => void;
  bookmarkCount: number;
  history: HistoryEntry[];
  onRunHistoryQuery: (query: string, mode: SearchMode) => void;
  onClearHistory: () => void;
  health: SystemHealthData | null;
  isCheckingHealth: boolean;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function DashboardSidebar({
  activeTab,
  onSelectTab,
  activeMode,
  onSelectMode,
  isAiResponseEnabled,
  onToggleAiResponse,
  bookmarkCount,
  history,
  onRunHistoryQuery,
  onClearHistory,
  health,
  isCheckingHealth,
  isOpenMobile,
  onCloseMobile,
}: DashboardSidebarProps) {
  const isHealthy = health?.status === 'ok';

  const navItems: Array<{
    id: DashboardTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'search', label: 'Search Console', icon: Search },
    { id: 'bookmarks', label: 'Saved Bookmarks', icon: Bookmark, badge: bookmarkCount },
    { id: 'history', label: 'Query History', icon: History, badge: history.length },
    { id: 'telemetry', label: 'Engine Telemetry', icon: BarChart3 },
  ];

  const modeOptions: Array<{
    id: SearchMode;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'HYBRID', label: 'Smart Match (RRF)', icon: Layers },
    { id: 'SEMANTIC', label: 'By Meaning (Vector)', icon: Compass },
    { id: 'KEYWORD', label: 'Exact Words (Lexical)', icon: Binary },
  ];

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-4 gap-5 overflow-y-auto">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-1">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="p-1.5 rounded-xl glass-pill">
              <img
                src="/seekr-icon.png"
                alt="Seekr"
                width={24}
                height={24}
                className="w-6 h-6 object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  Seekr
                </span>
                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-500/20">
                  Console
                </span>
              </div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400">
                Hybrid Research Workspace
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-white/60 dark:hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Workspace Views Navigation */}
        <div className="space-y-1.5">
          <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </div>
          <nav aria-label="Dashboard sections" className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectTab(item.id);
                    onCloseMobile();
                  }}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left',
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-white/10'
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={cn(
                        'px-1.5 py-0.5 rounded-md text-[10px] font-mono',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Retrieval Controls */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <div className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Retrieval Mode
          </div>
          <div className="space-y-1">
            {modeOptions.map((m) => {
              const Icon = m.icon;
              const isSelected = activeMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onSelectMode(m.id)}
                  className={cn(
                    'w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left',
                    isSelected
                      ? 'glass-pill text-blue-600 dark:text-blue-300 font-semibold border-blue-500/30'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-white/50 dark:hover:bg-white/5'
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{m.label}</span>
                  </span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                </button>
              );
            })}
          </div>

          {/* AI Research Synthesis Toggle */}
          <div className="p-3 rounded-xl glass-pill flex items-center justify-between gap-2 mt-2">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200">
              <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span>AI Synthesis</span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={isAiResponseEnabled}
                onChange={(e) => onToggleAiResponse(e.target.checked)}
                className="sr-only peer"
                aria-label="Toggle AI Research Synthesis"
              />
              <div className="w-8 h-4 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all dark:border-slate-600 peer-checked:bg-blue-600" />
            </label>
          </div>
        </div>

        {/* Recent Queries Quick Access */}
        <div className="space-y-2 pt-2 border-t border-slate-200/70 dark:border-white/10">
          <div className="flex items-center justify-between px-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Recent Searches
            </span>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                title="Clear recent history"
                className="text-[10px] text-slate-400 hover:text-rose-500 inline-flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="px-2 text-[11px] text-slate-400 dark:text-slate-500">
              Your recent queries will appear here.
            </p>
          ) : (
            <ul className="space-y-1">
              {history.slice(0, 5).map((entry, idx) => (
                <li key={`${entry.query}-${idx}`}>
                  <button
                    type="button"
                    onClick={() => {
                      onRunHistoryQuery(entry.query, entry.mode);
                      onCloseMobile();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 transition-colors"
                    title={entry.query}
                  >
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate flex-1">{entry.query}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Sidebar Bottom Status & Links */}
      <div className="space-y-2.5 pt-3 border-t border-slate-200/70 dark:border-white/10">
        <div className="p-3 rounded-xl glass-pill flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            {isCheckingHealth || !isHealthy ? (
              <Spinner size="xs" label="Connecting to search engine" />
            ) : (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            )}
            <span className="font-medium text-slate-700 dark:text-slate-200 text-[11px]">
              {isHealthy ? 'Library Ready' : 'Connecting...'}
            </span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">API v1</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-300 transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Landing</span>
          </Link>
          <a
            href={`${API_BASE_URL}/metrics`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-xl glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span>Metrics</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Left Sidebar */}
      <aside
        aria-label="Dashboard sidebar"
        className="hidden lg:block w-72 shrink-0 p-3 pr-0"
      >
        <div className="sticky top-3 h-[calc(100vh-1.5rem)] rounded-3xl glass-panel overflow-hidden">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
          />
          <aside
            aria-label="Mobile dashboard sidebar"
            className="relative z-10 w-72 max-w-[85vw] h-full glass-panel rounded-r-3xl border-l-0 shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
