const ADSENSE_SCRIPT_ID = 'mcw-adsense-script';

const AD_SUPPRESSED_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/cart',
  '/checkout',
  '/order-confirmation',
  '/account',
  '/admin',
];

export function isAdSuppressedPath(pathname: string): boolean {
  return AD_SUPPRESSED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

/**
 * Loads the Google AdSense script at most once when a valid publisher ID is configured
 * and the visitor has explicitly consented to non-essential / advertising cookies.
 */
export function ensureAdSenseScript(publisherId?: string): boolean {
  if (typeof document === 'undefined') return false;
  const trimmed = publisherId?.trim();
  if (!trimmed || !/^ca-pub-\d{8,}$/i.test(trimmed)) {
    return false;
  }

  if (document.getElementById(ADSENSE_SCRIPT_ID)) {
    return true;
  }

  const script = document.createElement('script');
  script.id = ADSENSE_SCRIPT_ID;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(trimmed)}`;
  document.head.appendChild(script);
  return true;
}

export function triggerAdSensePush(): void {
  if (typeof window === 'undefined') return;
  try {
    const win = window as unknown as { adsbygoogle?: Array<Record<string, unknown>> };
    win.adsbygoogle = win.adsbygoogle || [];
    win.adsbygoogle.push({});
  } catch {
    // ignore duplicate push or blocked ad-blocker error
  }
}
