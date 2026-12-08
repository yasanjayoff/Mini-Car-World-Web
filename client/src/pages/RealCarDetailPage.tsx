import { useQuery } from '@tanstack/react-query';
import { ExternalLink, GitCompare, ShieldCheck } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import {
  buildAbsoluteAssetUrl,
  buildBreadcrumbJsonLd,
  buildCanonicalUrl,
  buildRealCarJsonLd,
} from '@/utils/seo';
import { Link, useParams } from 'react-router-dom';
import {
  Badge,
  Breadcrumbs,
  CarCard,
  Card,
  DataTable,
  ErrorState,
  PageLayout,
  SectionHeading,
  Skeleton,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { fetchRealCarLookup, mapCarToCard } from '@/services/publicApi';
import { formatSpecValue } from '@/utils/format';

interface SpecRow {
  label: string;
  value: string;
}

export function RealCarDetailPage() {
  const { manufacturer = '', model = '' } = useParams();

  const query = useQuery({
    queryKey: ['real-car-detail', manufacturer, model],
    queryFn: () => fetchRealCarLookup(manufacturer, model),
    enabled: Boolean(manufacturer && model),
  });

  if (query.isLoading) {
    return (
      <PageLayout>
        <Skeleton className="h-64 w-full" />
      </PageLayout>
    );
  }

  if (query.isError || !query.data) {
    return (
      <PageLayout>
        <ErrorState
          title="Vehicle record not found"
          message="This model or generation could not be loaded."
          onRetry={() => void query.refetch()}
        />
      </PageLayout>
    );
  }

  const { car, similarCars, relatedArticles, generations } = query.data;
  const yearsLabel = `${car.productionYears.start}–${car.productionYears.end ?? 'Present'}`;
  const mainImage = car.images[0]?.url ?? '/images/placeholders/realcar-studio.svg';

  const engineRows: SpecRow[] = [
    { label: 'Engine Type', value: formatSpecValue(car.engine.type) },
    { label: 'Displacement', value: formatSpecValue(car.engine.capacityCc, 'cc') },
    { label: 'Cylinders', value: formatSpecValue(car.engine.cylinders) },
    { label: 'Max Power', value: formatSpecValue(car.engine.maxPowerHp, 'hp') },
    { label: 'Max Torque', value: formatSpecValue(car.engine.maxTorqueNm, 'Nm') },
    { label: 'Fuel Type', value: formatSpecValue(car.engine.fuelType) },
  ];

  const performanceRows: SpecRow[] = [
    { label: '0–100 km/h', value: formatSpecValue(car.performance.zeroToHundredSec, 'sec') },
    { label: 'Top Speed', value: formatSpecValue(car.performance.topSpeedKmh, 'km/h') },
    { label: 'Transmission', value: formatSpecValue(car.performance.transmission) },
    { label: 'Drivetrain', value: formatSpecValue(car.performance.drivetrain) },
  ];

  const dimensionRows: SpecRow[] = [
    { label: 'Length', value: formatSpecValue(car.dimensions.lengthMm, 'mm') },
    { label: 'Width', value: formatSpecValue(car.dimensions.widthMm, 'mm') },
    { label: 'Height', value: formatSpecValue(car.dimensions.heightMm, 'mm') },
    { label: 'Wheelbase', value: formatSpecValue(car.dimensions.wheelbaseMm, 'mm') },
    { label: 'Kerb Weight', value: formatSpecValue(car.dimensions.kerbWeightKg, 'kg') },
    { label: 'Boot Capacity', value: formatSpecValue(car.dimensions.bootCapacityL, 'L') },
  ];

  const otherRows: SpecRow[] = [
    {
      label: 'Fuel Consumption',
      value: formatSpecValue(car.efficiencyAndOther.fuelConsumptionCombined),
    },
    { label: 'CO₂ Emissions', value: formatSpecValue(car.efficiencyAndOther.co2Gkm, 'g/km') },
    { label: 'Safety', value: formatSpecValue(car.efficiencyAndOther.safetyNotes) },
    { label: 'Interior', value: formatSpecValue(car.efficiencyAndOther.interiorHighlights) },
    { label: 'Exterior', value: formatSpecValue(car.efficiencyAndOther.exteriorHighlights) },
    { label: 'Infotainment', value: formatSpecValue(car.efficiencyAndOther.infotainment) },
    {
      label: 'Available Trims',
      value: car.efficiencyAndOther.trims.length
        ? car.efficiencyAndOther.trims.join(', ')
        : 'Not available',
    },
  ];

  const allSources = [
    ...car.engine.sources,
    ...car.performance.sources,
    ...car.dimensions.sources,
    ...car.efficiencyAndOther.sources,
  ];
  const uniqueSources = Array.from(new Map(allSources.map((s) => [s.title + s.url, s])).values());

  return (
    <>
      <Helmet>
        <title>
          {car.manufacturer.name} {car.model} ({car.generation}) Specs | Mini Car World
        </title>
        <meta name="description" content={car.overview.slice(0, 155)} />
        <link
          rel="canonical"
          href={buildCanonicalUrl(`/real-cars/${car.manufacturer.slug}/${car.slug}`)}
        />
        <meta property="og:type" content="website" />
        <meta
          property="og:title"
          content={`${car.manufacturer.name} ${car.model} (${car.generation}) Specs | Mini Car World`}
        />
        <meta property="og:description" content={car.overview.slice(0, 155)} />
        <meta
          property="og:url"
          content={buildCanonicalUrl(`/real-cars/${car.manufacturer.slug}/${car.slug}`)}
        />
        <meta property="og:image" content={buildAbsoluteAssetUrl(mainImage)} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(buildRealCarJsonLd(car))}</script>
        <script type="application/ld+json">
          {JSON.stringify(
            buildBreadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Real Cars', path: '/real-cars' },
              { name: car.manufacturer.name, path: `/real-cars/${car.manufacturer.slug}` },
              {
                name: `${car.model} (${car.generation})`,
                path: `/real-cars/${car.manufacturer.slug}/${car.slug}`,
              },
            ]),
          )}
        </script>
      </Helmet>

      <PageLayout>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Real Cars', to: '/real-cars' },
            { label: car.manufacturer.name, to: `/real-cars/${car.manufacturer.slug}` },
            { label: `${car.model} (${car.generation})` },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-charcoal/10 bg-lightGrey">
            <img
              src={mainImage}
              alt={`${car.manufacturer.name} ${car.model} ${car.generation}`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge variant="cyan">{yearsLabel}</Badge>
              <Badge variant="pink">{car.vehicleCategory}</Badge>
              <Badge variant="neutral">
                Updated {new Date(car.lastUpdated).toLocaleDateString()}
              </Badge>
            </div>
            <h1 className="font-display text-3xl font-extrabold text-charcoal">
              {car.manufacturer.name} {car.model}{' '}
              <span className="font-medium text-charcoal/65">({car.generation})</span>
            </h1>
            <p className="text-sm leading-relaxed text-charcoal/80">{car.overview}</p>

            {generations.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-semibold text-charcoal/70">Generations:</span>
                {generations.map((g) => (
                  <Link
                    key={g._id}
                    to={`/real-cars/${car.manufacturer.slug}/${g.slug}`}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                      g.slug === car.slug
                        ? 'border-neonPinkStrong bg-lightPink text-neonPinkText'
                        : 'border-charcoal/15 text-charcoal hover:bg-lightGrey'
                    }`}
                  >
                    {g.generation}
                  </Link>
                ))}
              </div>
            )}

            {car.keyFeatures.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-sm text-charcoal/80">
                {car.keyFeatures.map((feat) => (
                  <li key={feat}>{feat}</li>
                ))}
              </ul>
            )}

            <div className="pt-2">
              <Link
                to={`/compare?cars=${encodeURIComponent(car.slug)}`}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-neonPinkStrong px-5 text-sm font-semibold text-surfaceWhite hover:bg-[#ad2068]"
              >
                <GitCompare className="h-4 w-4" />
                Compare Cars
              </Link>
            </div>
          </div>
        </div>

        <AdSlotWrapper slotKey="car_detail_mid" />

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <section>
            <SectionHeading eyebrow="Powertrain" title="Engine &amp; Output" />
            <DataTable
              columns={[
                {
                  key: 'label',
                  header: 'Specification',
                  render: (r) => <strong>{r.label}</strong>,
                },
                { key: 'value', header: 'Verified Figure', render: (r) => r.value },
              ]}
              rows={engineRows}
              rowKey={(r) => r.label}
            />
          </section>

          <section>
            <SectionHeading eyebrow="Dynamics" title="Performance &amp; Drivetrain" />
            <DataTable
              columns={[
                {
                  key: 'label',
                  header: 'Specification',
                  render: (r) => <strong>{r.label}</strong>,
                },
                { key: 'value', header: 'Verified Figure', render: (r) => r.value },
              ]}
              rows={performanceRows}
              rowKey={(r) => r.label}
            />
          </section>

          <section>
            <SectionHeading eyebrow="Chassis" title="Dimensions &amp; Weight" />
            <DataTable
              columns={[
                { key: 'label', header: 'Dimension', render: (r) => <strong>{r.label}</strong> },
                { key: 'value', header: 'Verified Figure', render: (r) => r.value },
              ]}
              rows={dimensionRows}
              rowKey={(r) => r.label}
            />
          </section>

          <section>
            <SectionHeading eyebrow="Equipment &amp; Efficiency" title="Additional Details" />
            <DataTable
              columns={[
                { key: 'label', header: 'Category', render: (r) => <strong>{r.label}</strong> },
                { key: 'value', header: 'Detail', render: (r) => r.value },
              ]}
              rows={otherRows}
              rowKey={(r) => r.label}
            />
          </section>
        </div>

        {(car.pros.length > 0 || car.cons.length > 0) && (
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card>
              <h2 className="font-display text-lg font-bold text-emerald-800">Pros</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-charcoal/80">
                {car.pros.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </Card>
            <Card>
              <h2 className="font-display text-lg font-bold text-red-800">Cons</h2>
              <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-charcoal/80">
                {car.cons.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </Card>
          </div>
        )}

        {/* Sources & Accuracy Banner (Section 7) */}
        <Card className="mt-10 bg-lightGrey">
          <div className="flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-neonPinkText" />
            <div>
              <h2 className="font-display text-base font-bold text-charcoal">
                Cited Sources &amp; Data Integrity
              </h2>
              <p className="mt-1 text-xs text-charcoal/70">
                Last verified: {new Date(car.lastUpdated).toLocaleDateString()}. Any specification
                not supported by a cited source is intentionally displayed as &ldquo;Not
                available&rdquo;.
              </p>
              <ul className="mt-3 space-y-1.5 text-xs">
                {uniqueSources.map((src) => (
                  <li key={src.title + src.url} className="flex flex-wrap items-center gap-2">
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-neonPinkText hover:underline"
                    >
                      {src.title}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    <span className="text-charcoal/60">(Accessed {src.accessedAt})</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Card>

        <AdSlotWrapper slotKey="car_detail_bottom" />

        {similarCars.length > 0 && (
          <section className="mt-14">
            <SectionHeading eyebrow="Compare Alternatives" title="Similar Vehicles" />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similarCars.map((s) => (
                <CarCard key={s._id} car={mapCarToCard(s)} />
              ))}
            </div>
          </section>
        )}

        {relatedArticles.length > 0 && (
          <section className="mt-14">
            <SectionHeading eyebrow="Editorial" title="Related Articles" />
            <div className="grid gap-4 md:grid-cols-3">
              {relatedArticles.map((art) => (
                <Card key={art._id} hoverable>
                  <Link
                    to={`/blog/${art.slug}`}
                    className="font-display text-base font-bold text-charcoal hover:text-neonPinkText"
                  >
                    {art.title}
                  </Link>
                  <p className="mt-2 text-xs text-charcoal/70">{art.excerpt}</p>
                </Card>
              ))}
            </div>
          </section>
        )}
      </PageLayout>
    </>
  );
}
