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
 * Recursively parses inline markdown formatting:
 * - [1], [2], [1, 2] citations (rendered as clickable badges)
 * - `code`
 * - [label](https://...) links
 * - ***bold italic*** / ___bold italic___
 * - **bold** / __bold__
 * - *italic* / _italic_
 * - ~~strikethrough~~
 */
function parseInlineContent(
  text: string,
  onJumpToCitation?: (idx: number) => void,
  keyPrefix = 'in'
): React.ReactNode[] {
  if (!text) return [];

  const tokenRegex =
    /(\[[\d,\s]+\]|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*\*[^*\n]+?\*\*\*|___[^_\n]+?___|\*\*[^*\n]+?\*\*|__[^_\n]+?__|(?<![*\w])\*(?:[^*\s]|[^*\s][^*\n]*?[^*\s])\*(?!\*)|(?<![_\w])_(?:[^_\s]|[^_\s][^_\n]*?[^_\s])_(?!_)|~~[^~\n]+?~~)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let tokenIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        <React.Fragment key={`${keyPrefix}-t-${tokenIdx++}`}>
          {text.slice(lastIndex, match.index)}
        </React.Fragment>
      );
    }

    const part = match[0];
    const k = `${keyPrefix}-${tokenIdx++}`;

    // 1. Citation badge [1] or [1, 2]
    const citationMatch = part.match(/^\[([\d,\s]+)\]$/);
    if (citationMatch) {
      const numbers = citationMatch[1]
        .split(',')
        .map((n) => parseInt(n.trim(), 10))
        .filter((n) => !isNaN(n));

      nodes.push(
        <span key={`${k}-cite`} className="inline-flex items-center gap-0.5 mx-0.5 align-baseline">
          {numbers.map((num) => (
            <button
              key={`${k}-num-${num}`}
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
    } else if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      // 2. Inline code `code`
      nodes.push(
        <code
          key={`${k}-code`}
          className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800/80 text-xs font-mono text-slate-900 dark:text-slate-200"
        >
          {part.slice(1, -1)}
        </code>
      );
    } else if (part.startsWith('[') && part.includes('](') && part.endsWith(')')) {
      // 3. Markdown link [label](url)
      const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      if (linkMatch) {
        nodes.push(
          <a
            key={`${k}-link`}
            href={linkMatch[2]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-blue-400 underline decoration-blue-500/40 underline-offset-2 hover:decoration-blue-500"
          >
            {parseInlineContent(linkMatch[1], onJumpToCitation, `${k}-lnk`)}
          </a>
        );
      } else {
        nodes.push(<React.Fragment key={`${k}-raw`}>{part}</React.Fragment>);
      }
    } else if (
      (part.startsWith('***') && part.endsWith('***') && part.length >= 7) ||
      (part.startsWith('___') && part.endsWith('___') && part.length >= 7)
    ) {
      // 4. Bold + Italic ***text***
      nodes.push(
        <strong key={`${k}-bi`} className="font-semibold italic text-slate-900 dark:text-slate-100">
          {parseInlineContent(part.slice(3, -3), onJumpToCitation, `${k}-bi`)}
        </strong>
      );
    } else if (
      (part.startsWith('**') && part.endsWith('**') && part.length >= 5) ||
      (part.startsWith('__') && part.endsWith('__') && part.length >= 5)
    ) {
      // 5. Bold **text**
      nodes.push(
        <strong key={`${k}-b`} className="font-semibold text-slate-900 dark:text-slate-100">
          {parseInlineContent(part.slice(2, -2), onJumpToCitation, `${k}-b`)}
        </strong>
      );
    } else if (
      (part.startsWith('*') && part.endsWith('*') && part.length >= 3) ||
      (part.startsWith('_') && part.endsWith('_') && part.length >= 3)
    ) {
      // 6. Italic *text* or _text_
      nodes.push(
        <em key={`${k}-i`} className="italic text-slate-900 dark:text-slate-100">
          {parseInlineContent(part.slice(1, -1), onJumpToCitation, `${k}-i`)}
        </em>
      );
    } else if (part.startsWith('~~') && part.endsWith('~~') && part.length >= 5) {
      // 7. Strikethrough ~~text~~
      nodes.push(
        <del key={`${k}-del`} className="line-through opacity-75">
          {parseInlineContent(part.slice(2, -2), onJumpToCitation, `${k}-del`)}
        </del>
      );
    } else {
      nodes.push(<React.Fragment key={`${k}-other`}>{part}</React.Fragment>);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(
      <React.Fragment key={`${keyPrefix}-tail`}>{text.slice(lastIndex)}</React.Fragment>
    );
  }

  return nodes;
}

/**
 * Normalizes markdown text:
 * - Converts run-on inline bullets onto separate lines
 * - Removes extra whitespace before punctuation following citation brackets (e.g., "[1] ." -> "[1].")
 * - Preserves paragraphs and line breaks
 */
function normalizeMarkdownText(raw: string): string {
  if (!raw) return '';

  return raw
    .replace(/\r\n/g, '\n')
    .replace(/(\[\d+(?:,\s*\d+)*\])\s+([.,;:!?])/g, '$1$2')
    .replace(/([.:!?])\s*\*\s+(?=\*\*|[A-Z])/g, '$1\n\n* ')
    .replace(/\]\s*\.\s*\*\s+/g, '].\n\n* ')
    .trim();
}

/**
 * Rich typography renderer for Gemini AI Research Synthesis output.
 * Renders headings, paragraphs, ordered/unordered lists, blockquotes, bold/italic text, and citation badges.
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

        // 1. Heading #, ##, ###, ####
        const headingMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
        if (headingMatch) {
          return (
            <h4
              key={`h-${bIdx}`}
              className="text-xs sm:text-sm font-bold tracking-wide text-slate-900 dark:text-slate-100 pt-2 pb-1 border-b border-slate-200/50 dark:border-white/10"
            >
              {parseInlineContent(headingMatch[2], onJumpToCitation, `h-${bIdx}`)}
            </h4>
          );
        }

        // 2. Blockquote > ...
        if (trimmed.startsWith('> ')) {
          const quoteText = trimmed
            .split('\n')
            .map((l) => l.replace(/^>\s?/, ''))
            .join(' ');
          return (
            <blockquote
              key={`q-${bIdx}`}
              className="pl-3.5 py-1 border-l-2 border-blue-500/50 text-xs sm:text-sm italic text-slate-700 dark:text-slate-300"
            >
              {parseInlineContent(quoteText, onJumpToCitation, `q-${bIdx}`)}
            </blockquote>
          );
        }

        const lines = trimmed.split(/\n/);

        // 3. Unordered list (*, -, •)
        if (lines.some((l) => /^\s*[\*\-•]\s+/.test(l))) {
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
                        {parseInlineContent(bulletMatch[1], onJumpToCitation, `li-${bIdx}-${lIdx}`)}
                      </div>
                    </li>
                  );
                }

                return (
                  <p key={`lp-${lIdx}`} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {parseInlineContent(lineTrimmed, onJumpToCitation, `lp-${bIdx}-${lIdx}`)}
                  </p>
                );
              })}
            </ul>
          );
        }

        // 4. Ordered list (1., 2., ...)
        if (lines.some((l) => /^\s*\d+\.\s+/.test(l))) {
          return (
            <ol key={`ol-${bIdx}`} className="space-y-1.5 pl-1 my-1.5">
              {lines.map((line, lIdx) => {
                const lineTrimmed = line.trim();
                const numMatch = lineTrimmed.match(/^(\d+)\.\s+(.*)$/);
                if (numMatch) {
                  return (
                    <li key={`oli-${lIdx}`} className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <span className="text-[11px] font-mono font-bold text-blue-600 dark:text-blue-400 mt-0.5 shrink-0">
                        {numMatch[1]}.
                      </span>
                      <div className="leading-relaxed text-slate-800 dark:text-slate-200">
                        {parseInlineContent(numMatch[2], onJumpToCitation, `oli-${bIdx}-${lIdx}`)}
                      </div>
                    </li>
                  );
                }

                return (
                  <p key={`olp-${lIdx}`} className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {parseInlineContent(lineTrimmed, onJumpToCitation, `olp-${bIdx}-${lIdx}`)}
                  </p>
                );
              })}
            </ol>
          );
        }

        // 5. Regular paragraph (join single newlines cleanly)
        const paragraphText = lines.map((l) => l.trim()).join(' ');
        return (
          <p key={`p-${bIdx}`} className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
            {parseInlineContent(paragraphText, onJumpToCitation, `p-${bIdx}`)}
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
