import { Cookie } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { useCookieConsent } from '@/hooks/useCookieConsent';

export function CookieConsentBanner() {
  const { isBannerOpen, status, acceptAll, acceptEssential, closePreferences } = useCookieConsent();

  if (!isBannerOpen) return null;

  return (
    <section
      aria-label="Cookie preferences banner"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-charcoal/15 bg-surfaceWhite/90 px-4 py-4 shadow-popover backdrop-blur-md sm:px-6"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-neonPinkText" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-charcoal/85">
            <p className="font-semibold text-charcoal">Privacy &amp; Cookie Settings</p>
            <p className="mt-0.5">
              Essential cookies keep your cart and account secure. Optional cookies help
              personalize your experience and make the site more enjoyable.{' '}
              <Link to="/cookie-policy" className="font-semibold text-neonPinkText underline">
                Cookie Policy
              </Link>
              .
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {status !== 'unset' && (
            <Button variant="ghost" size="sm" onClick={closePreferences}>
              Cancel
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={acceptEssential}>
            Essential Only
          </Button>
          <Button size="sm" onClick={acceptAll}>
            Accept All
          </Button>
        </div>
      </div>
    </section>
  );
}
