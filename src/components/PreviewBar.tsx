import { straightQuotes } from '../adFormatting';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { EngineResult } from '../types/adTypes';

interface PreviewBarProps {
  result: EngineResult;
  onClearAll: () => void;
}

export function PreviewBar({ result, onClearAll }: PreviewBarProps) {
  const text = straightQuotes(result.text);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      aria-label="Live advertisement preview"
      className="rounded-xl border border-zinc-800/90 bg-[#191B20] p-4 shadow-sm"
    >
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Live Advertisement Preview
        </span>
        <span
          data-testid="char-counter"
          className="rounded-md bg-zinc-800/90 px-2 py-0.5 text-xs font-medium tabular-nums text-zinc-300"
        >
          {text.length} / 150 chars
        </span>
      </div>

      <div
        data-testid="ad-preview"
        className="min-h-[64px] rounded-lg border border-zinc-800 bg-[#101114] px-3.5 py-3 text-sm leading-relaxed text-zinc-100 select-all"
      >
        {text ? (
          text
        ) : (
          <span className="text-zinc-500">Your formatted LifeInvader advertisement will appear here.</span>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#101114] px-3.5 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Clear All
        </button>

        <button
          type="button"
          disabled={!text}
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-4 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied AD' : 'Copy AD'}
        </button>
      </div>
    </section>
  );
}
