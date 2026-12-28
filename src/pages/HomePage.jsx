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
  Star,
  Send,
  ChevronDown,
  FileBadge2,
  MousePointerClick,
  ShoppingCart,
  Lock,
} from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import { PieChart3D, BarChart3D, Card3D } from '../components/Charts3D';

const CAT_ICON_MAP = {
  Globe,
  Smartphone,
  TrendingUp,
  Clapperboard,
  Landmark,
};

const SHORT_FAQS = [
  { q: 'How do I share requirements?', a: 'Enter briefs inside Cart or after checkout in My Orders.' },
  { q: 'Are ad budgets included?', a: 'Management fee & ad spend are split separately. Extra spend needs approval.' },
  { q: 'Are govt fees included?', a: 'CA fees and statutory govt fees are listed separately. Approval depends on eligibility.' },
  { q: 'What is in ₹9–₹19 logos?', a: 'Limited PNG/JPEG starter files (0–1 revision). Vectors included in ₹29–₹39.' },
  { q: 'How are payments verified?', a: 'Razorpay UPI/Card/NetBanking with server-side signature check.' },
];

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

  const bestSellers = useMemo(() => products.filter((p) => p.bestSeller).slice(0, 6), [products]);

  const displayedProducts = useMemo(() => {
    if (activeTab === 'bestsellers') return bestSellers;
    return products.filter((p) => p.category === activeTab);
  }, [activeTab, bestSellers, products]);

  // 3D Chart data derived live from CatalogContext
  const pieData = useMemo(
    () =>
      categories.map((cat) => ({
        label: cat.shortName,
        value: products.filter((p) => p.category === cat.id).length,
      })),
    [categories, products]
  );

  const barData = useMemo(() => {
    const minOf = (list, fb) =>
      list.length ? Math.min(...list.map((p) => Number(p.price || 0))) : fb;
    return [
      { label: 'Logo', value: minOf(products.filter((p) => p.subcategory === 'logo-design'), 9) },
      { label: 'Video', value: minOf(products.filter((p) => p.subcategory === 'video-editing'), 199) },
      { label: 'Legal', value: minOf(products.filter((p) => p.category === 'business-registrations'), 999) },
      { label: 'Web', value: minOf(products.filter((p) => p.category === 'website-development'), 4999) },
      { label: 'Mktg', value: minOf(products.filter((p) => p.category === 'digital-marketing'), 7999) },
      { label: 'Apps', value: minOf(products.filter((p) => p.category === 'mobile-app-development'), 30000) },
    ];
  }, [products]);

  const activeCategoryObj = categories.find((c) => c.id === activeTab);
  const compactNotice =
    activeTab === 'digital-marketing'
      ? 'Management fee & ad spend shown separately · Extra spend requires approval.'
      : activeTab === 'business-registrations'
        ? 'CA fee & statutory govt fee shown separately · Approval depends on eligibility.'
        : activeTab === 'mobile-app-development'
          ? 'Android & iOS + Admin Panel · Third-party APIs billed extra.'
          : activeTab === 'video-logo-design'
            ? '₹9–₹19 logos: PNG/JPEG starter · ₹29–₹39: SVG/AI vector kit.'
            : null;

  const handleAddToCart = (product, options) => addItem(product, options, true);
  const handleBuyNow = (product, options) => {
    addItem(product, options, false);
    navigate('/checkout');
  };

  async function handleEnquirySubmit(e) {
    e.preventDefault();
    setEnquiryState({ loading: true, done: false, error: '' });
    if (!isFirebaseConfigured || !db) {
      setEnquiryState({ loading: false, done: false, error: 'Connect Firebase to submit enquiries.' });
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
      setEnquiryState({ loading: false, done: false, error: err.message || 'Failed to send.' });
    }
  }

  return (
    <div className="flex flex-col">
      {/* 1. MINIMAL HERO + FLOATING 3D KPI CARDS */}
      <section className="brand-wave-bg border-b border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 flex flex-col gap-5 items-start">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-light-outline-variant text-brand-orange-dark text-label-sm shadow-sm">
                <span className="w-2 h-2 rounded-full bg-brand-orange" />
                IT Services Marketplace
              </span>

              <h1 className="font-headline text-display-lg-mobile lg:text-display-lg text-brand-forest tracking-tight">
                {settings.heroHeadline}
              </h1>

              <p className="text-body-lg text-light-on-surface-variant max-w-lg">
                Websites, apps, marketing, creative &amp; registrations — priced upfront.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#catalog"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark shadow-cta text-label-lg transition-colors"
                >
                  <span>Explore Services</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#process"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-lg transition-colors"
                >
                  <span>Get Started</span>
                </a>
              </div>

              {/* 3 Compact 3D KPI Mini-Cards */}
              <div className="grid grid-cols-3 gap-3 pt-3 w-full max-w-md">
                <Card3D className="p-3 text-center">
                  <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums block">
                    {products.length}
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant">Services</span>
                </Card3D>
                <Card3D className="p-3 text-center">
                  <span className="font-mono text-headline-sm font-bold text-brand-orange-dark tabular-nums block">
                    {categories.length}
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant">Categories</span>
                </Card3D>
                <Card3D className="p-3 text-center">
                  <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums block">
                    ₹9+
                  </span>
                  <span className="text-[11px] text-light-on-surface-variant">Starting</span>
                </Card3D>
              </div>
            </div>

            <div className="lg:col-span-6 stage-3d">
              <div className="iso-float rounded-xl bg-white border border-light-outline-variant overflow-hidden shadow-card">
                <img
                  src="/assets/images/hero-marketplace.jpg"
                  alt="PRIMEAPPCONNECT 3D Digital Services Marketplace"
                  className="w-full aspect-[16/9] object-cover"
                />
                <div className="px-4 py-2.5 bg-brand-cream border-t border-light-outline-variant flex items-center justify-between text-label-sm">
                  <span className="text-brand-forest">Web · Apps · Ads · Design · Legal</span>
                  <span className="font-mono text-brand-orange-dark">PRIME10 → 10% Off</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 3D VISUAL OVERVIEW — PIE CHART + BAR CHART */}
      <section className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <Card3D className="lg:col-span-6 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-forest">Service Mix</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-orange-soft text-brand-orange-dark text-label-sm font-mono">
                {products.length} Total
              </span>
            </div>
            <PieChart3D
              data={pieData}
              centerValue={String(products.length)}
              centerLabel="Services"
              formatValue={(v) => `${v} items`}
            />
          </Card3D>

          <Card3D className="lg:col-span-6 p-6 flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-headline-sm text-brand-forest">Starting Price Scale</h2>
              <span className="px-2.5 py-0.5 rounded-full bg-brand-cream text-brand-forest text-label-sm font-mono">
                INR (₹)
              </span>
            </div>
            <BarChart3D
              data={barData}
              formatValue={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
            />
          </Card3D>
        </div>
      </section>

      {/* 3. FIVE 3D CATEGORY CARDS */}
      <section className="bg-brand-cream/70 border-y border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-3">
            <h2 className="font-headline text-headline-lg text-brand-forest">Categories</h2>
            <Link to="/services" className="inline-flex items-center gap-1 text-label-lg text-brand-orange-dark hover:text-brand-forest">
              All Services <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {categories.map((cat) => {
              const Icon = CAT_ICON_MAP[cat.icon] || Globe;
              const catItems = products.filter((p) => p.category === cat.id);
              const minPrice = catItems.length
                ? Math.min(...catItems.map((p) => Number(p.price || 0)))
                : cat.startingPrice;
              return (
                <Link key={cat.id} to={cat.route} className="group h-full">
                  <Card3D className="h-full p-5 flex flex-col justify-between gap-5">
                    <span className="inline-flex items-center justify-center w-11 h-11 rounded-lg bg-brand-forest text-brand-cream group-hover:bg-brand-orange transition-colors shadow-sm">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h3 className="font-headline text-title-md text-brand-forest group-hover:text-brand-orange-dark transition-colors">
                        {cat.shortName}
                      </h3>
                      <p className="font-mono text-mono-sm text-brand-orange-dark tabular-nums mt-1">
                        {catItems.length} · ₹{minPrice.toLocaleString('en-IN')}{cat.unit}
                      </p>
                    </div>
                  </Card3D>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. BEST SELLERS & CATALOG */}
      <section id="catalog" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-headline text-headline-lg text-brand-forest">Popular Services</h2>
          <div role="tablist" className="flex flex-wrap gap-2">
            <button
              role="tab"
              aria-selected={activeTab === 'bestsellers'}
              onClick={() => setActiveTab('bestsellers')}
              className={`px-3.5 py-1.5 rounded-full text-label-md transition-colors ${
                activeTab === 'bestsellers'
                  ? 'bg-brand-orange text-white'
                  : 'bg-white border border-light-outline-variant hover:bg-brand-cream'
              }`}
            >
              Best Sellers
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                role="tab"
                aria-selected={activeTab === cat.id}
                onClick={() => setActiveTab(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-label-md transition-colors ${
                  activeTab === cat.id
                    ? 'bg-brand-forest text-white'
                    : 'bg-white border border-light-outline-variant hover:bg-brand-cream'
                }`}
              >
                {cat.shortName}
              </button>
            ))}
          </div>
        </div>

        {compactNotice && (
          <div className="rounded-sm bg-brand-orange-soft border border-brand-orange/30 px-4 py-2 text-body-sm text-brand-forest flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-brand-orange shrink-0" />
            <span>{compactNotice}</span>
          </div>
        )}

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
          <div className="flex justify-center">
            <Link
              to={activeCategoryObj.route}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-brand-forest text-brand-forest hover:bg-brand-forest hover:text-white text-label-md transition-colors"
            >
              View {activeCategoryObj.name} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* 5. 3D PROCESS CARDS */}
      <section id="process" className="bg-brand-forest text-brand-cream border-y-4 border-brand-orange">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 flex flex-col gap-6">
          <h2 className="font-headline text-headline-lg text-white">3 Simple Steps</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { step: '01', title: 'Choose Service', icon: MousePointerClick },
              { step: '02', title: 'Add to Cart', icon: ShoppingCart },
              { step: '03', title: 'Complete Payment', icon: Lock },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Card3D key={item.step} variant="forest" className="p-6 flex items-center justify-between gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-label-md text-brand-orange">{item.step}</span>
                    <h3 className="font-headline text-headline-sm text-white">{item.title}</h3>
                  </div>
                  <span className="w-12 h-12 rounded-xl bg-brand-orange text-white flex items-center justify-center shrink-0 shadow-cta">
                    <Icon className="w-6 h-6" />
                  </span>
                </Card3D>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE US + UDYAM 3D CARD */}
      <section id="trust" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: CreditCard, label: 'Upfront Pricing' },
              { icon: Activity, label: '6-Step Tracking' },
              { icon: ShieldCheck, label: 'Verified Razorpay' },
              { icon: Headphones, label: 'Direct Support' },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <Card3D key={f.label} className="p-5 flex flex-col items-center text-center justify-center gap-3">
                  <span className="w-11 h-11 rounded-lg bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="font-headline text-label-lg text-brand-forest">{f.label}</span>
                </Card3D>
              );
            })}
          </div>

          <Card3D variant="forest" className="lg:col-span-4 p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-lg bg-brand-orange text-white flex items-center justify-center shrink-0">
                <FileBadge2 className="w-5 h-5" />
              </span>
              <div>
                <h3 className="font-headline text-title-md text-white">Udyam MSME</h3>
                <p className="text-[11px] text-brand-cream/75">Government of India</p>
              </div>
            </div>
            <div className="rounded bg-white/10 px-3 py-2 font-mono text-xs text-brand-cream truncate">
              {settings.udyamVerified ? settings.udyamNumber : 'UDYAM-XX-00-XXXXXXX (Pending)'}
            </div>
            {settings.udyamVerified && settings.udyamCertificateUrl ? (
              <a
                href={settings.udyamCertificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center py-2 rounded-sm bg-brand-orange text-white text-label-sm hover:bg-brand-orange-dark"
              >
                View Certificate
              </a>
            ) : (
              <Link to="/about" className="text-label-sm text-brand-orange hover:underline">
                Trust Details →
              </Link>
            )}
          </Card3D>
        </div>
      </section>

      {/* 7. MINIMAL TESTIMONIALS */}
      <section className="bg-brand-cream/70 border-y border-light-outline-variant">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-6 py-12 flex flex-col gap-5">
          <h2 className="font-headline text-headline-lg text-brand-forest">Client Reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {(settings.testimonials || []).map((t, i) => (
              <Card3D key={t.id || i} className="p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <div className="flex gap-0.5 text-brand-orange">
                    {Array.from({ length: t.rating || 5 }).map((_, k) => (
                      <Star key={k} className="w-3.5 h-3.5 fill-brand-orange" />
                    ))}
                  </div>
                  <p className="text-body-sm text-light-on-surface leading-relaxed">“{t.quote}”</p>
                </div>
                <div className="border-t border-light-outline-variant/60 pt-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-brand-forest">{t.author}</span>
                  <span className="text-light-on-surface-variant">{t.role}</span>
                </div>
              </Card3D>
            ))}
          </div>
        </div>
      </section>

      {/* 8. COMPACT FAQ & ENQUIRY */}
      <section id="faq" className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-brand-forest mb-1">FAQ</h2>
            {SHORT_FAQS.map((item, idx) => (
              <details key={idx} open={idx === 0} className="group bg-white border border-light-outline-variant rounded-lg p-3.5">
                <summary className="font-headline text-label-lg text-brand-forest cursor-pointer list-none flex items-center justify-between gap-2">
                  <span>{item.q}</span>
                  <ChevronDown className="w-4 h-4 text-brand-orange shrink-0 transition-transform group-open:rotate-180" />
                </summary>
                <p className="text-body-sm text-light-on-surface-variant pt-2">{item.a}</p>
              </details>
            ))}
          </div>

          <Card3D className="lg:col-span-6 p-6 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-brand-forest">Quick Enquiry</h2>
            <form onSubmit={handleEnquirySubmit} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  required
                  type="text"
                  value={enquiry.name}
                  onChange={(e) => setEnquiry({ ...enquiry, name: e.target.value })}
                  placeholder="Name *"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                />
                <input
                  required
                  type="tel"
                  value={enquiry.phone}
                  onChange={(e) => setEnquiry({ ...enquiry, phone: e.target.value })}
                  placeholder="Phone *"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                />
                <input
                  required
                  type="email"
                  value={enquiry.email}
                  onChange={(e) => setEnquiry({ ...enquiry, email: e.target.value })}
                  placeholder="Email *"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                />
                <select
                  value={enquiry.service}
                  onChange={(e) => setEnquiry({ ...enquiry, service: e.target.value })}
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                >
                  <option>Website Development</option>
                  <option>Mobile Application Development</option>
                  <option>Digital Marketing</option>
                  <option>Video Editing &amp; Logo Design</option>
                  <option>Business Registrations</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={enquiry.message}
                onChange={(e) => setEnquiry({ ...enquiry, message: e.target.value })}
                placeholder="Project brief *"
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
              />
              {enquiryState.error && <p className="text-xs text-light-error">{enquiryState.error}</p>}
              {enquiryState.done && <p className="text-xs text-success">Sent! We will reply shortly.</p>}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={enquiryState.loading}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{enquiryState.loading ? 'Sending…' : 'Send'}</span>
                </button>
                <a
                  href={`https://wa.me/${settings.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md"
                >
                  WhatsApp
                </a>
              </div>
            </form>
          </Card3D>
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
