import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Check, ShoppingCart, Zap, Film, Palette, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';
import { BarChart3D, PieChart3D, Card3D } from '../components/Charts3D';

export default function CategoryPage({ categoryId }) {
  const { products, categories } = useCatalog();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [datingPlatform, setDatingPlatform] = useState('Android + iOS');

  const category = categories.find((c) => c.id === categoryId) || categories[0];
  const items = products.filter((p) => p.category === categoryId);

  const handleAdd = (p, opts) => addItem(p, opts, true);
  const handleBuy = (p, opts) => {
    addItem(p, opts, false);
    navigate('/checkout');
  };

  const datingApp =
    categoryId === 'mobile-app-development'
      ? items.find((p) => p.id === 'app-dating' || p.isPremium)
      : null;
  const standardApps = datingApp ? items.filter((p) => p.id !== datingApp.id) : items;

  const videoItems = categoryId === 'video-logo-design' ? items.filter((p) => p.subcategory === 'video-editing') : [];
  const logoItems = categoryId === 'video-logo-design' ? items.filter((p) => p.subcategory === 'logo-design') : [];

  // Compact 3D summary chart per category
  const priceBarData = useMemo(
    () =>
      items.slice(0, 6).map((p) => ({
        label: p.name.split(' ')[0].slice(0, 8),
        value: Number(p.price || 0),
      })),
    [items]
  );

  const marketingSplitData = useMemo(() => {
    if (categoryId !== 'digital-marketing') return [];
    const totalMgmt = items.reduce((s, p) => s + Number(p.managementFee || 0), 0);
    const totalAds = items.reduce((s, p) => s + Number(p.includedAdBudget || 0), 0);
    return [
      { label: 'Mgmt Fees', value: totalMgmt, color: '#20402C', sideColor: '#13261A' },
      { label: 'Ad Budget', value: totalAds, color: '#FA5E1D', sideColor: '#B83D0B' },
    ];
  }, [categoryId, items]);

  const shortNote =
    categoryId === 'digital-marketing'
      ? 'Mgmt fee & ad budget split clearly · Extra spend needs approval · No unlimited campaigns.'
      : categoryId === 'business-registrations'
        ? 'CA fee & statutory govt fee separated · Approval depends on eligibility.'
        : categoryId === 'mobile-app-development'
          ? 'Android & iOS + Admin Dashboard · 3rd-party APIs billed extra.'
          : categoryId === 'video-logo-design'
            ? '₹9–₹19 logos: PNG starter · ₹29–₹39: SVG/AI vector kit.'
            : 'Domain & hosting billed separately if not owned.';

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      {/* Header + 3D Category Visual */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center border-b border-light-outline-variant pb-8">
        <div className="lg:col-span-6 flex flex-col gap-3">
          <div className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5">
            <Link to="/" className="hover:text-brand-orange-dark">Home</Link>
            <span>/</span>
            <Link to="/services" className="hover:text-brand-orange-dark">Services</Link>
            <span>/</span>
            <span className="text-brand-forest font-medium">{category.shortName}</span>
          </div>
          <h1 className="font-headline text-headline-lg text-brand-forest">{category.name}</h1>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm bg-brand-orange-soft border border-brand-orange/30 text-body-sm text-brand-forest w-fit">
            <ShieldCheck className="w-4 h-4 text-brand-orange shrink-0" />
            <span>{shortNote}</span>
          </div>
        </div>

        <Card3D className="lg:col-span-6 p-4">
          {categoryId === 'digital-marketing' ? (
            <PieChart3D
              data={marketingSplitData}
              centerValue="6"
              centerLabel="Plans"
              size={180}
              formatValue={(v) => formatINR(v)}
            />
          ) : (
            <BarChart3D
              data={priceBarData}
              height={165}
              formatValue={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
            />
          )}
        </Card3D>
      </div>

      {/* Flagship Dating App Card */}
      {datingApp && (
        <Card3D variant="forest" className="!border-2 !border-brand-orange p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-5">
            <img
              src={datingApp.image}
              alt={datingApp.name}
              className="w-full aspect-[4/3] object-cover rounded-lg border border-brand-sage/30 bg-brand-cream"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-orange text-white text-label-sm w-fit">
              <Sparkles className="w-3.5 h-3.5" />
              Premium Flagship
            </span>
            <h2 className="font-headline text-headline-lg text-white">{datingApp.name}</h2>

            <div className="flex flex-wrap gap-2 text-xs">
              {['Login', 'Profiles', 'Matching', 'Chat', 'Notifications', 'Admin Panel'].map((chip) => (
                <span key={chip} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-brand-cream border border-white/15">
                  <Check className="w-3 h-3 text-brand-orange" /> {chip}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(datingApp.platformOptions || ['Android', 'iOS', 'Android + iOS']).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDatingPlatform(opt)}
                  className={`px-3 py-1 rounded-sm text-label-sm border ${
                    datingPlatform === opt
                      ? 'bg-brand-orange border-brand-orange text-white'
                      : 'bg-brand-forest-dark border-brand-sage/30 text-brand-cream'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-brand-sage/25">
              <span className="font-mono text-headline-lg text-white tabular-nums">
                {formatINR(datingApp.price)}
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(datingApp)}
                  className="px-4 py-2 rounded-sm border border-white/35 text-white hover:bg-white/10 text-label-md"
                >
                  Specs
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(datingApp, { platform: datingPlatform })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-white text-brand-forest font-semibold text-label-md"
                >
                  <ShoppingCart className="w-4 h-4" /> Add
                </button>
                <button
                  type="button"
                  onClick={() => handleBuy(datingApp, { platform: datingPlatform })}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-sm bg-brand-orange text-white font-semibold text-label-md hover:bg-brand-orange-dark"
                >
                  <Zap className="w-4 h-4" /> Buy
                </button>
              </div>
            </div>
          </div>
        </Card3D>
      )}

      {/* Category 4: Video Editing & Logo Design */}
      {categoryId === 'video-logo-design' ? (
        <div className="flex flex-col gap-12">
          <section className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-brand-forest text-brand-orange flex items-center justify-center">
                <Film className="w-5 h-5" />
              </span>
              <h2 className="font-headline text-headline-md text-brand-forest">Video Editing ({videoItems.length})</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {videoItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={setSelectedProduct}
                  onAddToCart={handleAdd}
                  onBuyNow={handleBuy}
                />
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-lg bg-brand-forest text-brand-orange flex items-center justify-center">
                <Palette className="w-5 h-5" />
              </span>
              <h2 className="font-headline text-headline-md text-brand-forest">Logo Design ({logoItems.length})</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {logoItems.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={setSelectedProduct}
                  onAddToCart={handleAdd}
                  onBuyNow={handleBuy}
                />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {(datingApp ? standardApps : items).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onViewDetails={setSelectedProduct}
              onAddToCart={handleAdd}
              onBuyNow={handleBuy}
            />
          ))}
        </div>
      )}

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAdd}
        onBuyNow={handleBuy}
      />
    </div>
  );
}
