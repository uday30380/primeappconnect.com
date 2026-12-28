import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Globe,
  Smartphone,
  TrendingUp,
  Clapperboard,
  Landmark,
  ShieldCheck,
  CreditCard,
  Activity,
  Headphones,
  CheckCircle2,
  Star,
  Send,
  ChevronDown,
  Zap,
  Sparkles,
  FileBadge2,
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { FAQS } from '../data/catalog';
import { formatINR } from '../lib/format';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

const CAT_ICON_MAP = {
  Globe,
  Smartphone,
  TrendingUp,
  Clapperboard,
  Landmark,
};

export default function HomePage() {
  const { products, categories, settings } = useCatalog();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('bestsellers');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [enquiry, setEnquiry] = useState({
    name: '',
    phone: '',
    email: '',
    service: 'Website Development',
    message: '',
  });
  const [enquiryState, setEnquiryState] = useState({ loading: false, done: false, error: '' });

  const bestSellers = useMemo(
    () => products.filter((p) => p.bestSeller).slice(0, 6),
    [products]
  );

  const displayedProducts = useMemo(() => {
    if (activeTab === 'bestsellers') return bestSellers;
    return products.filter((p) => p.category === activeTab);
  }, [activeTab, bestSellers, products]);

  const activeCategoryObj = categories.find((c) => c.id === activeTab);

  const handleAddToCart = (product, options) => addItem(product, options, true);
  const handleBuyNow = (product, options) => {
    addItem(product, options, false);
    navigate('/checkout');
  };

  async function handleEnquirySubmit(e) {
    e.preventDefault();
    setEnquiryState({ loading: true, done: false, error: '' });
    if (!isFirebaseConfigured || !db) {
      setEnquiryState({
        loading: false,
        done: false,
        error:
          'Firebase is not connected yet. Configure .env.local to save enquiries, or reach us directly via WhatsApp/Email below.',
      });
      return;
    }
    try {
      await addDoc(collection(db, 'enquiries'), {
        ...enquiry,
        source: 'homepage',
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setEnquiry({ name: '', phone: '', email: '', service: 'Website Development', message: '' });
      setEnquiryState({ loading: false, done: true, error: '' });
    } catch (err) {
      setEnquiryState({ loading: false, done: false, error: err.message || 'Failed to send enquiry.' });
    }
  }

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION — Warm Cream Wave + Forest Green & Flame Orange */}
      <section className="brand-wave-bg border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5 items-start">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-orange-soft border border-brand-orange/30 text-brand-orange-dark text-label-sm">
                  <Zap className="w-3.5 h-3.5" />
                  {settings.heroPromoBadge}
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-success-container text-on-success-container text-label-sm">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Transparent Pricing
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-brand-forest tracking-tight">
                {settings.heroHeadline}
              </h1>

              <p className="text-body-lg text-light-on-surface-variant max-w-prose">
                {settings.heroSubtitle}
              </p>

              {settings.heroPromoOffer && (
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded bg-white/85 border border-light-outline-variant text-body-sm text-brand-forest">
                  <Sparkles className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>{settings.heroPromoOffer}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalog"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark shadow-cta text-label-lg transition-all"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#process"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-lg transition-colors"
                >
                  <span>Get Started</span>
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 w-full border-t border-light-outline-variant">
                <div>
                  <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums block">
                    {products.length}
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">Fixed-price services</span>
                </div>
                <div>
                  <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums block">
                    5
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">Core categories</span>
                </div>
                <div>
                  <span className="font-mono text-headline-sm font-bold text-brand-orange-dark tabular-nums block">
                    100%
                  </span>
                  <span className="text-body-sm text-light-on-surface-variant">Online checkout</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-lg bg-white border border-light-outline-variant overflow-hidden shadow-card">
                <img
                  src="/assets/images/hero-marketplace.jpg"
                  alt="PRIMEAPPCONNECT digital services platform showcasing web, mobile, marketing, and business solutions"
                  className="w-full aspect-[16/9] object-cover"
                />
                <div className="px-4 py-3 bg-brand-cream border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-2">
                  <span className="text-label-md text-brand-forest">
                    Websites · Apps · Marketing · Creative · Registrations
                  </span>
                  <span className="font-mono text-mono-sm font-semibold text-brand-orange-dark">
                    Starting ₹9
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED SERVICES — ALL 5 CATEGORIES */}
      <section className="bg-white border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-14 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Browse by Category</span>
              <h2 className="font-headline text-headline-lg text-brand-forest mt-1">
                Featured Service Categories
              </h2>
              <p className="text-body-md text-light-on-surface-variant mt-1">
                Select any category to explore individual packages with transparent pricing and instant cart checkout.
              </p>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-label-lg text-brand-orange-dark hover:text-brand-forest transition-colors shrink-0"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {categories.map((cat) => {
              const Icon = CAT_ICON_MAP[cat.icon] || Globe;
              const catItems = products.filter((p) => p.category === cat.id);
              const minPrice = catItems.length
                ? Math.min(...catItems.map((p) => Number(p.price || 0)))
                : cat.startingPrice;
              return (
                <Link
                  key={cat.id}
                  to={cat.route}
                  className="group h-full bg-brand-cream-soft border border-light-outline-variant rounded p-4 flex flex-col justify-between gap-4 hover:border-brand-orange hover:bg-white hover:shadow-card transition-all"
                >
                  <div className="flex flex-col gap-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-sm bg-brand-forest text-brand-cream group-hover:bg-brand-orange transition-colors">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="font-headline text-title-md text-brand-forest group-hover:text-brand-orange-dark transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-body-sm text-light-on-surface-variant">{cat.description}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-light-outline-variant/70">
                    <span className="font-mono text-mono-sm text-brand-orange-dark tabular-nums">
                      {catItems.length} · From {formatINR(minPrice)}{cat.unit}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-brand-forest group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. POPULAR SERVICES & BEST SELLING PRODUCTS */}
      <section id="catalog" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 lg:py-14 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Online Service Storefront</span>
            <h2 className="font-headline text-headline-lg text-brand-forest mt-1">
              Popular &amp; Best Selling Products
            </h2>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              Inspect exact deliverables, compare prices, and add multiple services to one cart.
            </p>
          </div>
          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
            Showing {displayedProducts.length} service{displayedProducts.length === 1 ? '' : 's'}
          </span>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Service Categories"
          className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-4"
        >
          <button
            role="tab"
            aria-selected={activeTab === 'bestsellers'}
            onClick={() => setActiveTab('bestsellers')}
            className={`px-4 py-2 rounded-full text-label-md transition-colors ${
              activeTab === 'bestsellers'
                ? 'bg-brand-orange text-white'
                : 'bg-white text-light-on-surface-variant border border-light-outline-variant hover:bg-brand-cream'
            }`}
          >
            Best Sellers ({bestSellers.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter((p) => p.category === cat.id).length;
            const active = activeTab === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(cat.id)}
                className={`px-4 py-2 rounded-full text-label-md transition-colors ${
                  active
                    ? 'bg-brand-forest text-white'
                    : 'bg-white text-light-on-surface-variant border border-light-outline-variant hover:bg-brand-cream'
                }`}
              >
                {cat.shortName} ({count})
              </button>
            );
          })}
        </div>

        {/* Category Disclosure Banner */}
        {activeCategoryObj?.notice && (
          <div className="rounded bg-brand-orange-soft border border-brand-orange/30 p-4 flex items-start gap-2.5 text-body-sm text-brand-forest">
            <ShieldCheck className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
            <p>{activeCategoryObj.notice}</p>
          </div>
        )}

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {displayedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={setSelectedProduct}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          ))}
        </div>

        {activeCategoryObj && (
          <div className="flex justify-center pt-2">
            <Link
              to={activeCategoryObj.route}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm border border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-white text-label-lg transition-colors"
            >
              <span>Open Full {activeCategoryObj.name} Page</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* 4. SIMPLE 3-STEP PROCESS */}
      <section id="process" className="bg-brand-forest text-brand-cream border-y-4 border-brand-orange">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-14 flex flex-col gap-8">
          <div className="flex flex-col gap-1">
            <span className="text-label-sm uppercase text-brand-orange tracking-wider">Simple E-Commerce Flow</span>
            <h2 className="font-headline text-headline-lg text-white">How PRIMEAPPCONNECT Works</h2>
            <p className="text-body-md text-brand-cream/85">
              Purchase professional IT, marketing, creative, and registration services as easily as shopping online.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: '1',
                title: 'Choose Service',
                desc: 'Browse all five categories, compare transparent deliverables, ad budgets, or statutory fees.',
              },
              {
                step: '2',
                title: 'Add to Cart',
                desc: 'Combine multiple services in one cart, apply coupons, and share your project requirements.',
              },
              {
                step: '3',
                title: 'Complete Payment',
                desc: 'Pay securely via Razorpay (UPI, Debit/Credit Card, Net Banking) and track order milestones live.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="bg-brand-forest-dark border border-brand-sage/25 rounded p-6 flex flex-col gap-3"
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-brand-orange text-white font-mono text-title-md font-bold">
                  {item.step}
                </span>
                <h3 className="font-headline text-headline-sm text-white">{item.title}</h3>
                <p className="text-body-md text-brand-cream/80">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. WHY CHOOSE US & UDYAM MSME TRUST SECTION */}
      <section id="trust" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <div>
              <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Built for Trust</span>
              <h2 className="font-headline text-headline-lg text-brand-forest mt-1">
                Why Choose PRIMEAPPCONNECT
              </h2>
              <p className="text-body-md text-light-on-surface-variant mt-1">
                Designed for business owners, startups, students, and enterprises who want predictable pricing without agency delays.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  icon: CreditCard,
                  title: 'No Hidden Charges',
                  desc: 'Ad budgets and statutory government fees are itemized separately before checkout.',
                },
                {
                  icon: Activity,
                  title: 'Live Order Tracking',
                  desc: 'Follow every order across 6 clear stages from Order Received to Delivered.',
                },
                {
                  icon: ShieldCheck,
                  title: 'Verified Gateway Checkout',
                  desc: 'Orders are marked paid only after server-side Razorpay signature verification.',
                },
                {
                  icon: Headphones,
                  title: 'Dedicated Support',
                  desc: 'Direct WhatsApp, email, and customer dashboard support from start to finish.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="bg-white border border-light-outline-variant rounded p-4 flex flex-col gap-2">
                    <span className="w-9 h-9 rounded-sm bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <h3 className="font-headline text-title-md text-brand-forest">{item.title}</h3>
                    <p className="text-body-sm text-light-on-surface-variant">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Udyam MSME Trust Card */}
          <div className="lg:col-span-5 bg-brand-cream border-2 border-brand-forest/20 rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded bg-brand-forest text-brand-cream flex items-center justify-center shrink-0">
                <FileBadge2 className="w-6 h-6 text-brand-orange" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-brand-forest">
                  Udyam Registered – MSME Government of India
                </h3>
                <p className="text-body-sm text-light-on-surface-variant">Official Enterprise Trust &amp; Compliance</p>
              </div>
            </div>

            <div className="bg-white border border-light-outline-variant rounded p-4 flex flex-col gap-2">
              <span className="text-label-sm uppercase text-light-on-surface-variant">Registration Number</span>
              <span className="font-mono text-mono-md text-brand-forest break-all">
                {settings.udyamVerified ? settings.udyamNumber : 'UDYAM-XX-00-XXXXXXX (Pending Verification Display)'}
              </span>
              <p className="text-body-sm text-light-on-surface-variant">
                {settings.udyamVerified
                  ? 'Verified MSME registration certificate is available for viewing below.'
                  : 'Only the verified registration number and official certificate will be displayed once verification is completed in Admin Settings.'}
              </p>
            </div>

            {settings.udyamVerified && settings.udyamCertificateUrl ? (
              <a
                href={settings.udyamCertificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark"
              >
                <FileBadge2 className="w-4 h-4" />
                <span>View Official Udyam Certificate</span>
              </a>
            ) : (
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm border border-brand-forest text-brand-forest bg-white hover:bg-brand-forest hover:text-white text-label-md transition-colors"
              >
                <span>Request Verification Copy</span>
              </Link>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-body-sm">
              <span className="px-2.5 py-1 rounded-full bg-success-container text-on-success-container text-label-sm">
                256-Bit SSL · Razorpay Secured
              </span>
              <Link to="/about" className="text-brand-orange-dark font-semibold hover:underline">
                Learn About Us →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CUSTOMER TESTIMONIALS */}
      <section className="bg-brand-cream border-y border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-14 flex flex-col gap-6">
          <div>
            <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Client Stories</span>
            <h2 className="font-headline text-headline-lg text-brand-forest mt-1">Trusted by Growing Businesses</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {(settings.testimonials || []).map((t, i) => (
              <article
                key={t.id || i}
                className="bg-white border border-light-outline-variant rounded p-6 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-0.5 text-brand-orange">
                    {Array.from({ length: t.rating || 5 }).map((_, sIdx) => (
                      <Star key={sIdx} className="w-4 h-4 fill-brand-orange" />
                    ))}
                  </div>
                  <p className="text-body-md text-light-on-surface leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant">
                  <p className="font-headline text-label-lg text-brand-forest">{t.author}</p>
                  <p className="text-body-sm text-light-on-surface-variant">{t.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ & CONTACT ENQUIRY */}
      <section id="faq" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* FAQs */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div>
              <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Need Answers?</span>
              <h2 className="font-headline text-headline-lg text-brand-forest mt-1">
                Frequently Asked Questions
              </h2>
            </div>
            <div className="flex flex-col gap-3">
              {FAQS.map((item, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group bg-white border border-light-outline-variant rounded p-4"
                >
                  <summary className="font-headline text-title-md text-brand-forest cursor-pointer list-none flex items-center justify-between gap-3">
                    <span>{item.q}</span>
                    <ChevronDown className="w-4 h-4 text-brand-orange shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-body-md text-light-on-surface-variant pt-2.5 leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </div>

          {/* Enquiry Box */}
          <div className="lg:col-span-6 bg-white border border-light-outline-variant rounded-lg p-6 shadow-sm flex flex-col gap-4">
            <div>
              <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Quick Consultation</span>
              <h2 className="font-headline text-headline-md text-brand-forest mt-1">Contact &amp; Enquiry</h2>
              <p className="text-body-sm text-light-on-surface-variant mt-1">
                Questions about custom app add-ons, ad budgets, or registration eligibility? Send us a message.
              </p>
            </div>

            <form onSubmit={handleEnquirySubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Full Name *</span>
                  <input
                    required
                    type="text"
                    value={enquiry.name}
                    onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                    placeholder="Priya Sharma"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Phone / WhatsApp *</span>
                  <input
                    required
                    type="tel"
                    value={enquiry.phone}
                    onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Email Address *</span>
                  <input
                    required
                    type="email"
                    value={enquiry.email}
                    onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                    placeholder="priya@company.in"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Service Interested In</span>
                  <select
                    value={enquiry.service}
                    onChange={(e) => setEnquiry({ ...enquiry, service: e.target.value })}
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  >
                    <option>Website Development</option>
                    <option>Mobile Application Development</option>
                    <option>Digital Marketing</option>
                    <option>Video Editing &amp; Logo Design</option>
                    <option>Business Registrations</option>
                  </select>
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Message *</span>
                <textarea
                  required
                  rows={3}
                  value={enquiry.message}
                  onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                  placeholder="Tell us about your project or question..."
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </label>

              {enquiryState.error && (
                <p className="text-body-sm text-light-error bg-light-error-container/60 p-2.5 rounded-sm">
                  {enquiryState.error}
                </p>
              )}
              {enquiryState.done && (
                <p className="text-body-sm text-on-success-container bg-success-container p-2.5 rounded-sm">
                  Enquiry submitted to our team! We will contact you within 2 business hours.
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={enquiryState.loading}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>{enquiryState.loading ? 'Sending…' : 'Send Enquiry'}</span>
                </button>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md"
                >
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />
    </div>
  );
}
