import { useMemo } from 'react';
import { SearchableSelect, SearchableOption } from '../components/SearchableSelect';
import {
  BusinessAction,
  BusinessState,
  PlantationBeds,
  PlantationSeed,
  ProtectedCatalog,
} from '../types/adTypes';

interface BusinessPanelProps {
  state: BusinessState;
  catalog: ProtectedCatalog;
  onChange: (next: BusinessState) => void;
}

export function BusinessPanel({ state, catalog, onChange }: BusinessPanelProps) {
  const patch = (partial: Partial<BusinessState>) => onChange({ ...state, ...partial });

  const businessOptions: SearchableOption[] = useMemo(() => {
    const generic: SearchableOption[] = catalog.businesses.genericTypes.map((g) => ({
      value: g.id,
      label: g.label,
      badge: 'Generic',
    }));
    const official: SearchableOption[] = catalog.businesses.officialTypes.map((b) => ({
      value: b.name,
      label: b.name,
      searchTerms: b.aliases,
    }));
    return [...generic, ...official];
  }, [catalog]);

  const locationOptions: SearchableOption[] = useMemo(
    () =>
      (catalog.locations?.locations ?? [])
        .filter((loc) => Array.isArray(loc?.allowedCategories) && loc.allowedCategories.includes('business'))
        .map((loc) => ({
          value: loc.name,
          label: loc.name,
          badge: Array.isArray(loc.prepositions) ? loc.prepositions.join('/') : '',
        })),
    [catalog]
  );

  const PLANTATION_BEDS = catalog.businesses.plantationBeds;
  const PLANTATION_SEEDS = catalog.businesses.plantationSeeds;

  const isPlantation = state.businessType === 'Plantation';

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Action (Max 1 Business, No Trading)
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'selling', label: 'Selling' },
                { id: 'buying', label: 'Buying' },
              ] as Array<{ id: BusinessAction; label: string }>
            ).map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => patch({ action: a.id })}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  state.action === a.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <SearchableSelect
            id="business-type"
            label="Business Type (Official Capitalization)"
            placeholder="Search business (e.g. 24/7 Store, Burger Shop, Plantation)..."
            value={state.businessType}
            options={businessOptions}
            onChange={(val) => patch({ businessType: val || 'private_business' })}
          />
        </div>
      </div>

      {isPlantation && (
        <div className="grid gap-3 rounded-xl border border-zinc-800/80 bg-[#101114]/60 p-3 sm:grid-cols-2">
          <div>
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
              Plantation Bed Count
            </span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => patch({ plantationBeds: '' })}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  state.plantationBeds === ''
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                Any
              </button>
              {PLANTATION_BEDS.map((beds) => (
                <button
                  key={beds}
                  type="button"
                  onClick={() => patch({ plantationBeds: String(beds) as PlantationBeds })}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                    state.plantationBeds === String(beds)
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                      : 'border-zinc-800 bg-[#101114] text-zinc-300'
                  }`}
                >
                  {beds}-Bed
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="plantation-seed"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Plantation Seed Type
            </label>
            <select
              id="plantation-seed"
              value={state.plantationSeed}
              onChange={(e) => patch({ plantationSeed: e.target.value as PlantationSeed })}
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
            >
              <option value="">Unspecified</option>
              {PLANTATION_SEEDS.map((seed) => (
                <option key={seed} value={seed}>
                  {seed}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-4">
        <div>
          <label
            htmlFor="business-num"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Business № (Optional)
          </label>
          <input
            id="business-num"
            type="text"
            inputMode="numeric"
            value={state.businessNumber}
            onChange={(e) => patch({ businessNumber: e.target.value })}
            placeholder="e.g. 27"
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Preposition
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(['in', 'near'] as const).map((prep) => (
              <button
                key={prep}
                type="button"
                onClick={() => patch({ locationPreposition: prep })}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  state.locationPreposition === prep
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                {prep}
              </button>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2">
          <SearchableSelect
            id="business-location"
            label="Location (Optional)"
            placeholder="Search location (e.g. Sandy Shores, airport, mall)..."
            value={state.locationName}
            options={locationOptions}
            onChange={(val) => patch({ locationName: val })}
          />
        </div>
      </div>

      <div className="max-w-sm">
        <label
          htmlFor="business-price"
          className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
        >
          {state.action === 'buying' ? 'Budget' : 'Price'}
        </label>
        <input
          id="business-price"
          type="text"
          value={state.priceInput}
          onChange={(e) => patch({ priceInput: e.target.value })}
          placeholder="e.g. 60m, 1.5b (empty = Negotiable)"
          className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
        />
      </div>
    </div>
  );
}
