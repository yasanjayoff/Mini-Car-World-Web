import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/contexts/ToastContext';
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage';
import { AdminProductsPage } from '@/pages/admin/AdminProductsPage';

vi.mock('@/services/adminApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/adminApi')>();
  return {
    ...actual,
    fetchAdminDashboardApi: vi.fn().mockResolvedValue({
      kpis: {
        totalSalesLkr: 145000,
        totalOrders: 6,
        totalProducts: 12,
        totalCustomers: 9,
      },
      lowStockProducts: [
        {
          _id: 'p-low-1',
          name: 'BMW M3 E30 1:18',
          slug: 'bmw-m3-e30-118',
          scale: '1:18',
          stock: 2,
          price: 24500,
        },
      ],
      recentOrders: [
        {
          _id: 'ord-1',
          orderRef: 'MCW-2026-0006',
          customer: { name: 'Kasun Perera', email: 'kasun@example.com' },
          items: [],
          shippingAddress: {
            fullName: 'Kasun Perera',
            phone: '0771234567',
            line1: '10 Galle Rd',
            city: 'Colombo',
            district: 'Colombo',
            postalCode: '00300',
          },
          paymentMethod: 'cod',
          paymentStatus: 'pending',
          orderStatus: 'pending',
          subtotalLkr: 24500,
          deliveryFeeLkr: 0,
          totalLkr: 24500,
          createdAt: '2026-12-01T10:00:00.000Z',
        },
      ],
      dailySales: [{ date: '2026-12-01', revenue: 24500, orders: 1 }],
    }),
    adminFetchProductsApi: vi.fn().mockResolvedValue({
      items: [
        {
          _id: 'prod-1',
          name: 'Porsche 911 GT3 RS 1:18',
          slug: 'porsche-911-gt3-rs-118',
          description: 'Die-cast collectible',
          scale: '1:18',
          price: 32000,
          discountPercent: 0,
          stock: 5,
          condition: 'New',
          colour: 'Miami Blue',
          images: [{ url: '/images/placeholders/diecast-studio.svg', alt: 'GT3 RS' }],
          ratingAverage: 4.9,
          ratingCount: 3,
          featured: true,
          isActive: true,
        },
      ],
      meta: { total: 1, page: 1, limit: 15, totalPages: 1 },
    }),
    adminFetchCategoriesApi: vi.fn().mockResolvedValue([]),
    adminFetchBrandsApi: vi.fn().mockResolvedValue([]),
    adminFetchManufacturersApi: vi.fn().mockResolvedValue([]),
    adminDeleteProductApi: vi.fn().mockResolvedValue({ deleted: true }),
  };
});

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={qc}>
        <ToastProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    </HelmetProvider>,
  );
}

describe('Admin Pages', () => {
  it('renders KPIs, low stock alerts, and recent orders on AdminOverviewPage', async () => {
    renderWithProviders(<AdminOverviewPage />);

    await waitFor(() => {
      expect(screen.getByText('Store & Encyclopedia Overview')).toBeInTheDocument();
    });

    expect(screen.getByText(/LKR\s*145,000/)).toBeInTheDocument();
    expect(screen.getByText('BMW M3 E30 1:18')).toBeInTheDocument();
    expect(screen.getByText('MCW-2026-0006')).toBeInTheDocument();
  });

  it('lists products and opens delete confirmation dialog on AdminProductsPage', async () => {
    renderWithProviders(<AdminProductsPage />);

    await waitFor(() => {
      expect(screen.getByText('Porsche 911 GT3 RS 1:18')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', {
      name: /delete porsche 911 gt3 rs 1:18/i,
    });
    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
