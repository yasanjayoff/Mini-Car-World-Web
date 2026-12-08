import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CookieConsentContext } from './cookieConsentContextDef';
import type { CookieConsentStatus } from './cookieConsentContextDef';

const STORAGE_KEY = 'mcw_cookie_consent_v1';

function readStoredConsent(): CookieConsentStatus {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'accepted' || raw === 'essential') {
      return raw;
    }
  } catch {
    // ignore storage errors in restricted contexts
  }
  return 'unset';
}

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<CookieConsentStatus>(() => readStoredConsent());
  const [forceOpen, setForceOpen] = useState(false);

  const persistStatus = useCallback((next: 'accepted' | 'essential') => {
    setStatus(next);
    setForceOpen(false);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        setStatus(readStoredConsent());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const acceptAll = useCallback(() => persistStatus('accepted'), [persistStatus]);
  const acceptEssential = useCallback(() => persistStatus('essential'), [persistStatus]);
  const openPreferences = useCallback(() => setForceOpen(true), []);
  const closePreferences = useCallback(() => setForceOpen(false), []);

  const value = useMemo(
    () => ({
      status,
      consentGranted: status === 'accepted',
      isBannerOpen: status === 'unset' || forceOpen,
      acceptAll,
      acceptEssential,
      openPreferences,
      closePreferences,
    }),
    [status, forceOpen, acceptAll, acceptEssential, openPreferences, closePreferences],
  );

  return <CookieConsentContext.Provider value={value}>{children}</CookieConsentContext.Provider>;
}
