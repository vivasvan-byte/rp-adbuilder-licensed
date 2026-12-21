import { clothingTypes } from './adFormatting';
import { useCallback, useEffect, useState } from 'react';
import { AutoPanel } from './categories/AutoPanel';
import { BusinessPanel } from './categories/BusinessPanel';
import { DatingPanel } from './categories/DatingPanel';
import { ItemsPanel } from './categories/ItemsPanel';
import { RealEstatePanel } from './categories/RealEstatePanel';
import { ServicesPanel } from './categories/ServicesPanel';
import { TemplatesPanel } from './categories/TemplatesPanel';
import { WorkPanel } from './categories/WorkPanel';
import { ActivationScreen } from './components/ActivationScreen';
import { HeaderNav } from './components/HeaderNav';
import { PreviewBar } from './components/PreviewBar';
import {
  clearLicenseSession,
  deactivateCurrentDevice,
  fetchProtectedCatalog,
  generateProtectedAdRemote,
  getStoredLicenseSession,
  LicenseAuthError,
  LicenseSessionInfo,
  renewLicenseSession,
  verifyLicenseSession,
} from './services/licenseClient';
import {
  AdCategory,
  AutoState,
  BusinessState,
  DatingState,
  EngineResult,
  INITIAL_AUTO_STATE,
  INITIAL_BUSINESS_STATE,
  INITIAL_DATING_STATE,
  INITIAL_ITEMS_STATE,
  INITIAL_REAL_ESTATE_STATE,
  INITIAL_SERVICES_STATE,
  INITIAL_WORK_STATE,
  ItemsTabState,
  ProtectedCatalog,
  RealEstateState,
  ServicesState,
  WorkState,
} from './types/adTypes';

const EMPTY_RESULT: EngineResult = {
  text: '',
  charCount: 0,
  validations: [],
  hasErrors: false,
  copyDisabled: true,
};

export function App() {
  const [licenseSession, setLicenseSession] = useState<LicenseSessionInfo | null>(null);
  const [catalog, setCatalog] = useState<ProtectedCatalog | null>(null);
  const [checkingStartup, setCheckingStartup] = useState(true);
  const [lockStatusLabel, setLockStatusLabel] = useState('Unlicensed');
  const [lockMessage, setLockMessage] = useState('');

  const [activeCategory, setActiveCategory] = useState<AdCategory>('real_estate');
  const [realEstate, setRealEstate] = useState<RealEstateState>(INITIAL_REAL_ESTATE_STATE);
  const [auto, setAuto] = useState<AutoState>(INITIAL_AUTO_STATE);
  const [items, setItems] = useState<ItemsTabState>(INITIAL_ITEMS_STATE);
  const [business, setBusiness] = useState<BusinessState>(INITIAL_BUSINESS_STATE);
  const [work, setWork] = useState<WorkState>(INITIAL_WORK_STATE);
  const [dating, setDating] = useState<DatingState>(INITIAL_DATING_STATE);
  const [services, setServices] = useState<ServicesState>(INITIAL_SERVICES_STATE);
  const [result, setResult] = useState<EngineResult>(EMPTY_RESULT);

  const lockToActivation = useCallback((code: string, message: string) => {
    clearLicenseSession();
    setLicenseSession(null);
    setCatalog(null);
    setResult(EMPTY_RESULT);
    if (/EXPIRED/i.test(code) || /expired/i.test(message)) setLockStatusLabel('Expired');
    else if (/REVOKED/i.test(code) || /revoked/i.test(message)) setLockStatusLabel('Revoked');
    else if (/SUSPENDED/i.test(code) || /suspended/i.test(message)) setLockStatusLabel('Suspended');
    else setLockStatusLabel('Unlicensed');
    setLockMessage(message);
  }, []);

  const unlockWithSession = useCallback(
    async (session: LicenseSessionInfo) => {
      try {
        const fetchedCatalog = await fetchProtectedCatalog(session.sessionToken);
        setLicenseSession(session);
        setCatalog(fetchedCatalog);
        setLockMessage('');
      } catch (err) {
        if (err instanceof LicenseAuthError) {
          lockToActivation(err.code, err.message);
        } else {
          lockToActivation('ERROR', 'Unable to connect to license verification server.');
        }
      }
    },
    [lockToActivation]
  );

  // Startup verification of persisted session
  useEffect(() => {
    let active = true;
    (async () => {
      const stored = getStoredLicenseSession();
      if (!stored) {
        if (active) setCheckingStartup(false);
        return;
      }
      try {
        const verified = await verifyLicenseSession(stored.sessionToken);
        if (active) {
          await unlockWithSession(verified);
        }
      } catch (err) {
        if (active) {
          const code = err instanceof LicenseAuthError ? err.code : 'ERROR';
          const msg = err instanceof Error ? err.message : 'Session invalid.';
          lockToActivation(code, msg);
        }
      } finally {
        if (active) setCheckingStartup(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [unlockWithSession, lockToActivation]);

  // Periodic background license verification & session renewal
  useEffect(() => {
    if (!licenseSession) return;
    const interval = setInterval(async () => {
      try {
        const remainingMs = new Date(licenseSession.sessionExpiresAt).getTime() - Date.now();
        if (remainingMs < 5 * 60_000) {
          const renewed = await renewLicenseSession(licenseSession);
          setLicenseSession(renewed);
        } else {
          const verified = await verifyLicenseSession(licenseSession.sessionToken);
          setLicenseSession(verified);
        }
      } catch (err) {
        const code = err instanceof LicenseAuthError ? err.code : 'EXPIRED';
        const msg = err instanceof Error ? err.message : 'License session expired or revoked.';
        lockToActivation(code, msg);
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, [licenseSession, lockToActivation]);

  // Authenticated backend session verification + updated policy generation on every change
  useEffect(() => {
    if (!licenseSession || !catalog || activeCategory === 'templates') return;
    if (activeCategory === 'items' && (items.mode === 'standard' ||
        (['beach_market', 'private_stall'].includes(items.mode) && !items.varietyOfItems)) &&
        items.slots.some(slot => slot.source === 'clothing' && clothingTypes(slot.typeNumber) === null)) {
      setResult(EMPTY_RESULT);
      return;
    }
    let cancelled = false;

    const currentPayload =
      activeCategory === 'real_estate'
        ? realEstate
        : activeCategory === 'auto'
        ? auto
        : activeCategory === 'items'
        ? items
        : activeCategory === 'business'
        ? business
        : activeCategory === 'work'
        ? work
        : activeCategory === 'dating'
        ? dating
        : services;

    (async () => {
      try {
        const nextResult = await generateProtectedAdRemote(
          licenseSession.sessionToken,
          activeCategory,
          currentPayload
        );
        if (!cancelled) {
          setResult(nextResult);
        }
      } catch (err) {
        if (!cancelled && err instanceof LicenseAuthError) {
          lockToActivation(err.code, err.message);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    licenseSession,
    catalog,
    activeCategory,
    realEstate,
    auto,
    items,
    business,
    work,
    dating,
    services,
    lockToActivation,
  ]);

  const handleClearAll = () => {
    switch (activeCategory) {
      case 'real_estate':
        setRealEstate(INITIAL_REAL_ESTATE_STATE);
        break;
      case 'auto':
        setAuto(INITIAL_AUTO_STATE);
        break;
      case 'items':
        setItems(INITIAL_ITEMS_STATE);
        break;
      case 'business':
        setBusiness(INITIAL_BUSINESS_STATE);
        break;
      case 'work':
        setWork(INITIAL_WORK_STATE);
        break;
      case 'dating':
        setDating(INITIAL_DATING_STATE);
        break;
      case 'services':
        setServices((prev) => ({
          ...INITIAL_SERVICES_STATE,
          importedTemplates: prev.importedTemplates,
        }));
        break;
    }
  };

  const handleDeactivate = async () => {
    if (licenseSession) {
      await deactivateCurrentDevice(licenseSession.sessionToken);
    }
    lockToActivation('Unlicensed', 'Session ended. Enter your bound activation key to unlock.');
  };

  if (checkingStartup) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#101114] text-xs text-zinc-400">
        Verifying license session...
      </div>
    );
  }

  if (!licenseSession || !catalog) {
    return (
      <ActivationScreen
        initialStatusLabel={lockStatusLabel}
        initialMessage={lockMessage}
        onActivated={(session) => {
          unlockWithSession(session);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#101114] text-zinc-100">
      <HeaderNav
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        licenseSession={licenseSession}
        onDeactivate={handleDeactivate}
      />

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-5">
        <div className="rounded-xl border border-zinc-800/90 bg-[#191B20] p-4 sm:p-5">
          {activeCategory === 'real_estate' && (
            <RealEstatePanel state={realEstate} catalog={catalog} onChange={setRealEstate} />
          )}
          {activeCategory === 'auto' && (
            <AutoPanel state={auto} catalog={catalog} onChange={setAuto} />
          )}
          {activeCategory === 'items' && (
            <ItemsPanel state={items} catalog={catalog} onChange={setItems} />
          )}
          {activeCategory === 'business' && (
            <BusinessPanel state={business} catalog={catalog} onChange={setBusiness} />
          )}
          {activeCategory === 'work' && (
            <WorkPanel state={work} catalog={catalog} onChange={setWork} />
          )}
          {activeCategory === 'dating' && (
            <DatingPanel state={dating} catalog={catalog} onChange={setDating} />
          )}
          {activeCategory === 'services' && (
            <ServicesPanel state={services} onChange={setServices} />
          )}
          {activeCategory === 'templates' && <TemplatesPanel templates={catalog.activeTemplates ?? []} />}
        </div>

        {activeCategory !== 'templates' && (
          <PreviewBar result={result} onClearAll={handleClearAll} />
        )}
      </main>
    </div>
  );
}

export default App;
