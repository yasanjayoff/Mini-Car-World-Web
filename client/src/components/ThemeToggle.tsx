import { Monitor, Moon, Sun } from 'lucide-react';
import type { ThemePreference } from '@/contexts/themeContextDef';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';

export interface ThemeToggleProps {
  variant?: 'icon' | 'segmented';
  overHero?: boolean;
  className?: string;
}

const THEME_OPTIONS: Array<{
  value: ThemePreference;
  label: string;
  Icon: typeof Sun;
}> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

/**
 * Accessible Light/Dark/System theme switcher supporting compact header icon and segmented radio modes.
 */
export function ThemeToggle({ variant = 'icon', overHero = false, className }: ThemeToggleProps) {
  const { preference, resolvedTheme, setPreference, toggleTheme } = useTheme();

  if (variant === 'segmented') {
    return (
      <div
        role="radiogroup"
        aria-label="Color theme"
        className={cn(
          'inline-flex rounded-xl border border-charcoal/15 bg-lightGrey/70 p-1',
          className,
        )}
      >
        {THEME_OPTIONS.map(({ value, label, Icon }) => {
          const checked = preference === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => setPreference(value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150',
                checked
                  ? 'bg-surfaceWhite font-semibold text-charcoal shadow-card'
                  : 'text-mutedInk hover:text-charcoal',
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  const nextLabel = resolvedTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
        overHero
          ? 'text-white/90 hover:bg-white/10 hover:text-white'
          : 'text-charcoal/80 hover:bg-lightGrey hover:text-charcoal',
        className,
      )}
    >
      {resolvedTheme === 'dark' ? (
        <Sun className="h-4.5 w-4.5" aria-hidden="true" />
      ) : (
        <Moon className="h-4.5 w-4.5" aria-hidden="true" />
      )}
    </button>
  );
}
