import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
}

/**
 * Responsive data table for specifications, customer orders, and admin lists.
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records available.',
}: DataTableProps<T>) {
  return (
    <div className="w-full max-w-full overflow-x-auto rounded-2xl border border-charcoal/10 bg-surfaceWhite shadow-card">
      <table className="min-w-full divide-y divide-charcoal/10 text-left text-sm">
        <thead className="bg-lightGrey">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'whitespace-nowrap px-4 py-3.5 font-display text-xs font-semibold uppercase tracking-wider text-charcoal/75',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-charcoal/10">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-charcoal/65">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)} className="transition-colors hover:bg-lightPink/25">
                {columns.map((col) => (
                  <td key={col.key} className={cn('px-4 py-3.5 text-charcoal', col.className)}>
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
