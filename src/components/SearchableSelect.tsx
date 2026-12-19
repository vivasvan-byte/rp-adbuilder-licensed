import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

export interface SearchableOption {
  value: string;
  label: string;
  meta?: string;
  badge?: string;
  searchTerms?: string[];
}

interface SearchableSelectProps {
  id?: string;
  label: string;
  placeholder?: string;
  value: string;
  options: SearchableOption[];
  onChange: (value: string, matchedAlias?: string) => void;
  onQueryChange?: (query: string) => void;
  allowCustomQuery?: boolean;
  helperText?: string;
}

export function SearchableSelect({
  id,
  label,
  placeholder = 'Search...',
  value,
  options,
  onChange,
  onQueryChange,
  allowCustomQuery = false,
  helperText,
}: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((o) => o.value === value),
    [options, value]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 60);

    const exactOrPrefix: SearchableOption[] = [];
    const substring: SearchableOption[] = [];

    for (const opt of options) {
      const labelLow = opt.label.toLowerCase();
      const termsMatch = opt.searchTerms?.some((t) => t.toLowerCase().includes(q));
      if (labelLow.startsWith(q)) {
        exactOrPrefix.push(opt);
      } else if (labelLow.includes(q) || termsMatch) {
        substring.push(opt);
      }
    }
    return [...exactOrPrefix, ...substring].slice(0, 60);
  }, [options, query]);

  const handleSelect = (opt: SearchableOption) => {
    const matchedAlias =
      query.trim() && opt.searchTerms
        ? opt.searchTerms.find((t) => t.toLowerCase().includes(query.trim().toLowerCase()))
        : undefined;
    setQuery('');
    setOpen(false);
    onChange(opt.value, matchedAlias);
  };

  const displayValue = open ? query : selectedOption?.label ?? value;

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
      >
        {label}
      </label>
      <div className="relative flex items-center">
        <Search className="pointer-events-none absolute left-3 h-4 w-4 text-zinc-500" />
        <input
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          value={displayValue}
          placeholder={placeholder}
          onFocus={() => {
            setOpen(true);
            setActiveIndex(0);
          }}
          onChange={(e) => {
            const next = e.target.value;
            setQuery(next);
            setOpen(true);
            setActiveIndex(0);
            onQueryChange?.(next);
            if (allowCustomQuery && next === '') {
              onChange('');
            }
          }}
          onKeyDown={(e) => {
            if (!open) {
              if (e.key === 'ArrowDown' || e.key === 'Enter') {
                setOpen(true);
              }
              return;
            }
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
            } else if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) => Math.max(0, prev - 1));
            } else if (e.key === 'Enter' && filtered[activeIndex]) {
              e.preventDefault();
              handleSelect(filtered[activeIndex]);
            } else if (e.key === 'Escape') {
              setOpen(false);
              setQuery('');
            }
          }}
          className="w-full rounded-lg border border-zinc-800 bg-[#101114] py-2 pl-9 pr-14 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition-colors focus:border-[#38BDF8]"
        />
        {(value || query) && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => {
              setQuery('');
              setOpen(false);
              onChange('');
            }}
            className="absolute right-8 rounded p-1 text-zinc-500 hover:bg-zinc-800 hover:text-zinc-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Toggle ${label}`}
          onClick={() => setOpen((o) => !o)}
          className="absolute right-2 rounded p-1 text-zinc-500 hover:text-zinc-300"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      </div>
      {helperText && <p className="mt-1 text-xs text-zinc-500">{helperText}</p>}

      {open && (
        <ul
          role="listbox"
          className="absolute z-40 mt-1.5 max-h-64 w-full overflow-y-auto rounded-lg border border-zinc-800 bg-[#191B20] py-1 shadow-xl"
        >
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-xs text-zinc-500">No matches found</li>
          ) : (
            filtered.map((opt, idx) => (
              <li
                key={`${opt.value}-${idx}`}
                role="option"
                aria-selected={opt.value === value}
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(opt);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${
                  idx === activeIndex
                    ? 'bg-[#38BDF8]/15 text-white'
                    : opt.value === value
                    ? 'bg-zinc-800/70 text-[#38BDF8]'
                    : 'text-zinc-200 hover:bg-zinc-800/50'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate font-medium">{opt.label}</div>
                  {opt.searchTerms && query.trim() && !opt.label.toLowerCase().includes(query.trim().toLowerCase()) && (
                    <div className="truncate text-xs text-amber-400">
                      Legacy match:{' '}
                      {opt.searchTerms.find((t) =>
                        t.toLowerCase().includes(query.trim().toLowerCase())
                      )}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {opt.meta && <span className="text-xs text-zinc-400">{opt.meta}</span>}
                  {opt.badge && (
                    <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-300">
                      {opt.badge}
                    </span>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
