import { useMemo } from 'react';
import { SearchableSelect, SearchableOption } from '../components/SearchableSelect';
import {
  FamilyTier,
  GarageSpaces,
  PropertyType,
  ProtectedCatalog,
  RealEstateAction,
  RealEstateState,
  RentDurationType,
  ViewOption,
  WarehouseSpaces,
} from '../types/adTypes';

interface RealEstatePanelProps {
  state: RealEstateState;
  catalog: ProtectedCatalog;
  onChange: (next: RealEstateState) => void;
}

const ACTIONS: Array<{ id: RealEstateAction; label: string }> = [
  { id: 'selling', label: 'Selling' },
  { id: 'buying', label: 'Buying' },
  { id: 'renting_out', label: 'Renting out' },
  { id: 'looking_to_rent', label: 'Looking to rent' },
];

const PROPERTY_TYPES: Array<{ id: PropertyType; label: string }> = [
  { id: 'house', label: 'House' },
  { id: 'apartment', label: 'Apartment' },
  { id: 'mansion', label: 'Mansion' },
  { id: 'casino_penthouse', label: 'Casino penthouse' },
  { id: 'family_only', label: 'Family only' },
];

const GARAGE_OPTIONS: Array<Exclude<GarageSpaces, ''>> = ['2', '5', '9', '25', '30'];
const WAREHOUSE_OPTIONS: Array<Exclude<WarehouseSpaces, ''>> = ['3', '4', '5'];
const VIEW_OPTIONS: ViewOption[] = ['', 'nice view', 'beautiful view', 'great view', 'good view'];

export function RealEstatePanel({ state, catalog, onChange }: RealEstatePanelProps) {
  const isBuying = state.action === 'buying' || state.action === 'looking_to_rent';
  const isRenting = state.action === 'renting_out' || state.action === 'looking_to_rent';
  const isFamilyOnly = state.propertyType === 'family_only';

  const locationOptions: SearchableOption[] = useMemo(
    () =>
      (catalog.locations?.locations ?? [])
        .filter((loc) => Array.isArray(loc?.allowedCategories) && loc.allowedCategories.includes('real_estate'))
        .map((loc) => ({
          value: loc.name,
          label: loc.name,
          badge: Array.isArray(loc.prepositions) ? loc.prepositions.join('/') : '',
          meta: loc.case === 'lower' ? 'lowercase' : undefined,
        })),
    [catalog]
  );

  const patch = (partial: Partial<RealEstateState>) => onChange({ ...state, ...partial });

  return (
    <div className="space-y-4">
      {/* Action & Property Count */}
      <div className="grid gap-4 md:grid-cols-2">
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

        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Property Type
          </span>
          <div className="flex flex-wrap gap-1.5">
            {PROPERTY_TYPES.map((pt) => (
              <button
                key={pt.id}
                type="button"
                onClick={() =>
                  patch({
                    propertyType: pt.id,
                    ...(pt.id === 'family_only' ? { propertyCount: 1, secondPropertyType: '' } : {}),
                  })
                }
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                  state.propertyType === pt.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {pt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!isFamilyOnly && (
        <>
          {/* Property Count & Numbers */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Quantity (Max 2)
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {([1, 2] as const).map((cnt) => (
                  <button
                    key={cnt}
                    type="button"
                    onClick={() =>
                      patch({
                        propertyCount: cnt,
                        ...(cnt === 1 ? { propertyNumber2: '', secondPropertyType: '' } : {}),
                      })
                    }
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      state.propertyCount === cnt
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {cnt === 1 ? '1 Property' : '2 Properties'}
                  </button>
                ))}
              </div>
            </div>

            {state.propertyCount === 2 && (
              <div>
                <label
                  htmlFor="re-second-type"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
                >
                  Second Property
                </label>
                <div className="flex gap-1.5">
                  <select
                    id="re-second-type"
                    value={state.secondPropertyType}
                    onChange={(e) =>
                      patch({
                        secondPropertyType: e.target.value as RealEstateState['secondPropertyType'],
                      })
                    }
                    className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-2.5 py-2 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                  >
                    <option value="">Same type (2x)</option>
                    <option value="house">House</option>
                    <option value="apartment">Apartment</option>
                    <option value="mansion">Mansion</option>
                    <option value="casino_penthouse">Casino penthouse</option>
                  </select>
                  {state.secondPropertyType && (
                    <select
                      aria-label="Second property connector"
                      value={state.secondPropertyConnector}
                      onChange={(e) =>
                        patch({ secondPropertyConnector: e.target.value as 'and' | 'or' })
                      }
                      className="rounded-lg border border-zinc-800 bg-[#101114] px-2 py-2 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                    >
                      <option value="and">and</option>
                      <option value="or">or</option>
                    </select>
                  )}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="re-num-1"
                className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
              >
                Property № {isBuying && <span className="text-zinc-500">(N/A for buying)</span>}
              </label>
              <input
                id="re-num-1"
                type="text"
                inputMode="numeric"
                value={state.propertyNumber1}
                onChange={(e) => patch({ propertyNumber1: e.target.value })}
                placeholder="e.g. 758"
                className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
              />
            </div>

            {state.propertyCount === 2 && (
              <div>
                <label
                  htmlFor="re-num-2"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
                >
                  Second Property №
                </label>
                <input
                  id="re-num-2"
                  type="text"
                  inputMode="numeric"
                  value={state.propertyNumber2}
                  onChange={(e) => patch({ propertyNumber2: e.target.value })}
                  placeholder="e.g. 767"
                  className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                />
              </div>
            )}
          </div>

          {/* Family & View */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="re-family"
                className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
              >
                Family Option
              </label>
              <select
                id="re-family"
                value={state.familyTier}
                onChange={(e) => patch({ familyTier: e.target.value as FamilyTier })}
                className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
              >
                <option value="none">No family</option>
                <option value="standard">Family (Standard)</option>
                <option value="advanced">Advanced family (Lvl 3)</option>
                <option value="elite">Elite family (Lvl 4)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="re-view"
                className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
              >
                View
              </label>
              <select
                id="re-view"
                value={state.view}
                onChange={(e) => patch({ view: e.target.value as ViewOption })}
                className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
              >
                {VIEW_OPTIONS.map((v) => (
                  <option key={v || 'none'} value={v}>
                    {v ? v : 'No view'}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Garage & Warehouse Spaces (Mutually exclusive horizontal checkboxes) */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Garage Spaces (g.s.)
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Garage Spaces">
                {GARAGE_OPTIONS.map((g) => {
                  const checked = state.garageSpaces === g;
                  return (
                    <label
                      key={g}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        checked
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                          : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => patch({ garageSpaces: checked ? '' : g })}
                        className="sr-only"
                      />
                      {g} g.s.
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Warehouse Spaces (w.h.)
              </span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Warehouse Spaces">
                {WAREHOUSE_OPTIONS.map((w) => {
                  const checked = state.warehouseSpaces === w;
                  return (
                    <label
                      key={w}
                      className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        checked
                          ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                          : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => patch({ warehouseSpaces: checked ? '' : w })}
                        className="sr-only"
                      />
                      {w} w.h.
                    </label>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Checkboxes in policy order */}
          <div>
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
              Property Features (Policy Order Applied Automatically)
            </span>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'garden', label: 'Garden' },
                { key: 'customInterior', label: 'Custom interior' },
                { key: 'insurance', label: 'Insurance' },
                { key: 'helipad', label: 'Helipad' },
                { key: 'tennisCourt', label: 'Tennis court' },
                { key: 'longDriveway', label: 'Long driveway' },
                { key: 'swimmingPool', label: 'Swimming pool' },
              ].map((feat) => {
                const checked = Boolean(state[feat.key as keyof RealEstateState]);
                return (
                  <label
                    key={feat.key}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      checked
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        patch({ [feat.key]: e.target.checked } as Partial<RealEstateState>)
                      }
                      className="sr-only"
                    />
                    {feat.label}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Location */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Location Preposition
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['in', 'near'] as const).map((prep) => (
                  <button
                    key={prep}
                    type="button"
                    onClick={() => patch({ locationPreposition: prep })}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      state.locationPreposition === prep
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                    }`}
                  >
                    {prep}
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <SearchableSelect
                id="re-location"
                label="Location (Official Capitalization)"
                placeholder="Search location (e.g. Vinewood Hills, Casino, post office)..."
                value={state.locationName}
                options={locationOptions}
                onChange={(val) => patch({ locationName: val })}
              />
            </div>
          </div>
        </>
      )}

      {isFamilyOnly && (
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Family Tier
          </span>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'none', label: 'Unspecified' },
                { id: 'standard', label: 'Standard' },
                { id: 'advanced', label: 'Level 3 — Advanced ($10M+)' },
                { id: 'elite', label: 'Level 4 — Elite ($10M+)' },
              ] as Array<{ id: FamilyTier; label: string }>
            ).map((ft) => (
              <button
                key={ft.id}
                type="button"
                onClick={() => patch({ familyTier: ft.id })}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  state.familyTier === ft.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
                }`}
              >
                {ft.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Price / Budget / Rent & Duration */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="re-price"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            {state.action === 'selling'
              ? 'Price'
              : state.action === 'renting_out'
              ? 'Rent'
              : 'Budget'}
          </label>
          <input
            id="re-price"
            type="text"
            value={state.priceInput}
            onChange={(e) => patch({ priceInput: e.target.value })}
            placeholder="e.g. 5m, 500k, 1.2b (empty = Negotiable)"
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>

        {isRenting && (
          <>
            <div>
              <label
                htmlFor="re-rent-duration"
                className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
              >
                Rent Duration
              </label>
              <select
                id="re-rent-duration"
                value={state.rentDurationType}
                onChange={(e) => patch({ rentDurationType: e.target.value as RentDurationType })}
                className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
              >
                <option value="none">Unspecified</option>
                <option value="per_week">Per week</option>
                <option value="per_day">Per day</option>
                <option value="for_days">For X days</option>
              </select>
            </div>

            {state.rentDurationType === 'for_days' && (
              <div>
                <label
                  htmlFor="re-rent-days"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
                >
                  Number of Days
                </label>
                <input
                  id="re-rent-days"
                  type="text"
                  inputMode="numeric"
                  value={state.rentDays}
                  onChange={(e) => patch({ rentDays: e.target.value })}
                  placeholder="e.g. 7"
                  className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
