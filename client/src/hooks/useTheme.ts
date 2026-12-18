import { useContext } from 'react';
import { ThemeContext } from '@/contexts/themeContextDef';

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      preference: 'light' as const,
      resolvedTheme: 'light' as const,
      setPreference: () => undefined,
      toggleTheme: () => undefined,
    };
  }
  return ctx;
}
