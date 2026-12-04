'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Search, ShieldCheck, Layers, Sparkles } from 'lucide-react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export function Footer() {
  return (
    <footer className="w-full max-w-6xl mx-auto px-4 pt-8 pb-10 mt-12">
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <img
                src="/seekr-icon.png"
                alt="Seekr"
                width={28}
                height={28}
                loading="lazy"
                className="w-7 h-7 object-contain"
              />
              <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
                Seekr
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-sm">
              Autonomous hybrid search and research platform uniting pgvector semantic similarity,
              PostgreSQL lexical precision, and SSRF-hardened web discovery.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <Layers className="w-3 h-3 text-blue-500" />
                RRF k=60
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <ShieldCheck className="w-3 h-3 text-emerald-500" />
                SSRF Guard
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-pill text-[11px] font-medium text-slate-700 dark:text-slate-300">
                <Sparkles className="w-3 h-3 text-indigo-500" />
                Grounded Citations
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Platform
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li>
                <Link href="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Home Overview
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Search Dashboard</span>
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Core Features
                </Link>
              </li>
              <li>
                <Link href="/#demo" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Interactive Demo View
                </Link>
              </li>
              <li>
                <Link href="/#stats" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Benchmark Stats
                </Link>
              </li>
            </ul>
          </div>

          {/* Telemetry & Stack */}
          <div className="md:col-span-4 space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Architecture & Telemetry
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <li>PostgreSQL 16 + pgvector HNSW (768d)</li>
              <li>Redis 7 L1 Exact &amp; L2 Semantic Cache</li>
              <li>Gemini Flash Grounded Synthesis</li>
              <li>
                <a
                  href={`${API_BASE_URL}/metrics`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  <span>Prometheus /metrics Stream</span>
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-70" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-5 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Seekr — Intelligent Knowledge &amp; Research Engine.</p>
          <div className="flex items-center gap-3 text-[11px]">
            <span>Hybrid RRF Search</span>
            <span>•</span>
            <span>Verified Citations</span>
            <span>•</span>
            <span>Telemetry Ready</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
