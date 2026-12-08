import { createContext } from 'react';

export type CookieConsentStatus = 'unset' | 'essential' | 'accepted';

export interface CookieConsentContextValue {
  status: CookieConsentStatus;
  consentGranted: boolean;
  isBannerOpen: boolean;
  acceptAll: () => void;
  acceptEssential: () => void;
  openPreferences: () => void;
  closePreferences: () => void;
}

export const CookieConsentContext = createContext<CookieConsentContextValue | undefined>(undefined);
