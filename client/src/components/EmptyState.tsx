import type { ReactNode } from 'react';
import { PackageOpen } from 'lucide-react';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

export function EmptyState({ title, description, actionLabel, onAction, icon }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-charcoal/20 bg-surfaceWhite/65 px-6 py-12 text-center backdrop-blur-sm">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-lightPink text-neonPinkText">
        {icon ?? <PackageOpen className="h-6 w-6" />}
      </div>
      <h3 className="font-display text-lg font-semibold text-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-charcoal/70">{description}</p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
