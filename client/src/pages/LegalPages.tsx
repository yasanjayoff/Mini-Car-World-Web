import type { ReactNode } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Badge, Breadcrumbs, Button, Card, PageLayout, SectionHeading } from '@/components';
import { useCookieConsent } from '@/hooks/useCookieConsent';
import { buildCanonicalUrl } from '@/utils/seo';

interface LegalShellProps {
  title: string;
  description: string;
  canonicalPath: string;
  breadcrumbLabel: string;
  lastReviewed: string;
  children: ReactNode;
}

function LegalShell({
  title,
  description,
  canonicalPath,
  breadcrumbLabel,
  lastReviewed,
  children,
}: LegalShellProps) {
  const canonicalUrl = buildCanonicalUrl(canonicalPath);

  return (
    <PageLayout>
      <Helmet>
        <title>{title} | Mini Car World</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={`${title} | Mini Car World`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={canonicalUrl} />
      </Helmet>

      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: breadcrumbLabel }]} />

      <SectionHeading eyebrow="Legal & Compliance" title={title} subtitle={description} />

      <div className="mb-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-100">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="warning">Draft — Subject to Legal Review</Badge>
          <span className="font-semibold">Pre-Launch Compliance Notice</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-amber-900 dark:text-amber-200/90">
          This policy template is drafted for initial development and must be reviewed and approved
          by qualified legal counsel prior to commercial launch in Sri Lanka or international
          markets. Document version reviewed: {lastReviewed}.
        </p>
      </div>

      <Card className="prose prose-sm max-w-none space-y-5 p-6 text-charcoal/85 sm:p-8">
        {children}
      </Card>
    </PageLayout>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="How Mini Car World collects, processes, and safeguards personal information, order records, and advertising data."
      canonicalPath="/privacy-policy"
      breadcrumbLabel="Privacy Policy"
      lastReviewed="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">1. Data We Collect</h2>
        <p>
          When you register an account, subscribe to our newsletter, submit a contact enquiry, or
          place an order for collectible miniature cars, we collect only the information needed to
          fulfil your request: your name, email address, Sri Lankan delivery address, phone number,
          and order history. Passwords are hashed using bcrypt before storage and are never stored
          in plaintext.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          2. Payments &amp; Third-Party Gateways
        </h2>
        <p>
          Online card payments are processed via PayHere Sri Lanka. Mini Car World does not store
          raw payment card numbers or CVV codes on its servers. Cash on Delivery (COD) and Bank
          Transfer orders store only internal order references and fulfilment status.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          3. Google AdSense &amp; Third-Party Advertising
        </h2>
        <p>
          When advertising placements are configured and you grant consent for optional advertising
          cookies, third-party vendors (including Google) may use cookies to serve ads based on your
          prior visits to Mini Car World or other websites. You may withdraw advertising consent at
          any time using our Cookie Preferences control or visit Google&apos;s Ads Settings. Ads are
          never displayed on login, registration, cart, checkout, account, or admin pages.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          4. Your Rights &amp; Contact
        </h2>
        <p>
          You may request access to, correction of, or deletion of your account information by
          signing in to{' '}
          <Link to="/account/profile" className="font-semibold text-neonPinkText underline">
            My Profile
          </Link>{' '}
          or contacting us through our{' '}
          <Link to="/contact" className="font-semibold text-neonPinkText underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </LegalShell>
  );
}

export function CookiePolicyPage() {
  const { status, openPreferences } = useCookieConsent();

  return (
    <LegalShell
      title="Cookie Policy"
      description="Details on strictly necessary authentication/CSRF cookies and optional advertising cookies on Mini Car World."
      canonicalPath="/cookie-policy"
      breadcrumbLabel="Cookie Policy"
      lastReviewed="December 2026"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-charcoal/10 bg-lightGrey p-4">
        <div className="text-sm">
          <span className="font-semibold text-charcoal">Current Cookie Preference: </span>
          <Badge variant={status === 'accepted' ? 'success' : 'neutral'}>
            {status === 'accepted'
              ? 'All Cookies Accepted'
              : status === 'essential'
                ? 'Essential Cookies Only'
                : 'Not Yet Selected'}
          </Badge>
        </div>
        <Button size="sm" onClick={openPreferences}>
          Update Cookie Preferences
        </Button>
      </div>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          1. Strictly Necessary Cookies
        </h2>
        <p>
          Mini Car World uses HttpOnly authentication cookies (`mcw_access`, `mcw_refresh`) and a
          double-submit CSRF token (`mcw_csrf`) so your customer session and cart remain protected
          against cross-site request forgery. These cannot be disabled if you sign in or use
          authenticated checkout.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">2. Local Storage</h2>
        <p>
          Guest shopping cart items (`mcw_guest_cart`), recently viewed miniature cars, and your
          cookie consent choice are stored locally in your browser until cleared or merged on login.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          3. Optional Advertising Cookies
        </h2>
        <p>
          Advertising scripts (such as Google AdSense) remain inactive unless you choose
          &ldquo;Accept All&rdquo; in our Cookie Preferences banner and an AdSense publisher ID is
          configured by site administration.
        </p>
      </section>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell
      title="Terms & Conditions"
      description="Terms governing collectible miniature car purchases, pricing in Sri Lankan Rupees (LKR), and informational automobile specifications."
      canonicalPath="/terms"
      breadcrumbLabel="Terms & Conditions"
      lastReviewed="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          1. Orders, Pricing &amp; Stock
        </h2>
        <p>
          All miniature car prices are listed in Sri Lankan Rupees (LKR). Final order subtotals,
          delivery fees, and stock reservations are calculated and validated exclusively by our
          server at checkout. Orders may be cancelled automatically if online payment verification
          fails or is abandoned.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          2. Collectible Nature &amp; Age Advisory
        </h2>
        <p>
          Die-cast scale models (1:18, 1:24, 1:43, 1:64) contain small parts and precision trim
          intended for adult collectors rather than young children.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          3. Real Car Reference Encyclopedia
        </h2>
        <p>
          Full-size automobile data published in the Real Cars section and Car Comparison tool cites
          official manufacturer press releases and specifications where verifiable, or marks
          unverified attributes as &ldquo;Not available&rdquo;. Specifications vary by market, model
          year, and trim and are provided strictly for informational reference. Manufacturer names
          and model trademarks remain the property of their respective owners.
        </p>
      </section>
    </LegalShell>
  );
}

export function ShippingReturnsPage() {
  return (
    <LegalShell
      title="Shipping & Returns"
      description="Islandwide collector-grade delivery across Sri Lanka, inspection requirements, and return eligibility."
      canonicalPath="/shipping-returns"
      breadcrumbLabel="Shipping & Returns"
      lastReviewed="December 2026"
    >
      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">1. Sri Lankan Delivery</h2>
        <p>
          Miniature cars are double-boxed with protective cushioning and dispatched islandwide
          across Sri Lanka. Standard flat delivery rates and free-delivery thresholds (when
          applicable) are calculated transparently on your cart and checkout screens prior to order
          confirmation.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">2. Payment Methods</h2>
        <p>
          Supported payment methods shown at checkout include Cash on Delivery (COD), Bank Transfer
          (using order reference narration), and PayHere Sri Lanka online checkout where enabled.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-bold text-charcoal">
          3. Returns &amp; Transit Damage
        </h2>
        <p>
          If a die-cast model arrives damaged in transit or differs from your order, please contact
          our support team within 7 days of delivery with clear photographs of the outer box, seal,
          and model via the{' '}
          <Link to="/contact" className="font-semibold text-neonPinkText underline">
            Contact page
          </Link>
          . Pre-owned or sealed-box items returned for change of mind must remain unopened in their
          original factory packaging.
        </p>
      </section>
    </LegalShell>
  );
}
