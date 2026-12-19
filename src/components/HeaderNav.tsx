import {
  Briefcase,
  Building2,
  Car,
  FileCheck2,
  FileText,
  Heart,
  Home,
  LogOut,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { LicenseSessionInfo } from '../services/licenseClient';
import { AdCategory } from '../types/adTypes';

interface HeaderNavProps {
  activeCategory: AdCategory;
  onSelectCategory: (cat: AdCategory) => void;
  licenseSession: LicenseSessionInfo;
  onDeactivate: () => void;
}

const TABS: Array<{ id: AdCategory; label: string; icon: typeof Home }> = [
  { id: 'real_estate', label: 'Real Estate', icon: Home },
  { id: 'auto', label: 'Auto', icon: Car },
  { id: 'items', label: 'Other Items', icon: Package },
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'work', label: 'Work', icon: Briefcase },
  { id: 'dating', label: 'Dating', icon: Heart },
  { id: 'services', label: 'Services & Discounts', icon: FileCheck2 },
  { id: 'templates', label: 'Templates', icon: FileText },
];

export function HeaderNav({
  activeCategory,
  onSelectCategory,
  licenseSession,
  onDeactivate,
}: HeaderNavProps) {
  const validityLabel = licenseSession.isLifetime
    ? 'Lifetime License'
    : licenseSession.expiresAt
    ? `Expires ${new Date(licenseSession.expiresAt).toLocaleDateString()}`
    : 'Active License';

  return (
    <header className="border-b border-zinc-800/80 bg-[#191B20]">
      <div className="mx-auto max-w-5xl px-4 py-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#38BDF8]/15 text-xs font-bold text-[#38BDF8] ring-1 ring-[#38BDF8]/30">
              RP
            </div>
            <div>
              <h1 className="text-sm font-semibold tracking-tight text-white">RP AdBuilder</h1>
              <p className="text-[11px] text-zinc-400">Grand RP LifeInvader Format Engine</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              data-testid="active-license-info"
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {licenseSession.customerName ? `${licenseSession.customerName} · ` : ''}
              {validityLabel}
            </span>

            <button
              type="button"
              onClick={onDeactivate}
              title="End current session (device remains bound until an admin resets it)"
              className="inline-flex items-center gap-1 rounded-md border border-zinc-800 bg-[#101114] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:border-zinc-700 hover:text-white"
            >
              <LogOut className="h-3 w-3" />
              Deactivate
            </button>
          </div>
        </div>

        <nav aria-label="Advertisement categories" className="flex flex-wrap gap-1.5">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectCategory(tab.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#38BDF8] text-[#101114] shadow-sm'
                    : 'bg-[#101114] text-zinc-300 hover:bg-zinc-800/80 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
