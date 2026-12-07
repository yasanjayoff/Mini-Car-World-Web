import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type BadgeVariant = 'neutral' | 'pink' | 'cyan' | 'success' | 'warning' | 'danger' | 'dark';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: 'bg-lightGrey text-charcoal border-charcoal/10',
  pink: 'bg-lightPink text-neonPinkText border-pastelPink',
  cyan: 'bg-softCyan/45 text-charcoal border-softCyan',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  warning: 'bg-amber-50 text-amber-900 border-amber-200',
  danger: 'bg-red-50 text-red-800 border-red-200',
  dark: 'bg-charcoal text-surfaceWhite border-charcoal',
};

/**
 * High-contrast status, scale, discount, and category badge.
 */
export function Badge({ variant = 'neutral', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide',
        BADGE_CLASSES[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
