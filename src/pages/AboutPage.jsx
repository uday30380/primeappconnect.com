import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Target,
  Eye,
  ShieldCheck,
  ReceiptText,
  Activity,
  FileBadge2,
  Headphones,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export default function AboutPage() {
  const { products, categories, settings } = useCatalog();

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="brand-wave-bg border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange-soft text-brand-orange-dark text-label-sm w-fit">
              <ShieldCheck className="w-3.5 h-3.5" />
              About PRIMEAPPCONNECT
            </span>
            <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-brand-forest">
              Your Digital Growth Partner.
            </h1>
            <p className="text-body-lg text-light-on-surface-variant leading-relaxed max-w-prose">
              PRIMEAPPCONNECT brings technology, digital marketing, creative media, and statutory business registrations together under one transparent e-commerce platform. Instead of opaque quotes and scattered vendors, startups, SMEs, students, and enterprises can browse fixed-price services, compare deliverables upfront, and check out online in minutes.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg"
              >
                <span>Explore All {products.length} Services</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-lg"
              >
                <span>Contact Our Team</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <img
              src="/assets/logo-full.jpg"
              alt="PRIMEAPPCONNECT Official Brand Logo"
              className="w-full max-w-sm mx-auto rounded-2xl border border-light-outline-variant shadow-card"
            />
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="bg-white border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { val: `${products.length}`, label: 'Fixed-Price Digital Services' },
            { val: `${categories.length}`, label: 'Core Service Categories' },
            { val: '100%', label: 'Transparent Fee Breakdown' },
            { val: 'MSME', label: 'Udyam Registered Enterprise' },
          ].map((stat) => (
            <div key={stat.label} className="bg-brand-cream-soft border border-light-outline-variant rounded-lg p-5">
              <p className="font-mono text-headline-md font-bold text-brand-forest tabular-nums">{stat.val}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-sm bg-brand-forest text-brand-cream flex items-center justify-center">
            <Target className="w-5 h-5 text-brand-orange" />
          </span>
          <h2 className="font-headline text-headline-md text-brand-forest">Our Mission</h2>
          <p className="text-body-md text-light-on-surface-variant leading-relaxed">
            To make launching and scaling a business in India simple, affordable, and predictable—by turning websites, mobile apps, digital marketing, branding, and business compliance into clear, shoppable digital products.
          </p>
        </div>

        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
          <span className="w-10 h-10 rounded-sm bg-brand-forest text-brand-cream flex items-center justify-center">
            <Eye className="w-5 h-5 text-brand-orange" />
          </span>
          <h2 className="font-headline text-headline-md text-brand-forest">Our Vision</h2>
          <p className="text-body-md text-light-on-surface-variant leading-relaxed">
            To become India&apos;s most trusted single-window IT Services &amp; Business Growth Marketplace where every founder—from first-time student entrepreneurs to established SMEs—gets honest pricing and accountable delivery.
          </p>
        </div>
      </section>

      {/* Our Services & Why Choose Us */}
      <section className="bg-brand-cream border-y border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 flex flex-col gap-8">
          <div>
            <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Our Standards</span>
            <h2 className="font-headline text-headline-lg text-brand-forest mt-1">Why Customers Choose Us</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <article className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
              <span className="w-10 h-10 rounded-sm bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center">
                <ReceiptText className="w-5 h-5" />
              </span>
              <h3 className="font-headline text-headline-sm text-brand-forest">Zero Hidden Charges</h3>
              <p className="text-body-md text-light-on-surface-variant">
                Digital marketing packages clearly separate management fees from included ad spend. Business registrations display CA/professional fees separately from statutory government fees.
              </p>
            </article>
            <article className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
              <span className="w-10 h-10 rounded-sm bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center">
                <Activity className="w-5 h-5" />
              </span>
              <h3 className="font-headline text-headline-sm text-brand-forest">Live Order Tracking</h3>
              <p className="text-body-md text-light-on-surface-variant">
                Every order moves through 6 tracked stages: Order Received, Payment Successful, Work in Progress, Under Review, Completed, and Delivered.
              </p>
            </article>
            <article className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
              <span className="w-10 h-10 rounded-sm bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center">
                <Headphones className="w-5 h-5" />
              </span>
              <h3 className="font-headline text-headline-sm text-brand-forest">Responsive Customer Support</h3>
              <p className="text-body-md text-light-on-surface-variant">
                Reach our team directly on WhatsApp ({settings.supportPhone}) or email ({settings.supportEmail}) during {settings.workingHours}.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Udyam Registration Trust Display */}
      <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12">
        <div className="bg-white border-2 border-brand-forest/20 rounded-lg p-6 lg:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded bg-brand-forest text-brand-cream flex items-center justify-center shrink-0">
              <FileBadge2 className="w-6 h-6 text-brand-orange" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="font-headline text-headline-md text-brand-forest">
                Udyam Registered – MSME Government of India
              </h2>
              <p className="font-mono text-mono-md text-brand-orange-dark">
                {settings.udyamVerified ? settings.udyamNumber : 'UDYAM-XX-00-XXXXXXX (Pending Final Verification Display)'}
              </p>
              <p className="text-body-sm text-light-on-surface-variant max-w-2xl">
                Official registration number and certificate preview are displayed here only once verified by the administrator. All transactions are processed securely via Razorpay.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 shrink-0">
            {settings.udyamVerified && settings.udyamCertificateUrl && (
              <a
                href={settings.udyamCertificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark"
              >
                View Certificate
              </a>
            )}
            <a
              href={`https://wa.me/${settings.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-brand-orange text-white text-label-md hover:bg-brand-orange-dark"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Desk</span>
            </a>
            <a
              href={`mailto:${settings.supportEmail}`}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm border border-light-outline-variant text-brand-forest text-label-md hover:bg-brand-cream"
            >
              <Mail className="w-4 h-4" />
              <span>Email Support</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
