import { ArrowRight, Car } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CarCardItem } from '@/types/ui';
import { formatSpecValue } from '@/utils/format';

export interface CarCardProps {
  car: CarCardItem;
}

/**
 * Full-size real vehicle card displaying generation-specific verified highlights.
 */
export function CarCard({ car }: CarCardProps) {
  const detailPath = `/real-cars/${car.manufacturerSlug}/${car.slug}`;
  const isPlaceholder = car.imageUrl.startsWith('/images/placeholders/');

  return (
    <article
      className="mcw-glass-surface mcw-glass-card group flex flex-col overflow-hidden rounded-2xl"
    >
      <Link
        to={detailPath}
        aria-label={`${car.manufacturerName} ${car.model} specifications`}
        className="relative aspect-[16/10] overflow-hidden"
      >
        {isPlaceholder ? (
          <div className="mcw-glass-placeholder h-full w-full" aria-hidden="true">
            <Car className="h-10 w-10 opacity-75" strokeWidth={1.5} />
          </div>
        ) : (
          <img
            src={car.imageUrl}
            alt={car.imageAlt ?? `${car.manufacturerName} ${car.model} (${car.generation})`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-sm text-mutedInk tabular-nums">
          <span className="font-medium">{car.manufacturerName}</span>
          <span>{car.productionYearsLabel}</span>
        </div>

        <Link
          to={detailPath}
          className="mt-1.5 font-display text-lg font-semibold text-charcoal transition-colors duration-150 hover:text-neonPinkText"
        >
          {car.model}{' '}
          <span className="font-normal text-mutedInk">({car.generation})</span>
        </Link>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[color:var(--mcw-glass-divider)] pt-3.5 text-sm tabular-nums">
          <div>
            <dt className="text-mutedInk">Max power</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">
              {formatSpecValue(car.maxPowerHp, 'hp')}
            </dd>
          </div>
          <div>
            <dt className="text-mutedInk">0–100 km/h</dt>
            <dd className="mt-0.5 font-semibold text-charcoal">
              {formatSpecValue(car.zeroToHundredSec, 's')}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between pt-4 text-sm text-mutedInk">
          <span>{formatSpecValue(car.drivetrain)}</span>
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1 font-semibold text-neonPinkText hover:underline"
          >
            Specs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
