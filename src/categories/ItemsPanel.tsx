import { clothingTypes, percentages } from '../adFormatting';
import { Plus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { SearchableSelect, SearchableOption } from '../components/SearchableSelect';
import {
  ClothingAdjective,
  ClothingGender,
  EMPTY_ITEM_SLOT,
  formatSimCardInput,
  ItemsTabState,
  ItemSlotState,
  OtherAction,
  OtherAdMode,
  ProtectedCatalog,
} from '../types/adTypes';

interface ItemsPanelProps {
  state: ItemsTabState;
  catalog: ProtectedCatalog;
  onChange: (next: ItemsTabState) => void;
}

const MODES: Array<{ id: OtherAdMode; label: string }> = [
  { id: 'standard', label: 'Items & Clothing (Max 3)' },
  { id: 'sim_card', label: 'SIM Cards (Max 2)' },
  { id: 'license_plate', label: 'License Plate (Max 1)' },
  { id: 'beach_market', label: 'Beach Market Shop' },
  { id: 'private_stall', label: 'Private Market Stall' },
];

const ADJECTIVES: ClothingAdjective[] = [
  '',
  'professional',
  'luxury',
  'stylish',
  'casual',
  'cheap',
  'affordable',
];

export function ItemsPanel({ state, catalog, onChange }: ItemsPanelProps) {
  const patch = (partial: Partial<ItemsTabState>) => onChange({ ...state, ...partial });
  const ALL_ITEMS = catalog.items?.items ?? [];
  const ALL_CLOTHING = catalog.clothing?.items ?? [];
  const BRAND_COMPARISON = catalog.clothing?.brandComparison ?? [];
  const CLASSIFICATIONS = catalog.classifications;

  const itemOptions: SearchableOption[] = useMemo(
    () =>
      ALL_ITEMS.filter((it) => typeof it?.raw === 'string' && it.raw.length > 0).map((it) => ({
        value: it.raw,
        label: it.raw,
        badge: (it.subCategory ?? 'general').replace(/_/g, ' '),
      })),
    [ALL_ITEMS]
  );

  const clothingOptions: SearchableOption[] = useMemo(
    () =>
      ALL_CLOTHING.filter((cl) => typeof cl?.name === 'string' && cl.name.length > 0).map((cl) => {
        const matchingRealBrands = BRAND_COMPARISON.filter(
          (b) => b.fakeBrand && cl.name.toLowerCase().includes(b.fakeBrand.toLowerCase())
        ).map((b) => b.realBrand);
        return {
          value: cl.name,
          label: cl.name,
          badge: `${cl.genderScope ?? 'men'} · ${(cl.category ?? 'clothing').replace(/_/g, ' ')}`,
          searchTerms: matchingRealBrands,
        };
      }),
    [ALL_CLOTHING, BRAND_COMPARISON]
  );

  const stallLocationOptions: SearchableOption[] = useMemo(
    () =>
      (catalog.locations?.locations ?? [])
        .filter((loc) => Array.isArray(loc?.allowedCategories) && loc.allowedCategories.includes('market_stall'))
        .map((loc) => ({
          value: loc.name,
          label: loc.name,
          badge: Array.isArray(loc.prepositions) ? loc.prepositions.join('/') : '',
        })),
    [catalog]
  );

  const updateSlot = (index: number, partial: Partial<ItemSlotState>) => {
    const nextSlots = state.slots.map((slot, i) => (i === index ? { ...slot, ...partial } : slot));
    patch({ slots: nextSlots });
  };

  const addSlot = () => {
    if (state.slots.length >= 3) return;
    patch({ slots: [...state.slots, { ...EMPTY_ITEM_SLOT }] });
  };

  const removeSlot = (index: number) => {
    if (state.slots.length <= 1) return;
    patch({ slots: state.slots.filter((_, i) => i !== index) });
  };

  const isStallOrMarket = state.mode === 'beach_market' || state.mode === 'private_stall';

  return (
    <div className="space-y-4">
      {/* Mode switcher */}
      <div>
        <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
          Other Category Mode
        </span>
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => patch({ mode: m.id })}
              className={`rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                state.mode === m.id
                  ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Action (Buying/Selling) for non-stall modes */}
      {!isStallOrMarket && (
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
              Action
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'selling', label: 'Selling' },
                  { id: 'buying', label: 'Buying' },
                ] as Array<{ id: OtherAction; label: string }>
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

          {state.mode === 'standard' && state.slots.length > 1 && (
            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Item Connector
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['and', 'or'] as const).map((conn) => (
                  <button
                    key={conn}
                    type="button"
                    onClick={() => patch({ connector: conn })}
                    className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                      state.connector === conn
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-zinc-800 bg-[#101114] text-zinc-300'
                    }`}
                  >
                    {conn}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SIM Cards Mode */}
      {state.mode === 'sim_card' && (
        <div className="grid gap-3 rounded-xl border border-zinc-800 bg-[#101114]/60 p-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sim-1"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              SIM Card 1 (XX-XX-XXX)
            </label>
            <input
              id="sim-1"
              type="text"
              value={state.simNumber1}
              onChange={(e) => patch({ simNumber1: formatSimCardInput(e.target.value) })}
              placeholder="e.g. 11-11-111"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label
              htmlFor="sim-2"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              SIM Card 2 (Optional)
            </label>
            <input
              id="sim-2"
              type="text"
              value={state.simNumber2}
              onChange={(e) => patch({ simNumber2: formatSimCardInput(e.target.value) })}
              placeholder="e.g. 22-22-222"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div>
            <label
              htmlFor="sim-price"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              {state.action === 'buying' ? 'Budget' : 'Price'}
            </label>
            <input
              id="sim-price"
              type="text"
              value={state.priceInput}
              onChange={(e) => patch({ priceInput: e.target.value })}
              placeholder="Empty = Negotiable"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>
        </div>
      )}

      {/* License Plate Mode */}
      {state.mode === 'license_plate' && (
        <div className="grid gap-3 rounded-xl border border-zinc-800 bg-[#101114]/60 p-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="plate-text"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              License Plate Number
            </label>
            <input
              id="plate-text"
              type="text"
              value={state.licensePlateText}
              onChange={(e) => patch({ licensePlateText: e.target.value })}
              placeholder="e.g. 1ABC234 (empty = special)"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div className="flex items-end pb-1">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={state.licensePlateProvocative}
                onChange={(e) => patch({ licensePlateProvocative: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              Use “special license plate” format
            </label>
          </div>

          <div>
            <label
              htmlFor="plate-price"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              {state.action === 'buying' ? 'Budget' : 'Price'}
            </label>
            <input
              id="plate-price"
              type="text"
              value={state.priceInput}
              onChange={(e) => patch({ priceInput: e.target.value })}
              placeholder="Empty = Negotiable"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>
        </div>
      )}

      {/* Beach Market / Private Stall Location Header */}
      {state.mode === 'beach_market' && (
        <div className="grid gap-3 rounded-xl border border-zinc-800 bg-[#101114]/60 p-3.5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="beach-shop-num"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Beach Market Shop №
            </label>
            <input
              id="beach-shop-num"
              type="text"
              inputMode="numeric"
              value={state.beachMarketShopNumber}
              onChange={(e) => patch({ beachMarketShopNumber: e.target.value })}
              placeholder="e.g. 27"
              className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          <div className="flex items-end">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={state.varietyOfItems}
                onChange={(e) => patch({ varietyOfItems: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              Variety of items
            </label>
          </div>

          <div className="flex items-end">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={state.forGoodPrices}
                onChange={(e) => patch({ forGoodPrices: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              For good price(s)
            </label>
          </div>
        </div>
      )}

      {state.mode === 'private_stall' && (
        <div className="space-y-3 rounded-xl border border-zinc-800 bg-[#101114]/60 p-3.5">
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
                Next To
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(['house', 'location'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => patch({ stallNextToType: t })}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium ${
                      state.stallNextToType === t
                        ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                        : 'border-zinc-800 bg-[#191B20] text-zinc-300'
                    }`}
                  >
                    {t === 'house' ? 'House №' : 'Location'}
                  </button>
                ))}
              </div>
            </div>

            {state.stallNextToType === 'house' ? (
              <div>
                <label
                  htmlFor="stall-house-num"
                  className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
                >
                  House №
                </label>
                <input
                  id="stall-house-num"
                  type="text"
                  inputMode="numeric"
                  value={state.stallHouseNumber}
                  onChange={(e) => patch({ stallHouseNumber: e.target.value })}
                  placeholder="e.g. 1332"
                  className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                />
              </div>
            ) : (
              <div className="sm:col-span-2">
                <SearchableSelect
                  id="stall-location"
                  label="Nearby Location"
                  placeholder="Search location (e.g. Sandy Hospital, Paleto Bay)..."
                  value={state.stallLocationName}
                  options={stallLocationOptions}
                  onChange={(val) => patch({ stallLocationName: val })}
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={state.varietyOfItems}
                onChange={(e) => patch({ varietyOfItems: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              Variety of items
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-xs text-zinc-200">
              <input
                type="checkbox"
                checked={state.forGoodPrices}
                onChange={(e) => patch({ forGoodPrices: e.target.checked })}
                className="accent-[#38BDF8]"
              />
              For good prices
            </label>
          </div>
        </div>
      )}

      {/* Item Slots (standard, or specific items for beach market / private stall) */}
      {(state.mode === 'standard' || (isStallOrMarket && !state.varietyOfItems)) && (
        <div className="space-y-3">
          {state.slots.map((slot, idx) => {
            const selectedItem =
              slot.source === 'item'
                ? ALL_ITEMS.find((i) => i.raw === slot.selectedName || i.singular === slot.selectedName)
                : undefined;

            return (
              <div
                key={idx}
                className="space-y-3 rounded-xl border border-zinc-800/90 bg-[#101114]/60 p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-zinc-300">
                      Item #{idx + 1}
                    </span>
                    <div className="flex rounded-lg border border-zinc-800 bg-[#191B20] p-0.5">
                      {(
                        [
                          { id: 'item', label: 'Items' },
                          { id: 'clothing', label: 'Clothing' },
                          { id: 'classification', label: 'Classification Guide' },
                        ] as const
                      ).map((src) => (
                        <button
                          key={src.id}
                          type="button"
                          onClick={() =>
                            updateSlot(idx, {
                              ...EMPTY_ITEM_SLOT,
                              source: src.id,
                              classificationKind: src.id === 'classification' ? 'top' : undefined,
                              classificationTypeNumber: src.id === 'classification' ? 1 : undefined,
                            })
                          }
                          className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                            slot.source === src.id
                              ? 'bg-[#38BDF8] text-[#101114]'
                              : 'text-zinc-400 hover:text-zinc-200'
                          }`}
                        >
                          {src.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {state.slots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSlot(idx)}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                {/* Source selector */}
                {slot.source === 'item' && (
                  <SearchableSelect
                    id={`item-select-${idx}`}
                    label="Select Official Item"
                    placeholder="Search items (e.g. grand gift, pumpkin seeds, pet poodle, juice)..."
                    value={slot.selectedName}
                    options={itemOptions}
                    onChange={(val) =>
                      updateSlot(idx, {
                        selectedName: val,
                        vipType: '',
                        variantValue: '',
                        secondVersionValue: '',
                        typeNumber: '',
                      })
                    }
                  />
                )}

                {slot.source === 'clothing' && (
                  <SearchableSelect
                    id={`clothing-select-${idx}`}
                    label="Select Clothing / Accessory / Mask / Watch / Backpack / Set"
                    placeholder="Search clothing (fake or real brand e.g. Lui Vi, Abibas, Adidas, Gucci)..."
                    value={slot.selectedName}
                    options={clothingOptions}
                    onChange={(val) => updateSlot(idx, { selectedName: val })}
                  />
                )}

                {slot.source === 'classification' && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor={`class-kind-${idx}`}
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                      >
                        Classification Category
                      </label>
                      <select
                        id={`class-kind-${idx}`}
                        value={slot.classificationKind ?? 'top'}
                        onChange={(e) =>
                          updateSlot(idx, {
                            classificationKind: e.target.value as ItemSlotState['classificationKind'],
                            classificationTypeNumber: 1,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
                      >
                        <option value="top">Top (Types 1–24)</option>
                        <option value="pants">Pants (Types 1–24)</option>
                        <option value="spatial_sound_track">Spatial Sound Tracks (1–35)</option>
                        <option value="monowheel">Monowheels (Types 1–35)</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`class-type-${idx}`}
                        className="mb-1.5 block text-xs font-medium text-zinc-400"
                      >
                        Official Classification Entry
                      </label>
                      <select
                        id={`class-type-${idx}`}
                        value={slot.classificationTypeNumber ?? 1}
                        onChange={(e) =>
                          updateSlot(idx, { classificationTypeNumber: Number(e.target.value) })
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
                      >
                        {slot.classificationKind === 'top' &&
                          CLASSIFICATIONS.topTypes.map((t) => (
                            <option key={t.typeNumber} value={t.typeNumber}>
                              Type {t.typeNumber}: {t.item}
                            </option>
                          ))}
                        {slot.classificationKind === 'pants' &&
                          CLASSIFICATIONS.pantsTypes.map((p) => (
                            <option key={p.typeNumber} value={p.typeNumber}>
                              Type {p.typeNumber}: {p.item}
                            </option>
                          ))}
                        {slot.classificationKind === 'spatial_sound_track' &&
                          CLASSIFICATIONS.spatialSoundTracks.map((s) => (
                            <option key={s.typeNumber} value={s.typeNumber}>
                              {s.fullText}
                            </option>
                          ))}
                        {slot.classificationKind === 'monowheel' &&
                          CLASSIFICATIONS.monowheels.map((m) => (
                            <option key={m.typeNumber} value={m.typeNumber}>
                              Type {m.typeNumber}: {m.fullText}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                )}

                {/* Dynamic Item-specific controls */}
                {slot.source === 'item' && selectedItem && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Quantity</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={slot.quantity}
                        onChange={(e) => updateSlot(idx, { quantity: e.target.value })}
                        placeholder="Optional (e.g. 5, 1000)"
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                      />
                    </div>

                    <div className="flex items-end gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                        <input
                          type="checkbox"
                          checked={slot.usePlural}
                          onChange={(e) => updateSlot(idx, { usePlural: e.target.checked })}
                          className="accent-[#38BDF8]"
                        />
                        Plural
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                        <input
                          type="checkbox"
                          checked={slot.inBulk}
                          onChange={(e) => updateSlot(idx, { inBulk: e.target.checked })}
                          className="accent-[#38BDF8]"
                        />
                        In bulk
                      </label>
                    </div>

                    {selectedItem.variantType === 'percentage' && selectedItem.subCategory === 'juices' ? (
                      <fieldset>
                        <legend className="mb-1 text-xs text-zinc-400">Variation</legend>
                        <div className="flex flex-wrap gap-2">
                          {percentages.map(percent => (
                            <label key={percent} className="inline-flex cursor-pointer items-center gap-1 text-xs text-zinc-200">
                              <input
                                type="checkbox"
                                className="accent-[#38BDF8]"
                                checked={slot.variantValue.split(',').includes(percent)}
                                onChange={e => {
                                  const selected = slot.variantValue.split(',');
                                  updateSlot(idx, {
                                    variantValue: percentages.filter(value =>
                                      value === percent ? e.target.checked : selected.includes(value)
                                    ).join(','),
                                  });
                                }}
                              />
                              {percent}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                    ) : selectedItem.variants && (
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">Variation</label>
                        <select
                          value={slot.variantValue}
                          onChange={(e) => updateSlot(idx, { variantValue: e.target.value })}
                          className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                        >
                          <option value="">Unspecified</option>
                          {selectedItem.variants.map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {selectedItem.variantType === 'vest_version' && (
                      <>
                        <div>
                          <label className="mb-1 block text-xs text-zinc-400">Version (V.X)</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={slot.variantValue}
                            onChange={(e) => updateSlot(idx, { variantValue: e.target.value })}
                            placeholder="e.g. 9"
                            className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs text-zinc-400">Second Version (Optional)</label>
                          <input
                            type="text"
                            inputMode="numeric"
                            value={slot.secondVersionValue}
                            onChange={(e) => updateSlot(idx, { secondVersionValue: e.target.value })}
                            placeholder="e.g. 2"
                            className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                          />
                        </div>
                      </>
                    )}

                    {selectedItem.typeRange && (
                      <div>
                        <label className="mb-1 block text-xs text-zinc-400">
                          Type № ({selectedItem.typeRange.min}–{selectedItem.typeRange.max})
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={slot.typeNumber}
                          onChange={(e) => updateSlot(idx, { typeNumber: e.target.value })}
                          placeholder={`${selectedItem.typeRange.min}-${selectedItem.typeRange.max}`}
                          className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                        />
                      </div>
                    )}

                    {(selectedItem.singular === 'VIP 1' || selectedItem.singular === 'VIP 2') && (
                      <div className="sm:col-span-2">
                        <span className="mb-1 block text-xs text-zinc-400">
                          VIP Type ({selectedItem.singular})
                        </span>
                        <div className="flex flex-wrap gap-1.5" role="group" aria-label="VIP Type">
                          {(['7', '15', '30'] as const).map((vt) => {
                            const selected = slot.vipType === vt;
                            return (
                              <button
                                key={vt}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => updateSlot(idx, { vipType: selected ? '' : vt })}
                                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                                  selected
                                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                                    : 'border-zinc-800 bg-[#191B20] text-zinc-300 hover:border-zinc-700'
                                }`}
                              >
                                Type {vt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {selectedItem.subCategory === 'unique_rims' && (
                      <div className="flex items-end">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                          <input
                            type="checkbox"
                            checked={slot.luminous}
                            onChange={(e) => updateSlot(idx, { luminous: e.target.checked })}
                            className="accent-[#38BDF8]"
                          />
                          Luminous
                        </label>
                      </div>
                    )}
                  </div>
                )}

                {/* Clothing-specific controls */}
                {slot.source === 'clothing' && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Adjective</label>
                      <select
                        value={slot.adjective}
                        onChange={(e) =>
                          updateSlot(idx, { adjective: e.target.value as ClothingAdjective })
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                      >
                        {ADJECTIVES.map((adj) => (
                          <option key={adj || 'none'} value={adj}>
                            {adj || 'None'}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Color</label>
                      <input
                        type="text"
                        value={slot.color}
                        onChange={(e) => updateSlot(idx, { color: e.target.value })}
                        placeholder="e.g. red, black"
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Of Type №</label>
                      <input
                        type="text"
                        aria-label="Of Type №"
                        aria-invalid={clothingTypes(slot.typeNumber) === null}
                        onBlur={() => {
                          const types = clothingTypes(slot.typeNumber);
                          if (types) updateSlot(idx, { typeNumber: types.join(', ') });
                        }}
                        value={slot.typeNumber}
                        onChange={(e) => updateSlot(idx, { typeNumber: e.target.value })}
                        placeholder="e.g. 2, 3, 5"
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                      />
                      {clothingTypes(slot.typeNumber) === null && (
                        <p role="alert" className="mt-1 text-xs text-red-400">
                          Enter positive whole numbers separated by commas.
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Gender</label>
                      <select
                        value={slot.gender}
                        onChange={(e) =>
                          updateSlot(idx, { gender: e.target.value as ClothingGender })
                        }
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 outline-none focus:border-[#38BDF8]"
                      >
                        <option value="">Unspecified</option>
                        <option value="men">for men</option>
                        <option value="women">for women</option>
                      </select>
                    </div>

                    <div className="flex items-end gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                        <input
                          type="checkbox"
                          checked={slot.luminous}
                          onChange={(e) => updateSlot(idx, { luminous: e.target.checked })}
                          className="accent-[#38BDF8]"
                        />
                        Luminous
                      </label>
                    </div>
                  </div>
                )}

                {/* Quantity / Plural / Bulk controls for Clothing & Classification */}
                {(slot.source === 'clothing' || slot.source === 'classification') && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Quantity</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={slot.quantity}
                        onChange={(e) => updateSlot(idx, { quantity: e.target.value })}
                        placeholder="Optional (e.g. 2)"
                        className="w-full rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                        <input
                          type="checkbox"
                          checked={slot.usePlural}
                          onChange={(e) => updateSlot(idx, { usePlural: e.target.checked })}
                          className="accent-[#38BDF8]"
                        />
                        Plural
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-200">
                        <input
                          type="checkbox"
                          checked={slot.inBulk}
                          onChange={(e) => updateSlot(idx, { inBulk: e.target.checked })}
                          className="accent-[#38BDF8]"
                        />
                        In bulk
                      </label>
                    </div>
                  </div>
                )}

                {/* Optional individual price when multiple items */}
                {state.mode === 'standard' && state.slots.length > 1 && (
                  <div className="flex flex-wrap items-center gap-3 border-t border-zinc-800/70 pt-2.5">
                    <input
                      type="text"
                      value={slot.priceInput}
                      onChange={(e) => updateSlot(idx, { priceInput: e.target.value })}
                      placeholder={`Item #${idx + 1} individual price (for "respectively")`}
                      className="w-64 rounded-lg border border-zinc-800 bg-[#191B20] px-2.5 py-1.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-zinc-300">
                      <input
                        type="checkbox"
                        checked={slot.pricePerEach}
                        onChange={(e) => updateSlot(idx, { pricePerEach: e.target.checked })}
                        className="accent-[#38BDF8]"
                      />
                      each
                    </label>
                  </div>
                )}
              </div>
            );
          })}

          {state.slots.length < 3 && (
            <button
              type="button"
              onClick={addSlot}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-zinc-700 bg-[#101114] px-3 py-2 text-xs font-medium text-zinc-300 hover:border-[#38BDF8] hover:text-[#38BDF8]"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Item ({state.slots.length}/3)
            </button>
          )}
        </div>
      )}

      {/* Shared Price/Budget for standard mode */}
      {state.mode === 'standard' && (
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-full max-w-sm">
            <label
              htmlFor="items-shared-price"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              {state.action === 'buying' ? 'Budget' : 'Price'} (Combined or Shared)
            </label>
            <input
              id="items-shared-price"
              type="text"
              value={state.priceInput}
              onChange={(e) => patch({ priceInput: e.target.value })}
              placeholder="e.g. 330k, 1.1m (empty = Negotiable)"
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-xs text-zinc-200">
            <input
              type="checkbox"
              checked={state.pricePerEach}
              onChange={(e) => patch({ pricePerEach: e.target.checked })}
              className="accent-[#38BDF8]"
            />
            Price per each
          </label>
        </div>
      )}
    </div>
  );
}
