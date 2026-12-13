import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  Breadcrumbs,
  CarCard,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  PageLayout,
  Pagination,
  Select,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useDebounce } from '@/hooks/useDebounce';
import { fetchManufacturers, fetchRealCars, mapCarToCard } from '@/services/publicApi';
import { cn } from '@/utils/cn';

export function RealCarsPage() {
  const { manufacturer: routeManufacturer } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [qInput, setQInput] = useState(searchParams.get('q') ?? '');
  const debouncedQ = useDebounce(qInput, 350);

  const selectedMfg = routeManufacturer ?? searchParams.get('manufacturer') ?? '';
  const year = searchParams.get('year') ?? '';
  const category = searchParams.get('category') ?? '';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const manufacturersQuery = useQuery({
    queryKey: ['manufacturers'],
    queryFn: fetchManufacturers,
  });

  const carsQuery = useQuery({
    queryKey: ['real-cars', { q: debouncedQ, manufacturer: selectedMfg, year, category, page }],
    queryFn: () =>
      fetchRealCars({
        q: debouncedQ || undefined,
        manufacturer: selectedMfg || undefined,
        year: year || undefined,
        category: category || undefined,
        page,
        limit: 9,
      }),
  });

  const activeMfgObj = manufacturersQuery.data?.find((m) => m.slug === selectedMfg);

  const updateParam = (key: string, val: string) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  return (
    <>
      <Helmet>
        <title>
          {activeMfgObj ? `${activeMfgObj.name} Real Cars` : 'Real Cars Encyclopedia'} | Mini Car
          World
        </title>
        <meta
          name="description"
          content="Source-verified, generation-specific specifications for iconic full-size automobiles."
        />
      </Helmet>

      <PageLayout>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Real Cars', to: activeMfgObj ? '/real-cars' : undefined },
            ...(activeMfgObj ? [{ label: activeMfgObj.name }] : []),
          ]}
        />

        <div className="mb-8 flex flex-col gap-5 border-b border-charcoal/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              {activeMfgObj ? `${activeMfgObj.name} archive` : 'Real full-size automobiles'}
            </h1>
            <p className="mt-2 max-w-[58ch] text-base text-mutedInk">
              {activeMfgObj?.description ||
                'Generation-specific engineering data cited from official manufacturer sources. Missing data is explicitly displayed as "Not available".'}
            </p>
          </div>
          <Link
            to="/compare"
            className="inline-flex h-11 shrink-0 items-center rounded-xl bg-obsidian px-5 text-sm font-semibold text-surfaceWhite transition-colors duration-150 hover:bg-obsidianElevated"
          >
            Compare cars side by side
          </Link>
        </div>

        {/* Marque Tab Strip */}
        <div
          aria-label="Filter by automotive marque"
          className="mb-8 flex items-center gap-1 overflow-x-auto border-b border-charcoal/10 pb-2"
        >
          <Link
            to="/real-cars"
            className={cn(
              'whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
              !selectedMfg
                ? 'bg-obsidian font-semibold text-surfaceWhite'
                : 'text-mutedInk hover:bg-lightGrey hover:text-charcoal',
            )}
          >
            All marques
          </Link>
          {manufacturersQuery.data?.map((m) => (
            <Link
              key={m._id}
              to={`/real-cars/${m.slug}`}
              className={cn(
                'whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                selectedMfg === m.slug
                  ? 'bg-obsidian font-semibold text-surfaceWhite'
                  : 'text-mutedInk hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              {m.name}
            </Link>
          ))}
        </div>

        <AdSlotWrapper slotKey="real_cars_above" />

        <div className="grid gap-10 lg:grid-cols-12">
          <aside className="space-y-6 lg:col-span-3 lg:border-r lg:border-charcoal/10 lg:pr-6">
            <div>
              <h2 className="mb-4 font-display text-base font-bold text-charcoal">Search specs</h2>
              <div className="space-y-4">
                <Input
                  label="Model or generation"
                  value={qInput}
                  onChange={(e) => setQInput(e.target.value)}
                  placeholder="M5, GT3, R35..."
                />
                <Input
                  label="Production Year"
                  type="number"
                  min={1950}
                  max={2030}
                  value={year}
                  onChange={(e) => updateParam('year', e.target.value)}
                  placeholder="e.g. 2022"
                />
                <Select
                  label="Vehicle Category"
                  value={category}
                  onChange={(e) => updateParam('category', e.target.value)}
                  placeholderOption="All Categories"
                  options={[
                    { label: 'Sports Coupe', value: 'Sports Coupe' },
                    { label: 'Hot Hatch', value: 'Hot Hatch' },
                    { label: 'Luxury Performance Saloon', value: 'Luxury Performance Saloon' },
                    { label: 'Track-Focused Sports Car', value: 'Track-Focused Sports Car' },
                    { label: 'Plug-in Hybrid Supercar', value: 'Plug-in Hybrid Supercar' },
                    {
                      label: 'V12 Hybrid Flagship Supercar',
                      value: 'V12 Hybrid Flagship Supercar',
                    },
                  ]}
                />
              </div>
            </div>
            <div className="hidden lg:block">
              <AdSlotWrapper
                slotKey="real_cars_sidebar"
                variant="sidebar"
                fallbackMinHeight={250}
              />
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-9">
            {carsQuery.isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <CardSkeleton key={n} />
                ))}
              </div>
            ) : carsQuery.isError ? (
              <ErrorState
                message="Could not load real vehicle records."
                onRetry={() => void carsQuery.refetch()}
              />
            ) : !carsQuery.data?.items.length ? (
              <EmptyState
                title="No matching vehicles found"
                description="Try clearing filters or selecting another manufacturer."
              />
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {carsQuery.data.items.map((car) => (
                    <CarCard key={car._id} car={mapCarToCard(car)} />
                  ))}
                </div>
                <Pagination
                  page={carsQuery.data.meta?.page ?? page}
                  totalPages={carsQuery.data.meta?.totalPages ?? 1}
                  onPageChange={(nextPage) => updateParam('page', String(nextPage))}
                />
              </>
            )}
          </div>
        </div>
      </PageLayout>
    </>
  );
}
