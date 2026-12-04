'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart2, Activity, ExternalLink, Search, Home, Menu, X } from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/loaders';
import { fetchSystemHealth, SystemHealthData } from '@/lib/api';
import { cn } from '@/lib/utils';

interface NavbarProps {
  onOpenAnalytics: () => void;
  onResetSearch?: () => void;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function Navbar({ onOpenAnalytics, onResetSearch }: NavbarProps) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith('/dashboard');

  const [health, setHealth] = useState<SystemHealthData | null>(null);
  const [isCheckingHealth, setIsCheckingHealth] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const isHealthy = health?.status === 'ok';

  const navLinks = [
    { label: 'Home', href: '/', active: pathname === '/' },
    { label: 'Features', href: '/#features', active: false },
    { label: 'Demo View', href: '/#demo', active: false },
    { label: 'Stats', href: '/#stats', active: false },
  ];

  return (
    <header className="sticky top-4 z-40 max-w-6xl mx-auto px-4 w-full">
      <nav
        aria-label="Primary navigation"
        className="glass-panel rounded-2xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3"
      >
        {/* Brand Logo */}
        <div className="flex items-center gap-4">
          <Link
            href="/"
            onClick={() => {
              if (isDashboard && onResetSearch) onResetSearch();
            }}
            className="flex items-center gap-2.5 text-left group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-xl px-1 py-0.5 transition-transform hover:scale-[1.01]"
            title="Seekr — Intelligent Knowledge Search"
          >
            <img
              src="/seekr-logo.png"
              alt="Seekr"
              width={116}
              height={54}
              fetchPriority="high"
              className="h-8 sm:h-9 w-auto object-contain select-none drop-shadow-sm"
            />
          </Link>

          {/* Primary Route & Section Links */}
          <div className="hidden md:flex items-center gap-1 pl-3 border-l border-slate-200/70 dark:border-white/10">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                  item.active
                    ? 'bg-blue-600/10 text-blue-600 dark:text-blue-300 font-semibold border border-blue-500/20'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10'
                )}
              >
                {item.label}
              </Link>
            ))}

            <Link
              href="/dashboard"
              className={cn(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all',
                isDashboard
                  ? 'bg-blue-600/15 text-blue-600 dark:text-blue-300 font-semibold border border-blue-500/25'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/10'
              )}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </Link>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Engine Status Indicator */}
          <div
            className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium glass-pill text-slate-600 dark:text-slate-300"
            title={
              isCheckingHealth
                ? 'Connecting to search engine...'
                : isHealthy
                  ? 'Search library online'
                  : 'Reconnecting to search engine...'
            }
          >
            {isCheckingHealth || !isHealthy ? (
              <Spinner size="xs" label="Connecting to search engine" />
            ) : (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 bg-emerald-400" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
            )}
            <span className="text-[11px]">
              {isHealthy ? 'Library Ready' : 'Connecting...'}
            </span>
          </div>

          {/* Insights Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenAnalytics}
            className="gap-1.5 text-xs font-medium px-2.5"
          >
            <BarChart2 className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
            <span className="hidden sm:inline">Insights</span>
          </Button>

          {/* Metrics Endpoint */}
          <a
            href={`${API_BASE_URL}/metrics`}
            target="_blank"
            rel="noopener noreferrer"
            title="Prometheus telemetry stream"
            className="hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/60 dark:hover:bg-white/10 transition"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-500" />
            <span>Metrics</span>
            <ExternalLink className="w-3 h-3 opacity-60" />
          </a>

          {/* Primary Dashboard / Home CTA */}
          {!isDashboard ? (
            <Link href="/dashboard">
              <Button size="sm" className="gap-1.5 text-xs font-semibold shadow-sm">
                <Search className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Launch Search</span>
                <span className="sm:hidden">Search</span>
              </Button>
            </Link>
          ) : (
            <Link href="/">
              <Button variant="glass" size="sm" className="gap-1.5 text-xs font-medium hidden sm:inline-flex">
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Button>
            </Link>
          )}

          <div className="h-4 w-px bg-slate-200 dark:bg-white/10 mx-0.5" />

          {/* Theme Toggle */}
          <ThemeToggle />

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10 transition"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-2 p-3 rounded-2xl glass-panel flex flex-col gap-1 animate-in fade-in slide-in-from-top-2 duration-150">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                'px-3 py-2 rounded-xl text-sm font-medium transition-colors',
                item.active
                  ? 'bg-blue-600/10 text-blue-600 dark:text-blue-300 font-semibold'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/dashboard"
            onClick={() => setMobileMenuOpen(false)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition-colors',
              isDashboard
                ? 'bg-blue-600/15 text-blue-600 dark:text-blue-300 font-semibold'
                : 'text-slate-700 dark:text-slate-200 hover:bg-white/60 dark:hover:bg-white/10'
            )}
          >
            <Search className="w-4 h-4" />
            <span>Search Dashboard</span>
          </Link>
        </div>
      )}
    </header>
  );
}
