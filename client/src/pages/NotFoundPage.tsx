import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { PageLayout } from '@/components';

export function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>Page Not Found | Mini Car World</title>
      </Helmet>
      <PageLayout narrow className="py-20 text-center">
        <p className="font-display text-6xl font-extrabold text-neonPinkText">404</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-charcoal">
          Showroom Bay Not Found
        </h1>
        <p className="mt-2 text-sm text-charcoal/70">
          The page you requested does not exist or has been moved.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/"
            className="inline-flex h-11 items-center rounded-xl bg-neonPinkStrong px-5 text-sm font-semibold text-surfaceWhite"
          >
            Back to Home
          </Link>
          <Link
            to="/shop"
            className="inline-flex h-11 items-center rounded-xl border border-charcoal/20 px-5 text-sm font-semibold text-charcoal"
          >
            Explore Shop
          </Link>
        </div>
      </PageLayout>
    </>
  );
}
