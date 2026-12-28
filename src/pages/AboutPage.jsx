import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Target, Eye, FileBadge2, MessageCircle, Mail, ShieldCheck } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { PieChart3D, BarChart3D, Card3D } from '../components/Charts3D';

export default function AboutPage() {
  const { products, categories, settings } = useCatalog();

  const pieData = useMemo(
    () =>
      categories.map((c) => ({
        label: c.shortName,
        value: products.filter((p) => p.category === c.id).length,
      })),
    [categories, products]
  );

  const avgDaysData = [
    { label: 'Logo', value: 2 },
    { label: 'Video', value: 3 },
    { label: 'Web', value: 9 },
    { label: 'Legal', value: 10 },
    { label: 'Mktg', value: 30 },
    { label: 'Apps', value: 45 },
  ];

  return (
    <div className="flex flex-col">
      {/* Clean Hero */}
      <section className="brand-wave-bg border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-light-outline-variant text-brand-orange-dark text-label-sm w-fit">
              <ShieldCheck className="w-3.5 h-3.5" />
              About Us
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-brand-forest">
              Your Digital Growth Partner.
            </h1>
            <p className="text-body-lg text-light-on-surface-variant max-w-lg">
              Technology, creative media &amp; business compliance in one simple marketplace.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link to="/services" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg">
                Services ({products.length}) <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/contact" className="px-5 py-2.5 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-lg">
                Contact
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <img
              src="/assets/logo-full.jpg"
              alt="PRIMEAPPCONNECT"
              className="w-64 lg:w-72 rounded-2xl border border-light-outline-variant shadow-card"
            />
          </div>
        </div>
      </section>

      {/* 3D KPI Row */}
      <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { val: `${products.length}`, label: 'Services' },
          { val: `${categories.length}`, label: 'Categories' },
          { val: '100%', label: 'Upfront Prices' },
          { val: 'MSME', label: 'Udyam Registered' },
        ].map((s) => (
          <Card3D key={s.label} className="p-5 text-center">
            <p className="font-mono text-headline-md font-bold text-brand-forest tabular-nums">{s.val}</p>
            <p className="text-body-sm text-light-on-surface-variant mt-0.5">{s.label}</p>
          </Card3D>
        ))}
      </section>

      {/* 3D Visuals */}
      <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 pb-12 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card3D className="p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-brand-forest">Catalog Breakdown</h2>
          <PieChart3D data={pieData} centerValue={String(products.length)} centerLabel="Packages" />
        </Card3D>

        <Card3D className="p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-brand-forest">Typical Delivery (Days)</h2>
          <BarChart3D data={avgDaysData} formatValue={(v) => `${v}d`} />
        </Card3D>
      </section>

      {/* Minimal Mission, Vision & Udyam */}
      <section className="bg-brand-cream/70 border-t border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card3D className="p-6 flex flex-col gap-3">
            <span className="w-10 h-10 rounded-lg bg-brand-forest text-brand-orange flex items-center justify-center">
              <Target className="w-5 h-5" />
            </span>
            <h2 className="font-headline text-title-md text-brand-forest">Mission</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              Make digital launch &amp; compliance fixed-price, fast, and transparent for every Indian business.
            </p>
          </Card3D>

          <Card3D className="p-6 flex flex-col gap-3">
            <span className="w-10 h-10 rounded-lg bg-brand-forest text-brand-orange flex items-center justify-center">
              <Eye className="w-5 h-5" />
            </span>
            <h2 className="font-headline text-title-md text-brand-forest">Vision</h2>
            <p className="text-body-sm text-light-on-surface-variant">
              One trusted storefront for websites, apps, growth marketing, branding &amp; legal setup.
            </p>
          </Card3D>

          <Card3D variant="forest" className="p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-brand-orange text-white flex items-center justify-center">
                <FileBadge2 className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-headline text-title-md text-white">Udyam MSME</h2>
                <p className="font-mono text-[11px] text-brand-cream/75">
                  {settings.udyamVerified ? settings.udyamNumber : 'Pending Verification'}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-sm bg-brand-orange text-white text-label-sm"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
              <a
                href={`mailto:${settings.supportEmail}`}
                className="flex-1 inline-flex items-center justify-center gap-1 py-2 rounded-sm bg-white/15 text-white text-label-sm"
              >
                <Mail className="w-3.5 h-3.5" /> Email
              </a>
            </div>
          </Card3D>
        </div>
      </section>
    </div>
  );
}
