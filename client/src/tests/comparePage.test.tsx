import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ToastProvider } from '@/contexts/ToastContext';
import { ComparePage } from '@/pages/ComparePage';

vi.mock('@/services/publicApi', async () => {
  const actual =
    await vi.importActual<typeof import('@/services/publicApi')>('@/services/publicApi');
  const carA = {
    _id: 'c1',
    manufacturer: { _id: 'm1', name: 'BMW', slug: 'bmw', country: 'Germany' },
    model: 'M5',
    generation: 'F90',
    slug: 'm5-f90',
    productionYears: { start: 2018, end: 2023 },
    vehicleCategory: 'Saloon',
    overview: 'Twin-turbo V8 saloon',
    images: [],
    keyFeatures: [],
    engine: {
      type: '4.4L V8',
      capacityCc: 4395,
      cylinders: 8,
      maxPowerHp: 625,
      maxTorqueNm: 750,
      fuelType: 'Petrol',
      sources: [],
    },
    performance: {
      zeroToHundredSec: 3.3,
      topSpeedKmh: 250,
      transmission: '8-speed auto',
      drivetrain: 'AWD',
      sources: [],
    },
    dimensions: {
      lengthMm: 4983,
      widthMm: 1903,
      heightMm: 1473,
      wheelbaseMm: 2982,
      kerbWeightKg: 1940,
      bootCapacityL: 530,
      sources: [],
    },
    efficiencyAndOther: {
      fuelConsumptionCombined: null,
      co2Gkm: null,
      safetyNotes: null,
      interiorHighlights: null,
      exteriorHighlights: null,
      infotainment: null,
      trims: [],
      sources: [],
    },
    pros: [],
    cons: [],
    priceRange: null,
    isFeatured: true,
    lastUpdated: '2026-12-07',
  };
  const carB = {
    ...carA,
    _id: 'c2',
    manufacturer: { _id: 'm2', name: 'Porsche', slug: 'porsche', country: 'Germany' },
    model: '911 GT3',
    generation: '992.1',
    slug: '911-gt3-992',
    engine: { ...carA.engine, maxPowerHp: 503, maxTorqueNm: 470 },
    performance: { ...carA.performance, zeroToHundredSec: 3.4, topSpeedKmh: 318 },
    dimensions: { ...carA.dimensions, kerbWeightKg: 1435, bootCapacityL: null },
  };
  return {
    ...actual,
    fetchRealCars: vi.fn().mockResolvedValue({ items: [carA, carB] }),
    fetchCompareCars: vi.fn().mockResolvedValue([carA, carB]),
    fetchAdPlacements: vi.fn().mockResolvedValue([]),
    fetchPublicSettings: vi.fn().mockResolvedValue({
      storeName: 'Mini Car World',
      contactEmail: 'hello@minicarworld.lk',
      contactPhone: '+94 11 234 5678',
      storeAddress: 'Colombo, Sri Lanka',
      paymentMethods: { codEnabled: true, bankTransferEnabled: true, payhereEnabled: true },
      bankDetails: null,
      deliveryFeeRules: { flatFeeLkr: 450, freeDeliveryThresholdLkr: 15000 },
      adsensePublisherId: '',
      homepageContent: {
        heroTitle: 'Welcome',
        heroSubtitle: 'Sub',
        whyChooseUs: [],
        showCustomerReviews: true,
      },
    }),
  };
});

describe('Phase 6 Car Comparison Page', () => {
  it('highlights objective winners and shows Not available for missing specs', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <ToastProvider>
            <MemoryRouter initialEntries={['/compare?cars=m5-f90,911-gt3-992']}>
              <ComparePage />
            </MemoryRouter>
          </ToastProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    expect(await screen.findByText('625 hp')).toBeInTheDocument();
    expect(screen.getByText('318 km/h')).toBeInTheDocument();
    expect(screen.getAllByText('Best').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText('Not available').length).toBeGreaterThanOrEqual(2);
  });
});
