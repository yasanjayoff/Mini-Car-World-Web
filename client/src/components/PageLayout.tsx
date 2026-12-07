import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface PageLayoutProps {
  children: ReactNode;
  className?: string;
  narrow?: boolean;
}

/**
 * Consistent responsive page container with generous showroom spacing.
 */
export function PageLayout({ children, className, narrow = false }: PageLayoutProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 py-8 sm:px-6 lg:px-8',
        narrow ? 'max-w-5xl' : 'max-w-7xl',
        className,
      )}
    >
      {children}
    </div>
  );
}
