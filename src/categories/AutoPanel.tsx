import { useMemo } from 'react';
import { SearchableSelect, SearchableOption } from '../components/SearchableSelect';
import {
  AutoAction,
  AutoCategory,
  AutoConfig,
  AutoState,
  GenericVehicleType,
  ProtectedCatalog,
} from '../types/adTypes';

interface AutoPanelProps {
  state: AutoState;
  catalog: ProtectedCatalog;
  onChange: (next: AutoState) => void;
}

const CATEGORIES: Array<{ id: AutoCategory; label: string }> = [
  { id: 'car', label: 'Cars' },
  { id: 'motorcycle', label: 'Motorcycles' },
  { id: 'boat', label: 'Boats' },
  { id: 'plane', label: 'Planes' },
  { id: 'helicopter', label: 'Helicopters' },
];

const ACTIONS: Array<{ id: AutoAction; label: string }> = [
  { id: 'selling', label: 'Selling' },
  { id: 'buying', label: 'Buying' },
  { id: 'trading', label: 'Trading' },
  { id: 'selling_or_trading', label: 'Selling or trading' },
];

const GENERIC_BY_CAT: Record<AutoCategory, GenericVehicleType[]> = {
  car: ['car', 'electric car'],
  motorcycle: ['motorcycle', 'motorbike', 'bike'],
  boat: ['boat'],
  plane: ['plane'],
  helicopter: ['helicopter'],
};

export function AutoPanel({ state, catalog, onChange }: AutoPanelProps) {
  const patch = (partial: Partial<AutoState>) => onChange({ ...state, ...partial });
  const isTrade = state.action === 'trading' || state.action === 'selling_or_trading';

  const allVehicles = useMemo(
    () => [
      ...catalog.vehicles.cars.map((v) => ({ ...v, category: 'car' as const })),
      ...catalog.vehicles.motorcycles.map((v) => ({ ...v, category: 'motorcycle' as const })),
      ...catalog.vehicles.boats.map((v) => ({ ...v, category: 'boat' as const })),
      ...catalog.vehicles.planes.map((v) => ({ ...v, category: 'plane' as const })),
      ...catalog.vehicles.helicopters.map((v) => ({ ...v, category: 'helicopter' as const })),
    ],
    [catalog]
  );

  const aliasMap = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const a of catalog.vehicleAliases.aliases) {
      const existing = map.get(a.newName) ?? [];
      existing.push(a.oldName);
      map.set(a.newName, existing);
    }
    return map;
  }, [catalog]);

  const resolveFromCatalog = (input: string) => {
    const clean = input.trim().toLowerCase();
    if (!clean) return null;
    const direct = allVehicles.find((v) => v.name.toLowerCase() === clean);
    if (direct) return direct;
    const alias = catalog.vehicleAliases.aliases.find((a) => a.oldName.toLowerCase() === clean);
    if (alias) {
      return allVehicles.find((v) => v.name.toLowerCase() === alias.newName.toLowerCase()) ?? null;
    }
    return null;
  };

  const primaryOptions: SearchableOption[] = useMemo(() => {
    return allVehicles
      .filter((v) => v.category === state.vehicleCategory)
      .map((v) => ({
        value: v.name,
        label: v.name,
        meta: v.stateValue ? `State: ${v.stateValue}` : undefined,
        searchTerms: aliasMap.get(v.name),
      }));
  }, [allVehicles, state.vehicleCategory, aliasMap]);

  const secondaryOptions: SearchableOption[] = useMemo(() => {
    return allVehicles
      .filter((v) =>
        state.secondVehicleCategory === 'any' ? true : v.category === state.secondVehicleCategory
      )
      .map((v) => ({
        value: v.name,
        label: v.name,
        badge: v.category,
        meta: v.stateValue ? `State: ${v.stateValue}` : undefined,
        searchTerms: aliasMap.get(v.name),
      }));
  }, [allVehicles, state.secondVehicleCategory, aliasMap]);

  const primaryRecord = useMemo(
    () => resolveFromCatalog(state.selectedVehicle || state.vehicleQuery),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.selectedVehicle, state.vehicleQuery, allVehicles, catalog]
  );

  const secondaryRecord = useMemo(
    () => resolveFromCatalog(state.secondVehicle || state.secondVehicleQuery),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state.secondVehicle, state.secondVehicleQuery, allVehicles, catalog]
  );

  return (
    <div className="space-y-4">
      {/* Vehicle Category & Action */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Vehicle Type
          </span>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  patch({
                    vehicleCategory: cat.id,
                    selectedVehicle: '',
                    vehicleQuery: '',
                    genericFallback: GENERIC_BY_CAT[cat.id][0],
                  })
                }
                className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                  state.vehicleCategory === cat.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Action
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {ACTIONS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => patch({ action: a.id })}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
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
      </div>

      {/* Primary Vehicle Search + Generic Fallback */}
      <div className="grid gap-3 md:grid-cols-3">
        <div className="md:col-span-2">
          <SearchableSelect
            id="auto-primary-vehicle"
            label="Primary Vehicle (Supports Legacy & Official Names)"
            placeholder={`Search ${state.vehicleCategory} (e.g. Ubermacht M5, Albany Escalade, Buzzard)...`}
            value={state.selectedVehicle}
            options={primaryOptions}
            allowCustomQuery
            onQueryChange={(q) => patch({ vehicleQuery: q })}
            onChange={(val) => patch({ selectedVehicle: val, vehicleQuery: '' })}
            helperText={
              primaryRecord
                ? `Official: “${primaryRecord.name}”${
                    primaryRecord.stateValue
                      ? ` • State Value Reference: ${primaryRecord.stateValue} (reference only)`
                      : ' • State Value: Not listed'
                  }`
                : 'Leave empty to advertise a generic vehicle (e.g. "Selling a car").'
            }
          />
        </div>

        <div>
          <label
            htmlFor="auto-generic-fallback"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Generic Type (When Unselected)
          </label>
          <select
            id="auto-generic-fallback"
            value={state.genericFallback}
            disabled={Boolean(state.selectedVehicle || state.vehicleQuery)}
            onChange={(e) => patch({ genericFallback: e.target.value as GenericVehicleType })}
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8] disabled:opacity-50"
          >
            {GENERIC_BY_CAT[state.vehicleCategory].map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Secondary Vehicle for Trading */}
      {isTrade && (
        <div className="rounded-xl border border-zinc-800/80 bg-[#101114]/60 p-3">
          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-2">
              <SearchableSelect
                id="auto-second-vehicle"
                label="Trading For (Second Vehicle)"
                placeholder="Search target vehicle (e.g. Grotti Itali 458)..."
                value={state.secondVehicle}
                options={secondaryOptions}
                allowCustomQuery
                onQueryChange={(q) => patch({ secondVehicleQuery: q })}
                onChange={(val) => patch({ secondVehicle: val, secondVehicleQuery: '' })}
                helperText={
                  secondaryRecord?.stateValue
                    ? `Target State Value Reference: ${secondaryRecord.stateValue}`
                    : undefined
                }
              />
            </div>

            <div>
              <label
                htmlFor="auto-second-generic"
                className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
              >
                Or Generic Trade Target
              </label>
              <select
                id="auto-second-generic"
                value={state.secondGenericFallback}
                disabled={Boolean(state.secondVehicle || state.secondVehicleQuery)}
                onChange={(e) =>
                  patch({ secondGenericFallback: e.target.value as GenericVehicleType | '' })
                }
                className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8] disabled:opacity-50"
              >
                <option value="">None</option>
                <option value="car">a car</option>
                <option value="electric car">an electric car</option>
                <option value="motorcycle">a motorcycle</option>
                <option value="boat">a boat</option>
                <option value="plane">a plane</option>
                <option value="helicopter">a helicopter</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Configuration & Upgrades */}
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Chip Tuning Configuration
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'none', label: 'None' },
                { id: 'full', label: 'Full configuration' },
                { id: 'partial', label: 'Partial configuration' },
              ] as Array<{ id: AutoConfig; label: string }>
            ).map((cfg) => (
              <button
                key={cfg.id}
                type="button"
                onClick={() => patch({ config: cfg.id })}
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                  state.config === cfg.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {cfg.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Upgrades & Extras (Policy Order Applied)
          </span>
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'visualUpgrades', label: 'Visual upgrades' },
              { key: 'insurance', label: 'Insurance' },
              { key: 'tuningParts', label: 'Tuning parts' },
              { key: 'turboKit', label: 'Turbo kit' },
              { key: 'driftKit', label: 'Drift kit' },
            ].map((u) => {
              const checked = Boolean(state[u.key as keyof AutoState]);
              return (
                <label
                  key={u.key}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    checked
                      ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                      : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => patch({ [u.key]: e.target.checked } as Partial<AutoState>)}
                    className="sr-only"
                  />
                  {u.label}
                </label>
              );
            })}
          </div>
        </div>
      </div>

      {/* Price / Budget */}
      {state.action !== 'trading' && (
        <div className="max-w-sm">
          <label
            htmlFor="auto-price"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            {state.action === 'buying' ? 'Budget' : 'Price'}
          </label>
          <input
            id="auto-price"
            type="text"
            value={state.priceInput}
            onChange={(e) => patch({ priceInput: e.target.value })}
            placeholder="e.g. 2.5m, 500k (empty = Negotiable)"
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>
      )}
    </div>
  );
}
