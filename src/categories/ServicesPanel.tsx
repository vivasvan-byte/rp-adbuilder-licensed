import { Upload } from 'lucide-react';
import { ChangeEvent, useState } from 'react';
import {
  ApprovedTemplateEntry,
  ServicesState,
  ServiceTemplateKind,
} from '../types/adTypes';

interface ServicesPanelProps {
  state: ServicesState;
  onChange: (next: ServicesState) => void;
}

function parseImportedTemplatesJson(rawJson: string): {
  templates: ApprovedTemplateEntry[];
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson);
    const list: ApprovedTemplateEntry[] = [];
    const collect = (arr: unknown, defaultKind: ServiceTemplateKind) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (item && typeof item === 'object') {
          const rec = item as Record<string, unknown>;
          const text = typeof rec.templateText === 'string' ? rec.templateText.trim() : '';
          if (!text) continue;
          const kind =
            rec.kind === 'discount' || rec.kind === 'service' ? rec.kind : defaultKind;
          list.push({
            id: typeof rec.id === 'string' && rec.id ? rec.id : `${kind}-${list.length + 1}`,
            kind,
            businessName:
              typeof rec.businessName === 'string' ? rec.businessName.trim() : 'Approved Business',
            businessNumber:
              typeof rec.businessNumber === 'string' ? rec.businessNumber.trim() : undefined,
            templateText: text,
            discountPercent:
              typeof rec.discountPercent === 'number' ? rec.discountPercent : undefined,
          });
        }
      }
    };

    if (Array.isArray(parsed)) {
      collect(parsed, 'service');
    } else if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      collect(obj.services, 'service');
      collect(obj.discounts, 'discount');
      collect(obj.templates, 'service');
    }

    if (list.length === 0) return { templates: [], error: 'No valid templates found in JSON.' };
    return { templates: list };
  } catch {
    return { templates: [], error: 'Invalid JSON syntax.' };
  }
}

export function ServicesPanel({ state, onChange }: ServicesPanelProps) {
  const [importError, setImportError] = useState<string>('');
  const templates = state.importedTemplates.filter((t) => t.kind === state.kind);

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const content = await file.text();
    const parsed = parseImportedTemplatesJson(content);
    if (parsed.error) {
      setImportError(parsed.error);
      return;
    }
    setImportError('');
    const merged = [...state.importedTemplates, ...parsed.templates];
    const firstMatching = merged.find((t) => t.kind === state.kind);
    onChange({
      ...state,
      importedTemplates: merged,
      selectedTemplateId: firstMatching?.id ?? state.selectedTemplateId,
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400">
            Template Category
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { id: 'service', label: 'Services (No %)' },
                { id: 'discount', label: 'Discounts (With %)' },
              ] as Array<{ id: ServiceTemplateKind; label: string }>
            ).map((k) => (
              <button
                key={k.id}
                type="button"
                onClick={() => onChange({ ...state, kind: k.id, selectedTemplateId: '' })}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${
                  state.kind === k.id
                    ? 'border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]'
                    : 'border-zinc-800 bg-[#101114] text-zinc-300'
                }`}
              >
                {k.label}
              </button>
            ))}
          </div>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#101114] px-3 py-2 text-xs font-medium text-zinc-200 hover:border-[#38BDF8]">
          <Upload className="h-3.5 w-3.5 text-[#38BDF8]" />
          Import Approved Templates JSON
          <input
            type="file"
            accept=".json,application/json"
            onChange={handleFileImport}
            className="sr-only"
          />
        </label>
      </div>

      {importError && <p className="text-xs text-red-300">{importError}</p>}

      {templates.length === 0 ? (
        <div className="rounded-xl border border-zinc-800 bg-[#101114] p-4 text-xs leading-relaxed text-zinc-400">
          No {state.kind === 'discount' ? 'discount' : 'service'} templates loaded. Import an
          approved JSON template file above to generate an advertisement from a template.
        </div>
      ) : (
        <div>
          <label
            htmlFor="services-template-select"
            className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
          >
            Approved {state.kind === 'discount' ? 'Discount' : 'Service'} Template
          </label>
          <select
            id="services-template-select"
            value={state.selectedTemplateId}
            onChange={(e) => onChange({ ...state, selectedTemplateId: e.target.value })}
            className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3 py-2 text-sm text-zinc-100 outline-none focus:border-[#38BDF8]"
          >
            <option value="">Select an approved template...</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.businessName}
                {t.businessNumber ? ` №${t.businessNumber}` : ''} — {t.templateText}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}
