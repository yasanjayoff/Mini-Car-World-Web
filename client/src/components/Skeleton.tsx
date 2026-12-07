import { cn } from '@/utils/cn';

export interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-xl bg-charcoal/10', className)} />
  );
}

export function CardSkeleton() {
  return (
    <div className="rounded-2xl border border-charcoal/10 bg-surfaceWhite p-4 shadow-card">
      <Skeleton className="aspect-[4/3] w-full rounded-xl" />
      <Skeleton className="mt-4 h-4 w-1/3" />
      <Skeleton className="mt-2 h-5 w-4/5" />
      <div className="mt-4 flex items-center justify-between">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-9 w-24" />
      </div>
    </div>
  );
}
