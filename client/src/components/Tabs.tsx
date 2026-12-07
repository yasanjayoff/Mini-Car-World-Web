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
        className="flex flex-wrap gap-2 border-b border-charcoal/10 pb-2"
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
                'rounded-xl px-4 py-2 text-sm font-semibold transition-colors',
                isSelected
                  ? 'bg-charcoal text-surfaceWhite'
                  : 'text-charcoal/75 hover:bg-lightGrey hover:text-charcoal',
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" className="pt-4">
        {activeTab.content}
      </div>
    </div>
  );
}
