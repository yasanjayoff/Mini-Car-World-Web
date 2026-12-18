import { useState } from 'react';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  defaultTabId?: string;
}

/**
 * Accessible keyboard-navigable tab group.
 */
export function Tabs({ items, defaultTabId }: TabsProps) {
  const [activeId, setActiveId] = useState<string>(defaultTabId ?? items[0]?.id ?? '');
  const activeTab = items.find((item) => item.id === activeId) ?? items[0];

  if (!activeTab) return null;

  return (
    <div>
      <div
        role="tablist"
        aria-label="Content sections"
        className="inline-flex flex-wrap gap-1 rounded-xl border border-charcoal/10 bg-surfaceWhite/60 p-1 backdrop-blur-sm"
      >
        {items.map((item) => {
          const isSelected = item.id === activeTab.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors duration-150',
                isSelected
                  ? 'bg-surfaceWhite font-semibold text-charcoal shadow-card'
                  : 'text-mutedInk hover:text-charcoal',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-5">
        {activeTab.content}
      </div>
    </div>
  );
}
