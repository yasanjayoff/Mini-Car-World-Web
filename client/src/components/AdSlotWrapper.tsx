import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { AdSpace } from '@/components/AdSpace';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { fetchAdPlacements, fetchPublicSettings } from '@/services/publicApi';
import { ensureAdSenseScript, isAdSuppressedPath, triggerAdSensePush } from '@/utils/adsenseLoader';

interface AdSlotWrapperProps {
  slotKey: string;
  variant?: 'banner' | 'sidebar' | 'in-article';
  fallbackMinHeight?: number;
  className?: string;
}

export function AdSlotWrapper({
  slotKey,
  variant = 'banner',
  fallbackMinHeight = 100,
  className,
}: AdSlotWrapperProps) {
  const { pathname } = useLocation();
  const { consentGranted } = useCookieConsent();
  const suppressed = isAdSuppressedPath(pathname);

  const { data: ads } = useQuery({
    queryKey: ['ad-placements'],
    queryFn: () => fetchAdPlacements(),
    staleTime: 120_000,
    enabled: !suppressed,
  });
  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchPublicSettings,
    staleTime: 120_000,
    enabled: !suppressed,
  });

  const placement = ads?.find((a) => a.slotKey === slotKey);
  const enabled = placement ? placement.enabled : true;
  const publisherId = settings?.adsensePublisherId;
  const adUnitId = placement?.adUnitId;

  useEffect(() => {
    if (suppressed || !enabled || !consentGranted || !publisherId || !adUnitId) {
      return;
    }
    const loaded = ensureAdSenseScript(publisherId);
    if (loaded) {
      triggerAdSensePush();
    }
  }, [suppressed, enabled, consentGranted, publisherId, adUnitId]);

  if (suppressed || !enabled) {
    return null;
  }

  return (
    <AdSpace
      slotKey={slotKey}
      adUnitId={adUnitId}
      publisherId={publisherId}
      enabled={enabled}
      consentGranted={consentGranted}
      minHeightPx={placement?.minHeightPx ?? fallbackMinHeight}
      variant={variant}
      className={className}
    />
  );
}
