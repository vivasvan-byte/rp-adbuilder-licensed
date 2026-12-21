import { straightQuotes } from '../adFormatting';
import { Check, Copy, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ActiveTemplateRecord } from '../types/adTypes';

const CATEGORY_FILTERS = ['All', 'Service', 'Discount', 'Work', 'Other'] as const;
type CategoryFilter = (typeof CATEGORY_FILTERS)[number];

const PAGE_SIZE = 60;

function matchesCategoryFilter(rawCategory: string, filter: CategoryFilter): boolean {
  if (filter === 'All') return true;
  const norm = rawCategory.trim().toLowerCase();
  if (filter === 'Service') return norm === 'service' || norm === 'services';
  return norm === filter.toLowerCase();
}

interface TemplatesPanelProps {
  templates: ActiveTemplateRecord[];
}

export function TemplatesPanel({ templates }: TemplatesPanelProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [groupFilter, setGroupFilter] = useState<string>('All');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const safeTemplates = useMemo(
    () => (Array.isArray(templates) ? templates.filter((t) => t && typeof t.text === 'string').map(t => ({ ...t, text: straightQuotes(t.text) })) : []),
    [templates]
  );

  const uniqueGroups = useMemo(() => {
    const groups = Array.from(new Set(safeTemplates.map((t) => t.group || 'Other'))).sort((a, b) =>
      a.localeCompare(b)
    );
    return ['All', ...groups];
  }, [safeTemplates]);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return safeTemplates.filter((t) => {
      const cat = t.category ?? '';
      const grp = t.group ?? '';
      const title = t.title ?? '';
      const text = t.text ?? '';
      if (!matchesCategoryFilter(cat, categoryFilter)) return false;
      if (groupFilter !== 'All' && grp !== groupFilter) return false;
      if (!q) return true;
      return (
        title.toLowerCase().includes(q) ||
        text.toLowerCase().includes(q) ||
        grp.toLowerCase().includes(q) ||
        cat.toLowerCase().includes(q)
      );
    });
  }, [safeTemplates, searchQuery, categoryFilter, groupFilter]);

  const displayed = useMemo(
    () => filteredTemplates.slice(0, visibleLimit),
    [filteredTemplates, visibleLimit]
  );

  const handleCopy = async (tpl: ActiveTemplateRecord) => {
    try {
      await navigator.clipboard.writeText(tpl.text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = tpl.text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(tpl.id);
    setTimeout(() => {
      setCopiedId((cur) => (cur === tpl.id ? null : cur));
    }, 1800);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">LifeInvader Active Templates</h2>
          <p className="text-xs text-zinc-400">
            Showing {filteredTemplates.length} of {templates.length} active templates
          </p>
        </div>

        {(searchQuery || categoryFilter !== 'All' || groupFilter !== 'All') && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setCategoryFilter('All');
              setGroupFilter('All');
              setVisibleLimit(PAGE_SIZE);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 bg-[#101114] px-2.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-zinc-600 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            Reset Filters
          </button>
        )}
      </div>

      {/* Search & Filter Controls */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="relative md:col-span-2">
          <label htmlFor="templates-search" className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Search Templates
          </label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-500" />
            <input
              id="templates-search"
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleLimit(PAGE_SIZE);
              }}
              placeholder="Search by business name, №, wording, or category..."
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] py-2 pl-9 pr-8 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear template search"
                onClick={() => setSearchQuery('')}
                className="absolute right-2 rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="templates-group-filter" className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Template Source / Sheet
          </label>
          <select
            id="templates-group-filter"
            value={groupFilter}
            onChange={(e) => {
              setGroupFilter(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
          >
            {uniqueGroups.map((g) => (
              <option key={g} value={g}>
                {g === 'All' ? 'All Sources' : g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter templates by category">
        {CATEGORY_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={categoryFilter === cat}
            onClick={() => {
              setCategoryFilter(cat);
              setVisibleLimit(PAGE_SIZE);
            }}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              categoryFilter === cat
                ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Template List */}
      {displayed.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-[#101114] p-6 text-center text-xs text-zinc-400">
          No active templates match the current search or category filters.
        </div>
      ) : (
        <div className="space-y-2.5">
          {displayed.map((tpl) => {
            const isCopied = copiedId === tpl.id;
            return (
              <div
                key={tpl.id}
                data-testid="template-card"
                className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-800/90 bg-[#101114]/80 p-3.5 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-semibold text-white">{tpl.title}</span>
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                      {tpl.group}
                    </span>
                    <span className="rounded border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#38BDF8]">
                      {tpl.category}
                    </span>
                    <span className="text-[10px] tabular-nums text-zinc-500">
                      {tpl.text.length} / 150 chars
                    </span>
                    {tpl.expiresOn && (
                      <span className="text-[10px] text-zinc-500">Exp: {tpl.expiresOn}</span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-zinc-200 select-all">{tpl.text}</p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopy(tpl)}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#101114] transition-colors hover:bg-sky-300"
                >
                  {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {isCopied ? 'Copied' : 'Copy Template'}
                </button>
              </div>
            );
          })}

          {filteredTemplates.length > displayed.length && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="rounded-lg border border-zinc-700 bg-[#101114] px-4 py-2 text-xs font-medium text-zinc-200 hover:border-[#38BDF8] hover:text-[#38BDF8]"
              >
                Show More ({filteredTemplates.length - displayed.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
