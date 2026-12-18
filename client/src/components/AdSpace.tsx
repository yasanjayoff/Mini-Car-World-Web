import { cn } from '@/utils/cn';

export interface AdSpaceProps {
  slotKey: string;
  adUnitId?: string;
  publisherId?: string;
  enabled?: boolean;
  consentGranted?: boolean;
  minHeightPx?: number;
  variant?: 'banner' | 'sidebar' | 'in-article';
  className?: string;
}

/**
 * Reusable, layout-shift-free AdSense-ready container.
 * Clearly labelled as an advertisement and never mimics buttons or product cards.
 */
export function AdSpace({
  slotKey,
  adUnitId,
  publisherId,
  enabled = true,
  consentGranted = false,
  minHeightPx = 100,
  variant = 'banner',
  className,
}: AdSpaceProps) {
  if (!enabled) return null;

  const isLiveConfigured = Boolean(publisherId && adUnitId && consentGranted);

  return (
    <aside
      aria-label="Advertisement"
      data-ad-slot={slotKey}
      style={{ minHeight: `${minHeightPx}px` }}
      className={cn(
        'my-6 flex w-full flex-col items-center justify-center rounded-xl border border-charcoal/10 bg-surfaceWhite/55 px-4 py-3 text-center backdrop-blur-sm',
        variant === 'sidebar' && 'my-0 min-h-[250px]',
        className,
      )}
    >
      <span className="mb-1 text-[10px] font-semibold uppercase tracking-widest text-charcoal/55">
        Advertisement
      </span>
      {isLiveConfigured ? (
        <ins
          className="adsbygoogle block w-full"
          data-ad-client={publisherId}
          data-ad-slot={adUnitId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      ) : (
        <p className="text-xs text-charcoal/55">
          Reserved ad slot ({slotKey}) · {minHeightPx}px min-height
        </p>
      )}
    </aside>
  );
}
