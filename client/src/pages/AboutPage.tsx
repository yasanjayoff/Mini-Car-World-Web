import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import logoEmblem from '@/assets/brand/logo-emblem.jpg';
import { Breadcrumbs, PageLayout } from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';

export function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Us | Mini Car World</title>
        <meta
          name="description"
          content="Learn about Mini Car World: Sri Lanka's destination for collectible die-cast scale models and source-verified automotive specifications."
        />
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

        <div className="grid items-center gap-10 border-b border-charcoal/10 pb-12 md:grid-cols-12">
          <div className="md:col-span-7">
            <h1 className="font-display text-3xl font-bold tracking-tight text-charcoal sm:text-4xl">
              Two automotive passions under one showroom roof
            </h1>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-mutedInk">
              Mini Car World connects precision die-cast collecting with trustworthy, source-cited
              real automobile engineering archives.
            </p>
            <p className="mt-4 max-w-[60ch] text-base leading-relaxed text-charcoal/85">
              Whether you collect 1:64 JDM pocket icons or display museum-grade 1:18 supercars,
              every miniature represents a real full-size machine. Our store curates authentic
              scale models in Sri Lanka while our encyclopedia documents the exact generations behind
              them, always citing manufacturer sources.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link
                to="/shop"
                className="inline-flex h-12 items-center rounded-xl bg-neonPinkStrong px-6 text-base font-semibold text-surfaceWhite transition-colors duration-150 hover:bg-[#a51e62]"
              >
                Explore Mini Car Shop
              </Link>
              <Link
                to="/real-cars"
                className="text-base font-semibold text-charcoal underline-offset-4 hover:text-neonPinkText hover:underline"
              >
                Browse Real Cars →
              </Link>
            </div>
          </div>

          <div className="flex justify-center md:col-span-5">
            <div className="overflow-hidden rounded-full border border-charcoal/10 p-2">
              <img
                src={logoEmblem}
                alt="Mini Car World circular showroom emblem"
                className="h-52 w-52 rounded-full object-cover"
              />
            </div>
          </div>
        </div>

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
