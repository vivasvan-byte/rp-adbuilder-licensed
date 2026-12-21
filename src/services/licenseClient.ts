import { AdCategory, EngineResult, ProtectedCatalog } from '../types/adTypes';

const APP_SLUG = 'rp-adbuilder';
const SESSION_KEY = 'rpad_license_session';
const INSTALL_ID_KEY = 'rpad_browser_install_id';

const IS_PROD = Boolean(import.meta.env.PROD);
const RAW_API_URL = (import.meta.env.VITE_LICENSE_API_URL as string | undefined)?.trim() ?? '';
const API_BASE = RAW_API_URL || (import.meta.env.DEV ? 'http://127.0.0.1:8787' : '');
const SUPABASE_ANON_KEY =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export interface LicenseSessionInfo {
  sessionToken: string;
  status: string;
  isLifetime: boolean;
  firstActivatedAt: string | null;
  expiresAt: string | null;
  sessionExpiresAt: string;
  maxDevices: number;
  customerName: string;
}

export class LicenseAuthError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

function assertApiConfigured(): string {
  if (!API_BASE) {
    throw new LicenseAuthError(
      'UNCONFIGURED',
      'Licensing service URL is not configured. Access denied (fail-closed).'
    );
  }
  if (IS_PROD && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/i.test(API_BASE)) {
    throw new LicenseAuthError(
      'INVALID_CONFIG',
      'Localhost licensing backend is not permitted in production builds.'
    );
  }
  return API_BASE;
}

/**
 * Generates and persists a browser installation identifier for web activation limits.
 * SECURITY NOTE: Browser storage identifiers are NOT equivalent to a tamper-resistant hardware ID;
 * clearing browser storage or switching browsers creates a new installation identifier, which will
 * be rejected by the server's strict 1-device binding until an administrator resets the device.
 */
export function getBrowserInstallationId(): string {
  let existing = localStorage.getItem(INSTALL_ID_KEY);
  if (!existing) {
    const id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    existing = `web-${id}`;
    localStorage.setItem(INSTALL_ID_KEY, existing);
  }
  return existing;
}

export function getStoredLicenseSession(): LicenseSessionInfo | null {
  const raw = localStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as LicenseSessionInfo;
    return parsed?.sessionToken ? parsed : null;
  } catch {
    return null;
  }
}

export function saveLicenseSession(info: LicenseSessionInfo): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(info));
}

export function clearLicenseSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

function buildHeaders(deviceId: string, token?: string): Record<string, string> {
  return {
    'Content-Type': 'application/json',
    'x-device-id': deviceId,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {}),
  };
}

export async function activateLicenseKey(licenseKey: string): Promise<LicenseSessionInfo> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  const res = await fetch(`${base}/functions/v1/license-activate`, {
    method: 'POST',
    headers: buildHeaders(deviceId),
    body: JSON.stringify({
      licenseKey: licenseKey.trim(),
      appSlug: APP_SLUG,
      deviceId,
      deviceLabel: typeof navigator !== 'undefined' ? navigator.userAgent.slice(0, 60) : 'Web Browser',
      platform: 'web',
    }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    throw new LicenseAuthError(data.code ?? 'ACTIVATION_FAILED', data.message ?? 'Activation failed.');
  }
  const info: LicenseSessionInfo = {
    sessionToken: data.sessionToken,
    status: data.licenseStatus ?? 'active',
    isLifetime: Boolean(data.isLifetime),
    firstActivatedAt: data.firstActivatedAt ?? null,
    expiresAt: data.expiresAt ?? null,
    sessionExpiresAt: data.sessionExpiresAt,
    maxDevices: 1,
    customerName: String(data.customerName ?? ''),
  };
  saveLicenseSession(info);
  return info;
}

export async function verifyLicenseSession(sessionToken: string): Promise<LicenseSessionInfo> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  const res = await fetch(`${base}/functions/v1/license-verify`, {
    method: 'POST',
    headers: buildHeaders(deviceId, sessionToken),
    body: JSON.stringify({ appSlug: APP_SLUG, deviceId }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    clearLicenseSession();
    throw new LicenseAuthError(data.code ?? 'UNAUTHORIZED', data.message ?? 'License verification failed.');
  }
  const info: LicenseSessionInfo = {
    sessionToken,
    status: data.status,
    isLifetime: Boolean(data.isLifetime),
    firstActivatedAt: data.firstActivatedAt ?? null,
    expiresAt: data.expiresAt ?? null,
    sessionExpiresAt: data.sessionExpiresAt,
    maxDevices: 1,
    customerName: String(data.customerName ?? ''),
  };
  saveLicenseSession(info);
  return info;
}

export async function renewLicenseSession(current: LicenseSessionInfo): Promise<LicenseSessionInfo> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  const res = await fetch(`${base}/functions/v1/license-renew-session`, {
    method: 'POST',
    headers: buildHeaders(deviceId, current.sessionToken),
    body: JSON.stringify({ appSlug: APP_SLUG, deviceId }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    clearLicenseSession();
    throw new LicenseAuthError(data.code ?? 'SESSION_EXPIRED', data.message ?? 'Session renewal failed.');
  }
  const updated: LicenseSessionInfo = {
    ...current,
    sessionToken: data.sessionToken,
    sessionExpiresAt: data.sessionExpiresAt,
    expiresAt: data.expiresAt ?? current.expiresAt,
    status: data.licenseStatus ?? current.status,
  };
  saveLicenseSession(updated);
  return updated;
}

export async function deactivateCurrentDevice(sessionToken: string): Promise<void> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  await fetch(`${base}/functions/v1/license-deactivate`, {
    method: 'POST',
    headers: buildHeaders(deviceId, sessionToken),
    body: JSON.stringify({ appSlug: APP_SLUG, deviceId }),
  }).catch(() => undefined);
  clearLicenseSession();
}

export async function fetchProtectedCatalog(sessionToken: string): Promise<ProtectedCatalog> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  const res = await fetch(`${base}/functions/v1/protected-ad-catalog`, {
    method: 'GET',
    headers: buildHeaders(deviceId, sessionToken),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    if (res.status === 401 || res.status === 403) clearLicenseSession();
    throw new LicenseAuthError(data.code ?? 'UNAUTHORIZED', data.message ?? 'Unable to load catalog.');
  }
  return data.catalog as ProtectedCatalog;
}

export async function generateProtectedAdRemote(
  sessionToken: string,
  category: AdCategory,
  state: unknown
): Promise<EngineResult> {
  const base = assertApiConfigured();
  const deviceId = getBrowserInstallationId();
  const res = await fetch(`${base}/functions/v1/protected-ad-generate`, {
    method: 'POST',
    headers: buildHeaders(deviceId, sessionToken),
    body: JSON.stringify({ category, state, deviceId }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) {
    if (res.status === 401 || res.status === 403) clearLicenseSession();
    throw new LicenseAuthError(data.code ?? 'UNAUTHORIZED', data.message ?? 'License check failed.');
  }
  return data.result as EngineResult;
}
