import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import heroBanner from '@/assets/brand/hero-banner.jpg';
import logoEmblem from '@/assets/brand/logo-emblem.jpg';
import logoMark from '@/assets/brand/logo-mark.svg';
import {
  AdSpace,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  Checkbox,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageLayout,
  Pagination,
  SectionHeading,
  Select,
  Skeleton,
  Tabs,
  Textarea,
} from '@/components';
import { useToast } from '@/hooks/useToast';
import { fetchApiHealth } from '@/services/api';

interface TokenRow {
  token: string;
  hex: string;
  usage: string;
}

const COLOR_TOKENS: TokenRow[] = [
  { token: 'Pastel Pink', hex: '#E8A0C5', usage: 'Soft showroom highlights & ring accents' },
  { token: 'Soft Cyan', hex: '#A9DDEA', usage: 'Secondary CTAs & info badges' },
  { token: 'Light Pink', hex: '#F8E6EF', usage: 'Subtle tinted containers' },
  { token: 'Neon Pink', hex: '#E94D9B', usage: 'Brand accent & active borders' },
  { token: 'Neon Pink Strong (AA)', hex: '#C42978', usage: 'Primary CTA fill with white text' },
  { token: 'Dark Charcoal', hex: '#15151A', usage: 'Primary typography & dark sections' },
  { token: 'Light Grey', hex: '#F4F5F7', usage: 'Elevated cards & neutral backgrounds' },
];

export function PhaseOneShowcasePage() {
  const { showToast } = useToast();
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const healthQuery = useQuery({
    queryKey: ['api-health'],
    queryFn: fetchApiHealth,
    retry: 1,
  });

  return (
    <div className="min-h-screen bg-surfaceWhite">
      <header className="sticky top-0 z-40 border-b border-charcoal/10 bg-surfaceWhite/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <img src={logoMark} alt="Mini Car World emblem" className="h-10 w-10 rounded-full" />
            <div>
              <p className="font-display text-base font-bold leading-tight text-charcoal">
                MINI CAR WORLD
              </p>
              <p className="text-[11px] font-medium text-charcoal/65">
                Phase 1 Foundation & Design System
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {healthQuery.isLoading ? (
              <Badge variant="neutral">Checking API...</Badge>
            ) : healthQuery.isSuccess ? (
              <Badge variant="success">
                API: {healthQuery.data.db.status} ({healthQuery.data.db.mode})
              </Badge>
            ) : (
              <Badge variant="danger">API Offline</Badge>
            )}
          </div>
        </div>
      </header>

      <main>
        <section className="relative overflow-hidden bg-charcoal text-surfaceWhite">
          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
            <div className="lg:col-span-6">
              <Badge variant="pink" className="mb-4">
                Automotive Showroom Design System
              </Badge>
              <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Welcome to Mini Car World
              </h1>
              <p className="mt-4 text-base leading-relaxed text-surfaceWhite/80">
                Discover collectible miniature cars and explore the world&apos;s most iconic
                automobiles. Phase 1 establishes the core tokens, reusable component library, and
                Express + MongoDB API foundation.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  variant="primary"
                  onClick={() =>
                    showToast({
                      variant: 'success',
                      title: 'Design System Ready',
                      description: 'All Phase 1 reusable tokens and controls are active.',
                    })
                  }
                >
                  Trigger Toast
                </Button>
                <Button variant="secondary" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-surfaceWhite/15 bg-charcoal shadow-glowPink">
                <img
                  src={heroBanner}
                  alt="Mini Car World showroom hero composition"
                  className="aspect-video w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <PageLayout>
          <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Phase 1 Component Kit' }]} />

          <AdSpace slotKey="design_system_banner" minHeightPx={96} />

          <SectionHeading
            eyebrow="Brand Identity"
            title="Colour Tokens & Emblem"
            subtitle="WCAG AA calibrated tokens pairing Pastel Pink, Soft Cyan, and Neon Pink accents with crisp Dark Charcoal typography."
          />

          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-4 flex flex-col items-center justify-center text-center">
              <img
                src={logoEmblem}
                alt="Mini Car World circular reference emblem"
                className="h-44 w-44 rounded-full object-cover shadow-card"
              />
              <p className="mt-4 font-display text-sm font-semibold text-charcoal">
                Circular Brand Emblem + Vector Mark
              </p>
            </Card>
            <div className="min-w-0 lg:col-span-8">
              <DataTable
                columns={[
                  {
                    key: 'swatch',
                    header: 'Swatch',
                    render: (row) => (
                      <span
                        className="inline-block h-6 w-10 rounded-md border border-charcoal/15"
                        style={{ backgroundColor: row.hex }}
                        aria-hidden="true"
                      />
                    ),
                  },
                  { key: 'token', header: 'Token', render: (row) => <strong>{row.token}</strong> },
                  { key: 'hex', header: 'Hex', render: (row) => <code>{row.hex}</code> },
                  { key: 'usage', header: 'Usage', render: (row) => row.usage },
                ]}
                rows={COLOR_TOKENS}
                rowKey={(row) => row.token}
              />
            </div>
          </div>

          <div className="mt-12">
            <SectionHeading
              eyebrow="Component Library"
              title="Interactive Controls & States"
              subtitle="Verified accessible inputs, tabs, pagination, skeletons, empty/error states, and confirmation dialogs."
            />

            <Tabs
              items={[
                {
                  id: 'controls',
                  label: 'Buttons & Form Controls',
                  content: (
                    <Card>
                      <div className="flex flex-wrap gap-3">
                        <Button variant="primary">Primary</Button>
                        <Button variant="secondary">Secondary</Button>
                        <Button variant="outline">Outline</Button>
                        <Button variant="ghost">Ghost</Button>
                        <Button variant="danger" onClick={() => setConfirmOpen(true)}>
                          Confirm Dialog
                        </Button>
                      </div>
                      <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        <Input label="Collector Name" placeholder="e.g. Kasun Perera" required />
                        <Select
                          label="Preferred Scale"
                          options={[
                            { label: '1:18 Die-Cast', value: '1:18' },
                            { label: '1:43 Die-Cast', value: '1:43' },
                            { label: '1:64 Die-Cast', value: '1:64' },
                          ]}
                          placeholderOption="Choose scale"
                        />
                        <Input
                          label="Field with Validation Error"
                          defaultValue="invalid@"
                          error="Please enter a valid email address."
                        />
                        <div className="flex items-end pb-2">
                          <Checkbox label="Subscribe to new release alerts" defaultChecked />
                        </div>
                      </div>
                      <div className="mt-4">
                        <Textarea
                          label="Order Notes"
                          placeholder="Optional delivery instructions..."
                        />
                      </div>
                    </Card>
                  ),
                },
                {
                  id: 'states',
                  label: 'Feedback & Loaders',
                  content: (
                    <div className="grid gap-6 md:grid-cols-2">
                      <EmptyState
                        title="No Items in Preview"
                        description="Reusable empty state displayed when filters return zero matching records."
                        actionLabel="Reset Filters"
                        onAction={() => showToast({ variant: 'info', title: 'Filters cleared' })}
                      />
                      <ErrorState
                        message="Unable to load resource preview. Retry handler works cleanly."
                        onRetry={() => void healthQuery.refetch()}
                      />
                      <Card className="md:col-span-2">
                        <p className="mb-3 text-sm font-semibold text-charcoal">Skeleton Loader</p>
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-1/3" />
                          <Skeleton className="h-4 w-2/3" />
                        </div>
                        <Pagination page={page} totalPages={5} onPageChange={setPage} />
                      </Card>
                    </div>
                  ),
                },
              ]}
            />
          </div>
        </PageLayout>
      </main>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Showroom Modal">
        <p className="text-sm text-charcoal/80">
          Accessible modal dialog with Escape-key support and backdrop dismissal.
        </p>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          showToast({ variant: 'success', title: 'Action confirmed' });
        }}
        title="Delete Sample Item?"
        message="This reusable ConfirmDialog guards destructive user and admin actions."
        confirmLabel="Confirm Action"
      />
    </div>
  );
}
