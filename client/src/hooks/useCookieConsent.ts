import { useContext } from 'react';
import { CookieConsentContext } from '@/contexts/cookieConsentContextDef';

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    return {
      status: 'unset' as const,
      consentGranted: false,
      isBannerOpen: false,
      acceptAll: () => undefined,
      acceptEssential: () => undefined,
      openPreferences: () => undefined,
      closePreferences: () => undefined,
    };
  }
  return ctx;
}
