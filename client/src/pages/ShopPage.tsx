import { useQuery } from '@tanstack/react-query';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useSearchParams } from 'react-router-dom';
import {
  Breadcrumbs,
  Button,
  CardSkeleton,
  EmptyState,
  ErrorState,
  Input,
  PageLayout,
  Pagination,
  ProductCard,
  Select,
} from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';
import { useCart } from '@/hooks/useCart';
import { useDebounce } from '@/hooks/useDebounce';
import { useToast } from '@/hooks/useToast';
import {
  fetchBrands,
  fetchCategories,
  fetchManufacturers,
  fetchProducts,
  mapProductToCard,
} from '@/services/publicApi';
import { cn } from '@/utils/cn';

const SCALE_OPTIONS = [
  { label: 'All scales', value: '' },
  { label: '1:18', value: '1:18' },
  { label: '1:24', value: '1:24' },
  { label: '1:43', value: '1:43' },
  { label: '1:64', value: '1:64' },
];

const CONDITION_OPTIONS = [
  { label: 'New', value: 'New' },
  { label: 'Mint Boxed', value: 'Mint Boxed' },
  { label: 'Pre-Owned', value: 'Pre-Owned' },
  { label: 'Limited Edition', value: 'Limited Edition' },
];

const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Most Popular', value: 'popular' },
  { label: 'Best Rated', value: 'rating' },
];

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addItem, toggleWishlist, wishlistIds } = useCart();
  const { showToast } = useToast();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const urlQuery = searchParams.get('q') ?? '';
  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 350);

  useEffect(() => {
    setSearchInput(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    if (debouncedSearch === urlQuery) return;
    const next = new URLSearchParams(searchParams);
    if (debouncedSearch.trim()) {
      next.set('q', debouncedSearch.trim());
    } else {
      next.delete('q');
    }
    next.set('page', '1');
    setSearchParams(next, { replace: true });
  }, [debouncedSearch, urlQuery, searchParams, setSearchParams]);

  const category = searchParams.get('category') ?? '';
  const brand = searchParams.get('brand') ?? '';
  const manufacturer = searchParams.get('manufacturer') ?? '';
  const scale = searchParams.get('scale') ?? '';
  const condition = searchParams.get('condition') ?? '';
  const inStock = searchParams.get('inStock') ?? '';
  const minPrice = searchParams.get('minPrice') ?? '';
  const maxPrice = searchParams.get('maxPrice') ?? '';
  const sort = searchParams.get('sort') ?? 'newest';
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.set('page', '1');
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const categoriesQuery = useQuery({ queryKey: ['categories'], queryFn: fetchCategories });
  const brandsQuery = useQuery({ queryKey: ['brands'], queryFn: fetchBrands });
  const mfgQuery = useQuery({ queryKey: ['manufacturers'], queryFn: fetchManufacturers });

  const productsQuery = useQuery({
    queryKey: [
      'products',
      {
        q: urlQuery,
        category,
        brand,
        manufacturer,
        scale,
        condition,
        inStock,
        minPrice,
        maxPrice,
        sort,
        page,
      },
    ],
    queryFn: () =>
      fetchProducts({
        q: urlQuery || undefined,
        category: category || undefined,
        brand: brand || undefined,
        manufacturer: manufacturer || undefined,
        scale: scale || undefined,
        condition: condition || undefined,
        inStock: inStock || undefined,
        minPrice: minPrice || undefined,
        maxPrice: maxPrice || undefined,
        sort,
        page,
        limit: 9,
      }),
  });

  return (
    <>
      <Helmet>
        <title>Explore Our Mini Car Collection | Mini Car World</title>
        <meta
          name="description"
          content="Filter collectible miniature die-cast cars by scale, brand, manufacturer, condition, and LKR price range."
        />
      </Helmet>

      <PageLayout>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Mini Car Shop' }]} />

        <div className="mb-8 flex flex-col gap-5 border-b border-charcoal/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              Die-cast scale collection
            </h1>
            <p className="mt-2 max-w-[54ch] text-base text-mutedInk">
              Filter inspected collector models by scale, die-cast maker, marque, and LKR budget.
            </p>
          </div>
          <div className="flex items-end gap-3">
            <div className="w-full sm:w-56">
              <Select
                label="Sort by"
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                options={SORT_OPTIONS}
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
              className="lg:hidden"
            >
              Filters
            </Button>
          </div>
        </div>

        {/* Scale segmented switcher */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter by scale"
            className="inline-flex flex-wrap gap-1 rounded-xl border border-charcoal/10 bg-surfaceWhite/60 p-1 tabular-nums backdrop-blur-sm"
          >
            {SCALE_OPTIONS.map((opt) => {
              const selected = scale === opt.value;
              return (
                <button
                  key={opt.label}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => updateParam('scale', opt.value)}
                  className={cn(
                    'rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150',
                    selected
                      ? 'bg-surfaceWhite font-semibold text-charcoal shadow-card'
                      : 'text-mutedInk hover:text-charcoal',
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {productsQuery.data && (
            <p className="text-sm font-medium text-mutedInk tabular-nums">
              Showing {productsQuery.data.items.length} of{' '}
              {productsQuery.data.meta?.totalItems ?? productsQuery.data.items.length} models
            </p>
          )}
        </div>

        <AdSlotWrapper slotKey="shop_above_grid" />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Hairline Filter Rail */}
          <aside
            className={cn(
              'space-y-6 lg:col-span-3 lg:block lg:border-r lg:border-charcoal/10 lg:pr-6',
              mobileFiltersOpen ? 'block' : 'hidden',
            )}
          >
            <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
              <h2 className="font-display text-base font-bold text-charcoal">Refine results</h2>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-sm font-medium text-neonPinkText hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            <div className="space-y-4">
              <Input
                label="Search models"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Porsche, GT-R, 1:18..."
              />

              <Select
                label="Category"
                value={category}
                onChange={(e) => updateParam('category', e.target.value)}
                placeholderOption="All Categories"
                options={(categoriesQuery.data ?? []).map((c) => ({
                  label: c.name,
                  value: c.slug,
                }))}
              />

              <Select
                label="Vehicle Manufacturer"
                value={manufacturer}
                onChange={(e) => updateParam('manufacturer', e.target.value)}
                placeholderOption="All Manufacturers"
                options={(mfgQuery.data ?? []).map((m) => ({
                  label: m.name,
                  value: m.slug,
                }))}
              />

              <Select
                label="Die-Cast Brand"
                value={brand}
                onChange={(e) => updateParam('brand', e.target.value)}
                placeholderOption="All Brands"
                options={(brandsQuery.data ?? []).map((b) => ({
                  label: b.name,
                  value: b.slug,
                }))}
              />

              <Select
                label="Condition"
                value={condition}
                onChange={(e) => updateParam('condition', e.target.value)}
                placeholderOption="Any Condition"
                options={CONDITION_OPTIONS}
              />

              <Select
                label="Availability"
                value={inStock}
                onChange={(e) => updateParam('inStock', e.target.value)}
                placeholderOption="All Items"
                options={[
                  { label: 'In Stock Only', value: 'true' },
                  { label: 'Out of Stock', value: 'false' },
                ]}
              />

              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="Min LKR"
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => updateParam('minPrice', e.target.value)}
                  placeholder="0"
                />
                <Input
                  label="Max LKR"
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => updateParam('maxPrice', e.target.value)}
                  placeholder="100000"
                />
              </div>
            </div>

            <div className="hidden pt-4 lg:block">
              <AdSlotWrapper slotKey="shop_sidebar" variant="sidebar" fallbackMinHeight={250} />
            </div>
          </aside>

          {/* Product Grid */}
          <div className="min-w-0 lg:col-span-9">
            {productsQuery.isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <CardSkeleton key={n} />
                ))}
              </div>
            ) : productsQuery.isError ? (
              <ErrorState
                message="Unable to load miniature cars from the server."
                onRetry={() => void productsQuery.refetch()}
              />
            ) : !productsQuery.data?.items.length ? (
              <EmptyState
                title="No matching miniature cars"
                description="Try adjusting your scale, manufacturer, or LKR price filters."
                actionLabel="Clear All Filters"
                onAction={resetFilters}
              />
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {productsQuery.data.items.map((item) => {
                    const card = mapProductToCard(item);
                    return (
                      <ProductCard
                        key={card.id}
                        product={card}
                        isWishlisted={wishlistIds.includes(card.id)}
                        onAddToCart={(p) => {
                          addItem(p.id, 1);
                          showToast({
                            variant: 'success',
                            title: 'Added to Cart',
                            description: p.name,
                          });
                        }}
                        onToggleWishlist={(p) => toggleWishlist(p.id)}
                      />
                    );
                  })}
                </div>
                <Pagination
                  page={productsQuery.data.meta?.page ?? page}
                  totalPages={productsQuery.data.meta?.totalPages ?? 1}
                  onPageChange={(nextPage) => updateParam('page', String(nextPage))}
                />
              </>
            )}
          </div>
        </div>

        <AdSlotWrapper slotKey="shop_bottom" />
      </PageLayout>
    </>
  );
}
