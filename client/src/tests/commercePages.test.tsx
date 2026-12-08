import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '@/contexts/authContextDef';
import { CartContext } from '@/contexts/cartContextDef';
import { ToastProvider } from '@/contexts/ToastContext';
import { CartPage } from '@/pages/CartPage';

vi.mock('@/services/commerceApi', async () => {
  const actual =
    await vi.importActual<typeof import('@/services/commerceApi')>('@/services/commerceApi');
  return {
    ...actual,
    quoteGuestCartApi: vi.fn().mockResolvedValue({
      items: [
        {
          productId: 'p1',
          name: 'BMW M3 E30 1:18',
          slug: 'bmw-m3-e30-118',
          brandName: 'Minichamps',
          scale: '1:18',
          imageUrl: '/test.jpg',
          stock: 5,
          unitPrice: 42000,
          discountPercent: 0,
          finalUnitPrice: 42000,
          quantity: 1,
          lineTotal: 42000,
        },
      ],
      summary: {
        subtotal: 42000,
        discountTotal: 0,
        deliveryFee: 0,
        total: 42000,
        freeDeliveryThresholdLkr: 15000,
      },
    }),
  };
});

describe('Phase 5 Cart & Checkout Flow UI', () => {
  it('renders server-quoted guest cart totals without ads', async () => {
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
              <CartContext.Provider
                value={{
                  items: [{ productId: 'p1', quantity: 1 }],
                  wishlistIds: [],
                  totalCount: 1,
                  addItem: vi.fn(),
                  updateQuantity: vi.fn(),
                  removeItem: vi.fn(),
                  clearCart: vi.fn(),
                  toggleWishlist: vi.fn(),
                }}
              >
                <MemoryRouter>
                  <CartPage />
                </MemoryRouter>
              </CartContext.Provider>
            </AuthContext.Provider>
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    expect(await screen.findByText('BMW M3 E30 1:18')).toBeInTheDocument();
    expect(screen.getAllByText('LKR 42,000').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('button', { name: 'Proceed to Checkout' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Advertisement')).not.toBeInTheDocument();
  });
});
