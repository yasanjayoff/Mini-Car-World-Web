import { useQuery } from '@tanstack/react-query';
import { AdSpace } from '@/components/AdSpace';
import { fetchAdPlacements, fetchPublicSettings } from '@/services/publicApi';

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
  const { data: ads } = useQuery({
    queryKey: ['ad-placements'],
    queryFn: () => fetchAdPlacements(),
    staleTime: 120_000,
  });
  const { data: settings } = useQuery({
    queryKey: ['public-settings'],
    queryFn: fetchPublicSettings,
    staleTime: 120_000,
  });

  const placement = ads?.find((a) => a.slotKey === slotKey);
  if (placement && !placement.enabled) {
    return null;
  }

  return (
    <AdSpace
      slotKey={slotKey}
      adUnitId={placement?.adUnitId}
      publisherId={settings?.adsensePublisherId}
      enabled={placement ? placement.enabled : true}
      minHeightPx={placement?.minHeightPx ?? fallbackMinHeight}
      variant={variant}
      className={className}
    />
  );
}
