import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '@/contexts/authContextDef';
import { CartProvider } from '@/contexts/CartContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { PublicLayout } from '@/layouts/PublicLayout';

vi.mock('@/services/publicApi', async () => {
  const actual =
    await vi.importActual<typeof import('@/services/publicApi')>('@/services/publicApi');
  return {
    ...actual,
    fetchPublicSettings: vi.fn().mockResolvedValue(null),
  };
});

describe('Phase 3 Public Layout & Navigation', () => {
  it('renders single-line navbar with primary links and brand link', () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <ToastProvider>
            <AuthContext.Provider
              value={{
                user: null,
                isLoading: false,
                setUser: vi.fn(),
                refreshUser: vi.fn(),
                logout: vi.fn(),
              }}
            >
              <CartProvider>
                <MemoryRouter>
                  <PublicLayout />
                </MemoryRouter>
              </CartProvider>
            </AuthContext.Provider>
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    expect(screen.getByRole('link', { name: /mini car world/i })).toBeInTheDocument();
    const nav = within(screen.getByRole('navigation', { name: 'Primary Navigation' }));
    expect(nav.getByRole('link', { name: 'Shop' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Real Cars' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Compare' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'Journal' })).toBeInTheDocument();
    expect(nav.getByRole('link', { name: 'About' })).toBeInTheDocument();
  });
});
