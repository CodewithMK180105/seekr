'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface MarkdownSynthesisProps {
  content: string;
  isTyping?: boolean;
  onJumpToCitation?: (citationIndex: number) => void;
  className?: string;
}

/**
 * Parses inline formatting:
 * - **bold text**
 * - `code`
 * - [1], [2], [1, 2] citations (rendered as clickable badges)
 */
function parseInlineContent(
  text: string,
  onJumpToCitation?: (idx: number) => void
): React.ReactNode[] {
  // Pattern matching citations [1], [1, 2], **bold**, and `code`
  const tokenRegex = /(\[[\d,\s]+\]|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, i) => {
    if (!part) return null;

    // 1. Citation badge [1] or [1, 2]
    const citationMatch = part.match(/^\[([\d,\s]+)\]$/);
    if (citationMatch) {
      const numbers = citationMatch[1]
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !isNaN(n));

      return (
        <span key={`cite-${i}`} className="inline-flex items-center gap-0.5 mx-0.5 align-baseline">
          {numbers.map((num) => (
            <button
              key={`num-${num}`}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onJumpToCitation?.(num);
              }}
              className="inline-flex items-center px-1.5 py-0.5 text-[11px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 active:scale-95 border border-blue-500/30 rounded-md cursor-pointer transition-all leading-none shadow-xs"
              title={`Jump to verified source [${num}]`}
            >
              [{num}]
            </button>
          ))}
        </span>
      );
    }

    // 2. Bold text **text**
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      const inner = part.slice(2, -2);
      return (
        <strong key={`bold-${i}`} className="font-semibold text-slate-900 dark:text-slate-100">
          {inner}
        </strong>
      );
    }

    // 3. Inline code `code`
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      const inner = part.slice(1, -1);
      return (
        <code
          key={`code-${i}`}
          className="px-1.5 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800 text-xs font-mono text-slate-900 dark:text-slate-200"
        >
          {inner}
        </code>
      );
    }

    // 4. Plain text
    return <span key={`text-${i}`}>{part}</span>;
  });
}

/**
 * Normalizes text so that run-on markdown bullets and bold headers are separated onto new lines.
 * Handles cases like: "details about CleverTap: * **Overview:** ... * **Leadership:** ..."
 */
function normalizeMarkdownText(raw: string): string {
  if (!raw) return '';

  return (
    raw
      // Normalize inline bullet lists like: "something: * **Overview:**" or ". * **Title:**"
      .replace(/([.:!?])\s*\*\s+(?=\*\*|[A-Z])/g, '$1\n\n* ')
      // Normalize inline list items: " [1]. * " -> " [1].\n\n* "
      .replace(/\]\s*\.\s*\*\s+/g, '].\n\n* ')
      // Normalize multi-newlines
      .replace(/\r\n/g, '\n')
      .trim()
  );
}

/**
 * Rich typography renderer for Gemini AI Research Synthesis output.
 * Renders paragraphs, bullet lists, bold category headers, and interactive citation badges.
 */
export function MarkdownSynthesis({
  content,
  isTyping = false,
  onJumpToCitation,
  className,
}: MarkdownSynthesisProps) {
  const normalized = React.useMemo(() => normalizeMarkdownText(content), [content]);

  const blocks = React.useMemo(() => {
    if (!normalized) return [];
    return normalized.split(/\n\s*\n/).filter((b) => b.trim().length > 0);
  }, [normalized]);

  if (!content) return null;

  return (
    <div
      className={cn(
        'text-sm text-slate-800 dark:text-slate-200 leading-relaxed font-sans space-y-2.5',
        className
      )}
    >
      {blocks.map((block, bIdx) => {
        const trimmed = block.trim();

        // 1. Heading ### or ##
        if (trimmed.startsWith('### ') || trimmed.startsWith('## ')) {
          const headingText = trimmed.replace(/^#{2,3}\s+/, '');
          return (
            <h4
              key={`h-${bIdx}`}
              className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 pt-2 pb-0.5 border-b border-slate-200/50 dark:border-white/5"
            >
              {parseInlineContent(headingText, onJumpToCitation)}
            </h4>
          );
        }

        // 2. Check if block contains lines of list items (* or -)
        const lines = trimmed.split(/\n/);
        const isListBlock = lines.some((l) => /^\s*[\*\-•]\s+/.test(l));

        if (isListBlock) {
          return (
            <ul key={`ul-${bIdx}`} className="space-y-1.5 pl-1 my-1.5">
              {lines.map((line, lIdx) => {
                const lineTrimmed = line.trim();
                const bulletMatch = lineTrimmed.match(/^[\*\-•]\s+(.*)$/);

                if (bulletMatch) {
                  return (
                    <li key={`li-${lIdx}`} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-2 shrink-0" />
                      <div className="leading-relaxed text-slate-800 dark:text-slate-200">
                        {parseInlineContent(bulletMatch[1], onJumpToCitation)}
                      </div>
                    </li>
                  );
                }

                // If non-bullet line inside list block, render as sub-text
                return (
                  <p key={`lp-${lIdx}`} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {parseInlineContent(lineTrimmed, onJumpToCitation)}
                  </p>
                );
              })}
            </ul>
          );
        }

        // 3. Regular paragraph
        return (
          <p key={`p-${bIdx}`} className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {parseInlineContent(trimmed, onJumpToCitation)}
          </p>
        );
      })}

      {/* Blinking streaming cursor */}
      {isTyping && (
        <span className="inline-block w-1.5 h-4 ml-1 bg-blue-600 dark:bg-blue-400 animate-pulse align-middle" />
      )}
    </div>
  );
}
