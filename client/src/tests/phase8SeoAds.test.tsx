import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { CookieConsentBanner } from '@/components/CookieConsentBanner';
import { CookieConsentProvider } from '@/contexts/CookieConsentContext';
import { PrivacyPolicyPage } from '@/pages/LegalPages';
import type { RealCarDTO } from '@/types/domain';
import { ensureAdSenseScript, isAdSuppressedPath } from '@/utils/adsenseLoader';
import { buildRealCarJsonLd } from '@/utils/seo';

vi.mock('@/services/publicApi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/services/publicApi')>();
  return {
    ...actual,
    fetchAdPlacements: vi.fn().mockResolvedValue([
      {
        _id: 'ad1',
        slotKey: 'home_mid',
        pageType: 'home',
        label: 'Home Mid',
        adUnitId: '1234567890',
        enabled: true,
        minHeightPx: 100,
      },
    ]),
    fetchPublicSettings: vi.fn().mockResolvedValue({
      storeName: 'Mini Car World',
      contactEmail: 'hello@minicarworld.lk',
      contactPhone: '+94 11 234 5678',
      storeAddress: 'Colombo, Sri Lanka',
      paymentMethods: { codEnabled: true, bankTransferEnabled: true, payhereEnabled: true },
      bankDetails: null,
      deliveryFeeRules: { flatFeeLkr: 450, freeDeliveryThresholdLkr: 15000 },
      adsensePublisherId: 'ca-pub-1234567890123456',
      homepageContent: {
        heroTitle: 'Welcome',
        heroSubtitle: 'Sub',
        whyChooseUs: [],
        showCustomerReviews: true,
      },
    }),
  };
});

describe('Phase 8 Monetisation, Consent, Legal & SEO', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.getElementById('mcw-adsense-script')?.remove();
  });

  it('identifies checkout, auth, account, and admin routes as ad-suppressed', () => {
    expect(isAdSuppressedPath('/login')).toBe(true);
    expect(isAdSuppressedPath('/checkout')).toBe(true);
    expect(isAdSuppressedPath('/account/orders')).toBe(true);
    expect(isAdSuppressedPath('/admin/products')).toBe(true);
    expect(isAdSuppressedPath('/shop')).toBe(false);
    expect(isAdSuppressedPath('/real-cars/bmw/m5-f90')).toBe(false);
  });

  it('suppresses ads on /checkout and loads AdSense script at most once after consent on /shop', async () => {
    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const { container } = render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <CookieConsentProvider>
            <MemoryRouter initialEntries={['/checkout']}>
              <AdSlotWrapper slotKey="home_mid" />
            </MemoryRouter>
          </CookieConsentProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );
    expect(container.querySelector('[data-ad-slot]')).toBeNull();

    render(
      <HelmetProvider>
        <QueryClientProvider client={qc}>
          <CookieConsentProvider>
            <MemoryRouter initialEntries={['/shop']}>
              <AdSlotWrapper slotKey="home_mid" />
              <CookieConsentBanner />
            </MemoryRouter>
          </CookieConsentProvider>
        </QueryClientProvider>
      </HelmetProvider>,
    );

    expect(document.getElementById('mcw-adsense-script')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /accept all/i }));

    await waitFor(() => {
      expect(document.getElementById('mcw-adsense-script')).not.toBeNull();
    });

    // Re-calling loader must not insert a duplicate script
    ensureAdSenseScript('ca-pub-1234567890123456');
    expect(document.querySelectorAll('#mcw-adsense-script').length).toBe(1);
  });

  it('builds Vehicle JSON-LD omitting null fields cleanly', () => {
    const sampleCar: RealCarDTO = {
      _id: 'c1',
      manufacturer: { _id: 'm1', name: 'BMW', slug: 'bmw', country: 'Germany' },
      model: 'M5',
      generation: 'F90 Competition',
      slug: 'm5-f90',
      productionYears: { start: 2018, end: 2023 },
      vehicleCategory: 'Luxury Performance Saloon',
      overview: 'Twin-turbo V8 saloon.',
      images: [{ url: '/images/placeholders/realcar-studio.svg', alt: 'M5' }],
      keyFeatures: [],
      engine: {
        type: '4.4L V8',
        capacityCc: null,
        cylinders: 8,
        maxPowerHp: 625,
        maxTorqueNm: null,
        fuelType: 'Petrol',
        sources: [],
      },
      performance: {
        zeroToHundredSec: null,
        topSpeedKmh: 250,
        transmission: '8-speed automatic',
        drivetrain: null,
        sources: [],
      },
      dimensions: {
        lengthMm: null,
        widthMm: null,
        heightMm: null,
        wheelbaseMm: null,
        kerbWeightKg: null,
        bootCapacityL: null,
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
      lastUpdated: '2026-12-01T00:00:00.000Z',
    };

    const jsonLd = buildRealCarJsonLd(sampleCar);
    expect(jsonLd['@type']).toBe('Car');
    expect(jsonLd.emissionsCO2).toBeUndefined();
    expect(jsonLd.driveWheelConfiguration).toBeUndefined();
    expect((jsonLd.vehicleEngine as Record<string, unknown>).torque).toBeUndefined();
    expect((jsonLd.vehicleEngine as Record<string, unknown>).enginePower).toEqual({
      '@type': 'QuantitativeValue',
      value: 625,
      unitText: 'hp',
    });
  });

  it('renders Legal page with pre-launch legal review banner', () => {
    render(
      <HelmetProvider>
        <MemoryRouter>
          <PrivacyPolicyPage />
        </MemoryRouter>
      </HelmetProvider>,
    );
    expect(screen.getByText(/Draft — Subject to Legal Review/i)).toBeInTheDocument();
  });
});
