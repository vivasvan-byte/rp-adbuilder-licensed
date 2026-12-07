import { useMemo } from 'react';
import { SearchableSelect, SearchableOption } from '../components/SearchableSelect';
import {
  ProtectedCatalog,
  SalaryUnit,
  WorkAction,
  WorkCategoryMode,
  WorkState,
} from '../types/adTypes';

interface WorkPanelProps {
  state: WorkState;
  catalog: ProtectedCatalog;
  onChange: (next: WorkState) => void;
}

export function WorkPanel({ state, catalog, onChange }: WorkPanelProps) {
  const patch = (partial: Partial<WorkState>) => onChange({ ...state, ...partial });
  const CONSTRUCTION_ROLES = catalog.jobs.constructionRoles;
  const CONSTRUCTION_SITES = catalog.jobs.constructionSites;
  const GENERAL_JOBS = catalog.jobs.generalJobs;

  const generalJobOptions: SearchableOption[] = useMemo(() => {
    const roleJobs: SearchableOption[] = CONSTRUCTION_ROLES.filter((r) => !r.isGeneric).map((r) => ({
      value: r.name,
      label: r.name,
      badge: 'Role',
      searchTerms: r.aliases,
    }));
    const otherJobs: SearchableOption[] = GENERAL_JOBS.map((j) => ({
      value: j.name,
      label: j.name,
      searchTerms: j.aliases,
    }));
    return [...roleJobs, ...otherJobs];
  }, [CONSTRUCTION_ROLES, GENERAL_JOBS]);

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Action (Max 1 Work Per AD)
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'hiring', label: 'Hiring' },
                { id: 'looking_for_job', label: 'Looking for a job' },
              ] as Array<{ id: WorkAction; label: string }>
            ).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => patch({ action: a.id })}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  state.action === a.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Work Category
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {(
              [
                { id: 'general', label: 'Permitted Job' },
                { id: 'construction', label: 'Construction Site' },
                { id: 'solar_panel', label: 'Solar Panel' },
                { id: 'generic_job', label: 'General' },
              ] as Array<{ id: WorkCategoryMode; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => patch({ mode: m.id })}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  state.mode === m.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {state.mode === 'general' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <SearchableSelect
              id="work-job-select"
              label="Permitted Job"
              placeholder="Search permitted jobs (e.g. driver, DJ, lawyer, bodyguard)..."
              value={state.jobName}
              options={generalJobOptions}
              allowCustomQuery
              onChange={(val) => patch({ jobName: val })}
            />
          </div>

          {state.action === 'hiring' && state.jobName === 'collector' && (
            <div className="flex items-end">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-xs text-zinc-200">
                <input
                  type="checkbox"
                  checked={state.useCollectorJobFormat}
                  onChange={(e) => patch({ useCollectorJobFormat: e.target.checked })}
                  className="accent-[#38BDF8]"
                />
                “workers for collector job”
              </label>
            </div>
          )}
        </div>
      )}

      {state.mode === 'construction' && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="work-construction-role"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Construction Site Role (5 Permitted + Generic)
            </label>
            <select
              id="work-construction-role"
              value={state.constructionRole}
              onChange={(e) => patch({ constructionRole: e.target.value })}
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
            >
              {CONSTRUCTION_ROLES.map((r) => (
                <option key={r.name} value={r.name}>
                  {r.name}
                  {r.aliases.length > 0 ? ` (replaces ${r.aliases.join(', ')})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="work-site-number"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Construction Site № (Auto Location)
            </label>
            <select
              id="work-site-number"
              value={state.constructionSiteNumber}
              onChange={(e) =>
                patch({
                  constructionSiteNumber: e.target.value as WorkState['constructionSiteNumber'],
                })
              }
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
            >
              <option value="">Unspecified construction site</option>
              {CONSTRUCTION_SITES.map((s) => (
                <option key={s.number} value={String(s.number)}>
                  Site №{s.number} ({s.locationPhrase})
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Experience, Worker Count, Salary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="work-exp"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Years of Experience
          </label>
          <input
            id="work-exp"
            type="text"
            inputMode="numeric"
            value={state.yearsOfExperience}
            onChange={(e) => patch({ yearsOfExperience: e.target.value })}
            placeholder="e.g. 3 (instead of level)"
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>

        {state.action === 'hiring' && (state.mode === 'general' || state.mode === 'construction') && (
          <div>
            <label
              htmlFor="work-count"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Worker Count / Plural
            </label>
            <div className="flex items-center gap-2">
              <input
                id="work-count"
                type="text"
                inputMode="numeric"
                value={state.workerCount}
                onChange={(e) => patch({ workerCount: e.target.value })}
                placeholder="1"
                className="w-20 rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={state.pluralWorkers}
                  onChange={(e) => patch({ pluralWorkers: e.target.checked })}
                  className="accent-[#38BDF8]"
                />
                Plural
              </label>
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="work-salary"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Salary
          </label>
          <input
            id="work-salary"
            type="text"
            value={state.salaryInput}
            onChange={(e) => patch({ salaryInput: e.target.value })}
            placeholder="e.g. 10k, 100k (Negotiable)"
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Salary Period
          </span>
          <div className="grid grid-cols-3 gap-1">
            {(
              [
                { id: 'none', label: 'Flat' },
                { id: 'per_hour', label: 'Per hour' },
                { id: 'per_day', label: 'Per day' },
              ] as Array<{ id: SalaryUnit; label: string }>
            ).map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => patch({ salaryUnit: u.id })}
                className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                  state.salaryUnit === u.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
