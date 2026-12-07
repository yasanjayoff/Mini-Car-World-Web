import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import logoEmblem from '@/assets/brand/logo-emblem.jpg';
import { Breadcrumbs, Card, PageLayout, SectionHeading } from '@/components';
import { AdSlotWrapper } from '@/components/AdSlotWrapper';

export function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Us | Mini Car World</title>
        <meta
          name="description"
          content="Learn about Mini Car World—Sri Lanka's destination for collectible die-cast scale models and source-verified automotive specifications."
        />
      </Helmet>

      <PageLayout narrow>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'About Us' }]} />

        <div className="grid items-center gap-8 md:grid-cols-12">
          <div className="md:col-span-7">
            <SectionHeading
              eyebrow="Our Story"
              title="Two Passions Under One Showroom Roof"
              subtitle="Mini Car World connects precision die-cast collecting with trustworthy, source-cited real automobile engineering archives."
            />
            <p className="text-sm leading-relaxed text-charcoal/80">
              Whether you collect 1:64 JDM pocket icons or display museum-grade 1:18 supercars,
              every miniature tells the story of a real full-size machine. Our store curates
              authentic scale models in Sri Lanka while our encyclopedia documents the exact
              generations behind them—never inventing numbers, always citing manufacturer sources.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="inline-flex h-11 items-center rounded-xl bg-neonPinkStrong px-5 text-sm font-semibold text-surfaceWhite hover:bg-[#ad2068]"
              >
                Explore Mini Car Shop
              </Link>
              <Link
                to="/real-cars"
                className="inline-flex h-11 items-center rounded-xl border border-charcoal/20 px-5 text-sm font-semibold text-charcoal hover:bg-lightGrey"
              >
                Browse Real Cars
              </Link>
            </div>
          </div>
          <div className="flex justify-center md:col-span-5">
            <Card className="inline-flex flex-col items-center p-6 text-center">
              <img
                src={logoEmblem}
                alt="Mini Car World circular showroom emblem"
                className="h-48 w-48 rounded-full object-cover shadow-card"
              />
            </Card>
          </div>
        </div>

        <AdSlotWrapper slotKey="static_page_banner" />
      </PageLayout>
    </>
  );
}
