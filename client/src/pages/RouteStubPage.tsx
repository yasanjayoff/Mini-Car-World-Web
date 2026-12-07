import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Breadcrumbs, Card, PageLayout, SectionHeading } from '@/components';

interface RouteStubPageProps {
  title: string;
  description: string;
  phaseLabel: string;
}

export function RouteStubPage({ title, description, phaseLabel }: RouteStubPageProps) {
  return (
    <>
      <Helmet>
        <title>{title} | Mini Car World</title>
      </Helmet>
      <PageLayout narrow>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: title }]} />
        <Card>
          <SectionHeading eyebrow={phaseLabel} title={title} subtitle={description} />
          <div className="flex flex-wrap gap-3">
            <Link
              to="/shop"
              className="inline-flex h-10 items-center rounded-xl bg-neonPinkStrong px-4 text-sm font-semibold text-surfaceWhite"
            >
              Browse Mini Car Shop
            </Link>
            <Link
              to="/real-cars"
              className="inline-flex h-10 items-center rounded-xl border border-charcoal/20 px-4 text-sm font-semibold text-charcoal"
            >
              Explore Real Cars
            </Link>
          </div>
        </Card>
      </PageLayout>
    </>
  );
}
