import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { BreadcrumbItem } from '@/types/ui';

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
}

/**
 * Semantic breadcrumb navigation trail.
 */
export function Breadcrumbs({ items }: BreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-sm">
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
            {idx > 0 && <ChevronRight className="h-4 w-4 text-charcoal/40" aria-hidden="true" />}
            {item.to && !isLast ? (
              <Link
                to={item.to}
                className="font-medium text-charcoal/70 transition-colors hover:text-neonPinkText"
              >
                {item.label}
              </Link>
            ) : (
              <span className="font-semibold text-charcoal" aria-current="page">
                {item.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
