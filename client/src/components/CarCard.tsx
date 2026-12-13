import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CarCardItem } from '@/types/ui';
import { formatSpecValue } from '@/utils/format';

export interface CarCardProps {
  car: CarCardItem;
  tone?: 'light' | 'dark';
}

/**
 * Full-size real vehicle card displaying generation-specific verified highlights.
 */
export function CarCard({ car, tone = 'light' }: CarCardProps) {
  const detailPath = `/real-cars/${car.manufacturerSlug}/${car.slug}`;
  const isDark = tone === 'dark';

  return (
    <article
      className={
        isDark
          ? 'group flex flex-col overflow-hidden rounded-2xl border border-surfaceWhite/12 bg-obsidianElevated transition-[transform,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-surfaceWhite/30'
          : 'group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-charcoal/25 hover:shadow-cardHover'
      }
    >
      <Link to={detailPath} className="relative aspect-[16/10] overflow-hidden bg-lightGrey">
        <img
          src={car.imageUrl}
          alt={car.imageAlt ?? `${car.manufacturerName} ${car.model} (${car.generation})`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div
          className={
            isDark
              ? 'flex items-center justify-between gap-2 text-sm text-surfaceWhite/65 tabular-nums'
              : 'flex items-center justify-between gap-2 text-sm text-mutedInk tabular-nums'
          }
        >
          <span className="font-medium">{car.manufacturerName}</span>
          <span>{car.productionYearsLabel}</span>
        </div>

        <Link
          to={detailPath}
          className={
            isDark
              ? 'mt-1.5 font-display text-lg font-semibold text-surfaceWhite transition-colors duration-150 hover:text-pastelPink'
              : 'mt-1.5 font-display text-lg font-semibold text-charcoal transition-colors duration-150 hover:text-neonPinkText'
          }
        >
          {car.model}{' '}
          <span className={isDark ? 'font-normal text-surfaceWhite/60' : 'font-normal text-mutedInk'}>
            ({car.generation})
          </span>
        </Link>

        <dl
          className={
            isDark
              ? 'mt-4 grid grid-cols-2 gap-3 border-t border-surfaceWhite/12 pt-3.5 text-sm tabular-nums'
              : 'mt-4 grid grid-cols-2 gap-3 border-t border-charcoal/10 pt-3.5 text-sm tabular-nums'
          }
        >
          <div>
            <dt className={isDark ? 'text-surfaceWhite/60' : 'text-mutedInk'}>Max power</dt>
            <dd className={isDark ? 'mt-0.5 font-semibold text-surfaceWhite' : 'mt-0.5 font-semibold text-charcoal'}>
              {formatSpecValue(car.maxPowerHp, 'hp')}
            </dd>
          </div>
          <div>
            <dt className={isDark ? 'text-surfaceWhite/60' : 'text-mutedInk'}>0–100 km/h</dt>
            <dd className={isDark ? 'mt-0.5 font-semibold text-surfaceWhite' : 'mt-0.5 font-semibold text-charcoal'}>
              {formatSpecValue(car.zeroToHundredSec, 's')}
            </dd>
          </div>
        </dl>

        <div
          className={
            isDark
              ? 'mt-auto flex items-center justify-between pt-4 text-sm text-surfaceWhite/75'
              : 'mt-auto flex items-center justify-between pt-4 text-sm text-mutedInk'
          }
        >
          <span>{formatSpecValue(car.drivetrain)}</span>
          <Link
            to={detailPath}
            className={
              isDark
                ? 'inline-flex items-center gap-1 font-semibold text-surfaceWhite hover:underline'
                : 'inline-flex items-center gap-1 font-semibold text-neonPinkText hover:underline'
            }
          >
            Specs <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
