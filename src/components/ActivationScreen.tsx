import { KeyRound, ShieldAlert } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { activateLicenseKey, LicenseSessionInfo } from '../services/licenseClient';

interface ActivationScreenProps {
  initialStatusLabel?: string;
  initialMessage?: string;
  onActivated: (session: LicenseSessionInfo) => void;
}

export function ActivationScreen({
  initialStatusLabel = 'Unlicensed',
  initialMessage = '',
  onActivated,
}: ActivationScreenProps) {
  const [licenseKey, setLicenseKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusLabel, setStatusLabel] = useState(initialStatusLabel);
  const [errorMessage, setErrorMessage] = useState(initialMessage);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!licenseKey.trim()) return;
    setLoading(true);
    setErrorMessage('');
    try {
      const session = await activateLicenseKey(licenseKey);
      onActivated(session);
    } catch (err) {
      const msg = (err as Error).message || 'Invalid or expired license key.';
      setErrorMessage(msg);
      if (/expired/i.test(msg)) setStatusLabel('Expired');
      else if (/revoked/i.test(msg)) setStatusLabel('Revoked');
      else if (/suspended/i.test(msg)) setStatusLabel('Suspended');
      else setStatusLabel('Invalid');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#101114] px-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-800/90 bg-[#191B20] p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#38BDF8]/15 text-sm font-bold text-[#38BDF8] ring-1 ring-[#38BDF8]/30">
              RP
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">RP AdBuilder</h1>
              <p className="text-xs text-zinc-400">Licensed Edition — Activation Required</p>
            </div>
          </div>

          <span
            data-testid="license-status-badge"
            className="rounded-md border border-zinc-700 bg-[#101114] px-2.5 py-1 text-[11px] font-medium text-zinc-300"
          >
            {statusLabel}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="activation-key-input"
              className="mb-1.5 block text-xs font-medium tracking-wide text-zinc-400"
            >
              Activation Key
            </label>
            <input
              id="activation-key-input"
              type="text"
              required
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              placeholder="e.g. VLM-RPAD-XXXX-XXXX-XXXX"
              className="w-full rounded-lg border border-zinc-800 bg-[#101114] px-3.5 py-2.5 font-mono text-sm text-zinc-100 placeholder-zinc-500 outline-none focus:border-[#38BDF8]"
            />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-200"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-red-300" />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || !licenseKey.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#101114] transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500"
          >
            <KeyRound className="h-3.5 w-3.5" />
            {loading ? 'Activating...' : 'Activate'}
          </button>
        </form>
      </div>
    </div>
  );
}
