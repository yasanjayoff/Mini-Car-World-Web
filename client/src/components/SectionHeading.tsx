import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
}

export function SectionHeading({
  title,
  subtitle,
  action,
  align = 'left',
  tone = 'light',
}: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-3',
        align === 'center'
          ? 'items-center text-center'
          : 'sm:flex-row sm:items-end sm:justify-between',
      )}
    >
      <div className="max-w-2xl">
        <h2
          className={cn(
            'font-display text-2xl font-bold tracking-tight sm:text-3xl',
            tone === 'dark' ? 'text-surfaceWhite' : 'text-charcoal',
          )}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={cn(
              'mt-2 max-w-[60ch] text-base leading-relaxed',
              tone === 'dark' ? 'text-surfaceWhite/75' : 'text-mutedInk',
            )}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
