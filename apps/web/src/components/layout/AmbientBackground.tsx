'use client';

import React from 'react';

export function AmbientBackground() {
  return (
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
      {/* Background canvas gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-50 via-blue-50/40 to-slate-100 dark:from-[#040712] dark:via-[#080e22] dark:to-[#04060d] transition-colors duration-500" />

      {/* Subtle modern dot matrix pattern */}
      <div
        className="absolute inset-0 opacity-[0.35] dark:opacity-[0.18]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
          backgroundSize: '30px 30px',
        }}
      />

      {/* Radiant Glowing Orbs behind the glass */}
      {/* Orb 1: Primary Blue / Indigo (Top Left) */}
      <div className="absolute -top-[14%] -left-[8%] w-[58vw] h-[58vw] max-w-[760px] max-h-[760px] rounded-full blur-[125px] opacity-75 dark:opacity-45 bg-gradient-to-br from-blue-400 via-indigo-400 to-transparent dark:from-blue-600 dark:via-indigo-600 animate-pulse-slow" />

      {/* Orb 2: Violet / Rose (Top Right) */}
      <div className="absolute -top-[8%] -right-[10%] w-[52vw] h-[52vw] max-w-[680px] max-h-[680px] rounded-full blur-[135px] opacity-65 dark:opacity-35 bg-gradient-to-bl from-purple-300 via-fuchsia-300 to-transparent dark:from-purple-600 dark:via-fuchsia-700 animate-float-slow" />

      {/* Orb 3: Mid-Page Prism Glow (Center Right) */}
      <div className="absolute top-[40%] right-[12%] w-[40vw] h-[40vw] max-w-[540px] max-h-[540px] rounded-full blur-[140px] opacity-45 dark:opacity-25 bg-gradient-to-tr from-sky-300 via-blue-300 to-transparent dark:from-sky-500 dark:via-indigo-500" />

      {/* Orb 4: Cyan / Emerald (Bottom Left/Center) */}
      <div className="absolute bottom-[4%] left-[14%] w-[48vw] h-[48vw] max-w-[640px] max-h-[640px] rounded-full blur-[145px] opacity-55 dark:opacity-30 bg-gradient-to-tr from-cyan-300 via-teal-200 to-transparent dark:from-cyan-500 dark:via-emerald-600" />
    </div>
  );
}
