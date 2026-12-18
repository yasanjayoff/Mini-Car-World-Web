import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { adminCreateArticleApi, adminUploadImagesApi } from '@/services/adminApi';
import { ToastProvider } from '@/contexts/ToastContext';
import { AdminArticlesPage } from '@/pages/admin/AdminEditorialSettingsPage';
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
    adminCreateBrandApi: vi.fn().mockResolvedValue({
      _id: 'brand-new',
      name: 'Mini GT',
      slug: 'mini-gt',
      country: '',
    }),
    adminFetchManufacturersApi: vi.fn().mockResolvedValue([]),
    adminFetchArticlesApi: vi.fn().mockResolvedValue({
      items: [],
      meta: { total: 0, page: 1, limit: 15, totalPages: 0 },
    }),
    adminFetchArticleCategoriesApi: vi
      .fn()
      .mockResolvedValue([{ _id: 'category-guide', name: 'Guides', slug: 'guides' }]),
    adminCreateArticleApi: vi.fn().mockResolvedValue({ _id: 'article-new' }),
    adminUploadImagesApi: vi
      .fn()
      .mockResolvedValue([{ url: '/uploads/mini-gt.png', publicId: 'mini-gt' }]),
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

  it('creates a typed die-cast brand and selects it for the product', async () => {
    renderWithProviders(<AdminProductsPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Add Product' }));
    fireEvent.change(screen.getByLabelText('Or add a new die-cast brand'), {
      target: { value: 'Mini GT' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add Brand' }));

    await waitFor(() => {
      expect(screen.getByRole('combobox', { name: /Die-Cast Brand/ })).toHaveValue('brand-new');
    });
    expect(screen.getByRole('option', { name: 'Mini GT' })).toBeInTheDocument();
  });

  it('uploads a product image directly from a file without requiring an image URL', async () => {
    renderWithProviders(<AdminProductsPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Add Product' }));
    expect(screen.queryByLabelText('Primary Image URL')).not.toBeInTheDocument();

    const image = new File(['image contents'], 'mini-gt.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Choose product image'), {
      target: { files: [image] },
    });

    expect(
      await screen.findByRole('img', { name: 'Product image preview for new product' }),
    ).toHaveAttribute('src', '/uploads/mini-gt.png');
  });

  it('rejects product images larger than 4 MB before uploading', async () => {
    renderWithProviders(<AdminProductsPage />);
    const uploadMock = vi.mocked(adminUploadImagesApi);
    uploadMock.mockClear();

    fireEvent.click(await screen.findByRole('button', { name: 'Add Product' }));
    const oversizedImage = new File([new Uint8Array(4 * 1024 * 1024 + 1)], 'oversized.png', {
      type: 'image/png',
    });
    fireEvent.change(screen.getByLabelText('Choose product image'), {
      target: { files: [oversizedImage] },
    });

    expect(uploadMock).not.toHaveBeenCalled();
  });

  it('uploads and saves a featured image with a new article', async () => {
    const uploadMock = vi.mocked(adminUploadImagesApi);
    const createArticleMock = vi.mocked(adminCreateArticleApi);
    uploadMock.mockResolvedValueOnce([
      { url: 'https://images.example.com/editorial.png', publicId: 'editorial' },
    ]);

    renderWithProviders(<AdminArticlesPage />);
    fireEvent.click(await screen.findByRole('button', { name: 'New Article' }));

    const image = new File(['image contents'], 'editorial.png', { type: 'image/png' });
    fireEvent.change(screen.getByLabelText('Choose article image'), {
      target: { files: [image] },
    });

    expect(
      await screen.findByRole('img', { name: 'Featured image preview for article' }),
    ).toHaveAttribute('src', 'https://images.example.com/editorial.png');

    fireEvent.change(screen.getByLabelText(/^Title/), { target: { value: 'Collector guide' } });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'category-guide' },
    });
    fireEvent.change(screen.getByLabelText(/^Excerpt/), {
      target: { value: 'A practical guide for miniature car collectors.' },
    });
    fireEvent.change(screen.getByLabelText(/^HTML Content/), {
      target: { value: '<p>Guide content for collectors.</p>' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save Article' }));

    await waitFor(() => {
      expect(createArticleMock).toHaveBeenCalledWith(
        expect.objectContaining({ featuredImage: 'https://images.example.com/editorial.png' }),
      );
    });
  });
});
