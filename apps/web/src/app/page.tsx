'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { DemoView } from '@/components/landing/DemoView';
import { StatsSection } from '@/components/landing/StatsSection';
import { CTASection } from '@/components/landing/CTASection';
import { SearchAnalyticsModal } from '@/components/search/SearchAnalyticsModal';
import { ScrollReadingProgress } from '@/components/ui/ScrollReveal';
import { Button } from '@/components/ui/button';
import { ArrowRight, Play, Search, ShieldCheck, Sparkles, Zap } from 'lucide-react';

const HERO_QUICK_PROMPTS = [
  'How does Redis persistence work?',
  'What protects crawlers against SSRF?',
  'How does pgvector HNSW indexing work?',
];

export default function HomePage() {
  const router = useRouter();
  const [heroQuery, setHeroQuery] = useState('');
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState(false);

  const handleHeroSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroQuery.trim();
    if (trimmed) {
      router.push(`/dashboard?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/dashboard');
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between selection:bg-blue-600 selection:text-white">
      {/* Top CSS Scroll Progress Indicator */}
      <ScrollReadingProgress />

      {/* Dynamic Glassmorphism Ambient Glow Backdrop */}
      <AmbientBackground />

      {/* 1. Navbar */}
      <Navbar onOpenAnalytics={() => setIsAnalyticsOpen(true)} />

      {/* Landing Sections */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 pt-10 sm:pt-16 pb-8 space-y-24 sm:space-y-32">
        {/* 2. Hero Section */}
        <section
          aria-labelledby="hero-heading"
          className="text-center space-y-7 max-w-4xl mx-auto pt-4 sm:pt-6 animate-in fade-in slide-in-from-top-4 duration-500"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-pill text-xs font-semibold text-blue-600 dark:text-blue-400">
            <img
              src="/seekr-icon.png"
              alt=""
              width={16}
              height={16}
              className="w-4 h-4 object-contain"
            />
            <span>Autonomous Hybrid Search &amp; Research Engine</span>
          </div>

          <div className="space-y-4">
            <h1
              id="hero-heading"
              className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
            >
              Find verified answers in your{' '}
              <span className="glass-text-shimmer">knowledge library</span>
            </h1>

            <p className="text-sm sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              Unite PostgreSQL full-text precision, 768-dim pgvector semantic search, and
              SSRF-hardened live web discovery inside one glassmorphic workspace.
            </p>
          </div>

          {/* Primary & Secondary Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2 px-7 shadow-lg shadow-blue-500/25">
                <Search className="w-4 h-4" />
                <span>Open Search Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>

            <a href="#demo">
              <Button variant="glass" size="lg" className="gap-2 px-6">
                <Play className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 fill-current" />
                <span>Explore Demo View</span>
              </Button>
            </a>
          </div>

          {/* Frosted Glass Quick-Launch Bar (routes straight to /dashboard) */}
          <div className="max-w-2xl mx-auto pt-3 space-y-3">
            <form
              onSubmit={handleHeroSubmit}
              className="glass-input rounded-2xl p-2 flex items-center gap-2 transition-all focus-within:ring-4 focus-within:ring-blue-500/15 focus-within:border-blue-500/50"
            >
              <div className="pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                placeholder="Ask a question to launch straight into the Search Dashboard..."
                aria-label="Quick search query for dashboard"
                className="flex-1 bg-transparent py-2.5 px-2 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none"
              />
              <Button type="submit" size="sm" className="gap-1.5 shrink-0 px-4">
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </form>

            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px]">
              <span className="text-slate-400 dark:text-slate-500 font-medium">
                Jump in with:
              </span>
              {HERO_QUICK_PROMPTS.map((prompt) => (
                <Link
                  key={prompt}
                  href={`/dashboard?q=${encodeURIComponent(prompt)}`}
                  className="px-2.5 py-1 rounded-lg glass-pill text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-300 transition-all hover:scale-[1.02]"
                >
                  {prompt}
                </Link>
              ))}
            </div>
          </div>

          {/* Trust Highlights Strip */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 text-xs text-slate-600 dark:text-slate-300">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>18ms P50 Local Retrieval</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>SSRF-Hardened Crawler</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-pill">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>Citation-Verified AI Answers</span>
            </span>
          </div>
        </section>

        {/* 3. Features (Rainbow-Tilted Cards -> Straight Line on Scroll) */}
        <FeaturesSection />

        {/* 4. Demo View */}
        <DemoView />

        {/* 5. Realistic Stats (Rainbow-Tilted Cards -> Straight Line on Scroll) */}
        <StatsSection onOpenAnalytics={() => setIsAnalyticsOpen(true)} />

        {/* 6. CTA Section */}
        <CTASection onOpenAnalytics={() => setIsAnalyticsOpen(true)} />
      </main>

      {/* 7. Footer */}
      <Footer />

      {/* Engine Analytics Modal */}
      <SearchAnalyticsModal
        isOpen={isAnalyticsOpen}
        onClose={() => setIsAnalyticsOpen(false)}
      />
    </div>
  );
}
