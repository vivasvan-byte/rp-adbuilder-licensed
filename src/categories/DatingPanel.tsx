import { DatingState, DatingTypeId, ProtectedCatalog } from '../types/adTypes';

interface DatingPanelProps {
  state: DatingState;
  catalog: ProtectedCatalog;
  onChange: (next: DatingState) => void;
}

export function DatingPanel({ state, catalog, onChange }: DatingPanelProps) {
  return (
    <div className="space-y-4">
      <div>
        <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
          Dating Advertisement Format
        </span>
        <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {catalog.datingPermittedTypes.map((dt) => (
            <button
              key={dt.id}
              type="button"
              onClick={() => onChange({ ...state, datingType: dt.id as DatingTypeId })}
              className={`rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                state.datingType === dt.id
                  ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                  : 'border-zinc-800 bg-[#101114] text-zinc-300 hover:border-zinc-700'
              }`}
            >
              {dt.label}
            </button>
          ))}
        </div>
      </div>

      {state.datingType === 'specific_person' && (
        <div className="rounded-xl border border-zinc-800 bg-[#101114]/70 p-3.5">
          <label
            htmlFor="dating-full-name"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Full Name
          </label>
          <input
            id="dating-full-name"
            type="text"
            value={state.fullName}
            onChange={(e) => onChange({ ...state, fullName: e.target.value })}
            placeholder="e.g. Olivia Johnson"
            className="w-full max-w-md rounded-lg border border-zinc-800 bg-[#191B20] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
          />
        </div>
      )}
    </div>
  );
}
