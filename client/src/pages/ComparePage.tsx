import { useQuery } from '@tanstack/react-query';
import { Award, Plus, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Badge,
  Breadcrumbs,
  Card,
  EmptyState,
  PageLayout,
  SectionHeading,
  Select,
  Skeleton,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { fetchCompareCars, fetchRealCars } from '@/services/publicApi';
import type { RealCarDTO } from '@/types/domain';
import { formatSpecValue } from '@/utils/format';

interface CompareRowSpec {
  label: string;
  extractValue: (car: RealCarDTO) => string;
  extractNumeric?: (car: RealCarDTO) => number | null;
  objective?: 'higher' | 'lower';
}

const COMPARE_ROWS: CompareRowSpec[] = [
  {
    label: 'Generation & Years',
    extractValue: (c) =>
      `${c.generation} (${c.productionYears.start}–${c.productionYears.end ?? 'Present'})`,
  },
  {
    label: 'Engine',
    extractValue: (c) => formatSpecValue(c.engine.type),
  },
  {
    label: 'Horsepower',
    extractValue: (c) => formatSpecValue(c.engine.maxPowerHp, 'hp'),
    extractNumeric: (c) => c.engine.maxPowerHp,
    objective: 'higher',
  },
  {
    label: 'Torque',
    extractValue: (c) => formatSpecValue(c.engine.maxTorqueNm, 'Nm'),
    extractNumeric: (c) => c.engine.maxTorqueNm,
    objective: 'higher',
  },
  {
    label: '0–100 km/h',
    extractValue: (c) => formatSpecValue(c.performance.zeroToHundredSec, 'sec'),
    extractNumeric: (c) => c.performance.zeroToHundredSec,
    objective: 'lower',
  },
  {
    label: 'Top Speed',
    extractValue: (c) => formatSpecValue(c.performance.topSpeedKmh, 'km/h'),
    extractNumeric: (c) => c.performance.topSpeedKmh,
    objective: 'higher',
  },
  {
    label: 'Fuel Economy',
    extractValue: (c) => formatSpecValue(c.efficiencyAndOther.fuelConsumptionCombined),
  },
  {
    label: 'Transmission',
    extractValue: (c) => formatSpecValue(c.performance.transmission),
  },
  {
    label: 'Drivetrain',
    extractValue: (c) => formatSpecValue(c.performance.drivetrain),
  },
  {
    label: 'Dimensions (L × W × H)',
    extractValue: (c) => {
      const { lengthMm, widthMm, heightMm } = c.dimensions;
      if (lengthMm === null || widthMm === null || heightMm === null) return 'Not available';
      return `${lengthMm} × ${widthMm} × ${heightMm} mm`;
    },
  },
  {
    label: 'Kerb Weight',
    extractValue: (c) => formatSpecValue(c.dimensions.kerbWeightKg, 'kg'),
    extractNumeric: (c) => c.dimensions.kerbWeightKg,
    objective: 'lower',
  },
  {
    label: 'Boot Capacity',
    extractValue: (c) => formatSpecValue(c.dimensions.bootCapacityL, 'L'),
    extractNumeric: (c) => c.dimensions.bootCapacityL,
    objective: 'higher',
  },
  {
    label: 'Price Range',
    extractValue: (c) =>
      c.priceRange
        ? `${c.priceRange.currency} ${c.priceRange.min.toLocaleString()}–${c.priceRange.max.toLocaleString()}`
        : 'Not available',
  },
];

function findBestIndices(cars: RealCarDTO[], row: CompareRowSpec): Set<number> {
  if (!row.extractNumeric || !row.objective || cars.length < 2) {
    return new Set();
  }
  const nums = cars.map((c) => row.extractNumeric!(c));
  const valid = nums.filter((n): n is number => n !== null && Number.isFinite(n));
  if (valid.length < 2) return new Set();

  const target = row.objective === 'higher' ? Math.max(...valid) : Math.min(...valid);
  const allEqual = valid.every((v) => v === target);
  if (allEqual) return new Set();

  const winners = new Set<number>();
  nums.forEach((n, idx) => {
    if (n === target) winners.add(idx);
  });
  return winners;
}

export function ComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCars = searchParams.get('cars') ?? '';
  const selectedSlugs = rawCars
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 3);

  const catalogQuery = useQuery({
    queryKey: ['real-cars-catalog'],
    queryFn: () => fetchRealCars({ limit: 50 }),
  });

  const compareQuery = useQuery({
    queryKey: ['compare-cars', selectedSlugs],
    queryFn: () => fetchCompareCars(selectedSlugs),
    enabled: selectedSlugs.length > 0,
  });

  const updateSlugs = (next: string[]) => {
    const unique = Array.from(new Set(next.filter(Boolean))).slice(0, 3);
    if (unique.length === 0) {
      setSearchParams({});
    } else {
      setSearchParams({ cars: unique.join(',') });
    }
  };

  const replaceCarAt = (index: number, nextSlug: string) => {
    const copy = [...selectedSlugs];
    copy[index] = nextSlug;
    updateSlugs(copy);
  };

  const removeCarAt = (index: number) => {
    updateSlugs(selectedSlugs.filter((_, idx) => idx !== index));
  };

  const addCarSlug = (slug: string) => {
    if (!slug || selectedSlugs.includes(slug) || selectedSlugs.length >= 3) return;
    updateSlugs([...selectedSlugs, slug]);
  };

  const allCars = catalogQuery.data?.items ?? [];
  const comparedCars = compareQuery.data ?? [];
  const availableToAdd = allCars.filter((c) => !selectedSlugs.includes(c.slug));

  return (
    <>
      <Helmet>
        <title>Compare Real Cars Side by Side | Mini Car World</title>
        <meta
          name="description"
          content="Compare two or three full-size cars side by side using strictly source-verified specifications."
        />
      </Helmet>

      <PageLayout>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Car Comparison' }]} />

        <SectionHeading
          eyebrow="Side-by-Side Analysis"
          title="Compare Real Cars"
          subtitle="Select 2 or 3 generation-specific vehicles. Objectively stronger metrics are highlighted; unverified figures show 'Not available'."
        />

        {/* Selection Bar */}
        <Card className="mb-8">
          <div className="grid gap-4 md:grid-cols-3">
            {[0, 1, 2].map((slotIdx) => {
              const currentSlug = selectedSlugs[slotIdx] ?? '';
              return (
                <div key={slotIdx} className="flex items-end gap-2">
                  <div className="flex-1">
                    <Select
                      label={`Vehicle ${slotIdx + 1}${slotIdx === 2 ? ' (Optional)' : ''}`}
                      value={currentSlug}
                      placeholderOption="Select a vehicle..."
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) {
                          removeCarAt(slotIdx);
                        } else if (slotIdx < selectedSlugs.length) {
                          replaceCarAt(slotIdx, val);
                        } else {
                          addCarSlug(val);
                        }
                      }}
                      options={allCars
                        .filter((c) => c.slug === currentSlug || !selectedSlugs.includes(c.slug))
                        .map((c) => ({
                          label: `${c.manufacturer.name} ${c.model} (${c.generation})`,
                          value: c.slug,
                        }))}
                    />
                  </div>
                  {currentSlug && (
                    <button
                      type="button"
                      onClick={() => removeCarAt(slotIdx)}
                      aria-label={`Remove vehicle ${slotIdx + 1}`}
                      className="mb-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-charcoal/15 text-charcoal/70 hover:bg-red-50 hover:text-red-700"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {selectedSlugs.length < 3 && availableToAdd.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-charcoal/70">
              <span className="font-semibold">Quick add:</span>
              {availableToAdd.slice(0, 4).map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => addCarSlug(c.slug)}
                  className="inline-flex items-center gap-1 rounded-full border border-charcoal/15 px-2.5 py-1 font-medium text-charcoal hover:border-neonPinkStrong hover:bg-lightPink/50"
                >
                  <Plus className="h-3 w-3" /> {c.manufacturer.name} {c.model}
                </button>
              ))}
            </div>
          )}
        </Card>

        {selectedSlugs.length === 0 ? (
          <EmptyState
            title="Select vehicles to compare"
            description="Choose at least two automobiles above to compare engine output, performance, dimensions, and drivetrain side by side."
          />
        ) : compareQuery.isLoading ? (
          <Skeleton className="h-80 w-full" />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-charcoal/10 bg-surfaceWhite shadow-card">
            <table className="min-w-[640px] w-full divide-y divide-charcoal/10 text-left text-sm">
              <thead className="bg-lightGrey">
                <tr>
                  <th className="w-48 px-4 py-4 font-display text-xs font-bold uppercase tracking-wider text-charcoal/70">
                    Specification
                  </th>
                  {comparedCars.map((car) => (
                    <th key={car._id} className="px-4 py-4 align-top">
                      <Link
                        to={`/real-cars/${car.manufacturer.slug}/${car.slug}`}
                        className="font-display text-base font-bold text-charcoal hover:text-neonPinkText"
                      >
                        {car.manufacturer.name} {car.model}
                      </Link>
                      <p className="mt-0.5 text-xs font-normal text-charcoal/65">
                        {car.generation}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal/10">
                {COMPARE_ROWS.map((row) => {
                  const winners = findBestIndices(comparedCars, row);
                  return (
                    <tr key={row.label} className="hover:bg-lightPink/20">
                      <td className="px-4 py-3.5 font-semibold text-charcoal">{row.label}</td>
                      {comparedCars.map((car, idx) => {
                        const isBest = winners.has(idx);
                        const val = row.extractValue(car);
                        return (
                          <td
                            key={car._id}
                            className={`px-4 py-3.5 ${
                              isBest
                                ? 'bg-emerald-50/80 font-bold text-emerald-950'
                                : 'text-charcoal/85'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span>{val}</span>
                              {isBest && (
                                <Badge variant="success" className="gap-1">
                                  <Award className="h-3 w-3" /> Best
                                </Badge>
                              )}
                            </div>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
