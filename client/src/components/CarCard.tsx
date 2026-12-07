import { ArrowRight, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CarCardItem } from '@/types/ui';
import { formatSpecValue } from '@/utils/format';
import { Badge } from './Badge';

export interface CarCardProps {
  car: CarCardItem;
}

/**
 * Full-size real vehicle card displaying generation-specific verified highlights.
 */
export function CarCard({ car }: CarCardProps) {
  const detailPath = `/real-cars/${car.manufacturerSlug}/${car.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cardHover">
      <Link to={detailPath} className="relative aspect-[16/10] overflow-hidden bg-lightGrey">
        <img
          src={car.imageUrl}
          alt={car.imageAlt ?? `${car.manufacturerName} ${car.model} (${car.generation})`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3">
          <Badge variant="cyan">{car.productionYearsLabel}</Badge>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs font-bold uppercase tracking-wider text-neonPinkText">
          {car.manufacturerName}
        </span>
        <Link
          to={detailPath}
          className="mt-1 font-display text-lg font-bold text-charcoal transition-colors hover:text-neonPinkText"
        >
          {car.model} <span className="font-medium text-charcoal/65">({car.generation})</span>
        </Link>

        <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-lightGrey p-3 text-xs">
          <div>
            <dt className="text-charcoal/60">Max Power</dt>
            <dd className="font-semibold text-charcoal">{formatSpecValue(car.maxPowerHp, 'hp')}</dd>
          </div>
          <div>
            <dt className="text-charcoal/60">0–100 km/h</dt>
            <dd className="font-semibold text-charcoal">
              {formatSpecValue(car.zeroToHundredSec, 's')}
            </dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between pt-4 text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 text-charcoal/70">
            <Gauge className="h-3.5 w-3.5 text-neonPinkText" aria-hidden="true" />
            {formatSpecValue(car.drivetrain)}
          </span>
          <Link
            to={detailPath}
            className="inline-flex items-center gap-1 text-neonPinkText hover:underline"
          >
            Specs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
