import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, AlertCircle, Check, ShoppingCart, Zap, Film, Palette, Sparkles } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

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

  // Special featured showcase for Dating App Development (Category 2)
  const datingApp =
    categoryId === 'mobile-app-development'
      ? items.find((p) => p.id === 'app-dating' || p.isPremium)
      : null;
  const standardApps = datingApp ? items.filter((p) => p.id !== datingApp.id) : items;

  // Two distinct sections for Category 4 (Video Editing & Logo Design)
  const videoItems = categoryId === 'video-logo-design' ? items.filter((p) => p.subcategory === 'video-editing') : [];
  const logoItems = categoryId === 'video-logo-design' ? items.filter((p) => p.subcategory === 'logo-design') : [];

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      {/* Breadcrumb + Header */}
      <div className="border-b border-light-outline-variant pb-6 flex flex-col gap-2">
        <div className="text-body-sm text-light-on-surface-variant flex items-center gap-1.5">
          <Link to="/" className="hover:text-brand-orange-dark">Home</Link>
          <span>/</span>
          <Link to="/services" className="hover:text-brand-orange-dark">Services</Link>
          <span>/</span>
          <span className="text-brand-forest font-medium">{category.name}</span>
        </div>
        <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider mt-1">
          {items.length} Fixed-Price Packages
        </span>
        <h1 className="font-headline text-headline-lg text-brand-forest">{category.name}</h1>
        <p className="text-body-md text-light-on-surface-variant max-w-2xl">{category.description}</p>
      </div>

      {/* Category Transparency Disclosure */}
      {category.notice && (
        <div
          className={`rounded p-4 border flex items-start gap-3 text-body-sm ${
            categoryId === 'business-registrations'
              ? 'bg-warning-container/75 border-warning/40 text-on-warning-container'
              : 'bg-brand-orange-soft border-brand-orange/35 text-brand-forest'
          }`}
        >
          {categoryId === 'business-registrations' ? (
            <AlertCircle className="w-5 h-5 text-warning shrink-0 mt-0.5" />
          ) : (
            <ShieldCheck className="w-5 h-5 text-brand-orange shrink-0 mt-0.5" />
          )}
          <p className="leading-relaxed">{category.notice}</p>
        </div>
      )}

      {/* SPECIAL FLAGSHIP: Dating App Development */}
      {datingApp && (
        <section className="bg-brand-forest text-brand-cream rounded-lg border-2 border-brand-orange p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-card">
          <div className="lg:col-span-5">
            <img
              src={datingApp.image}
              alt={datingApp.name}
              className="w-full aspect-[4/3] object-cover rounded border border-brand-sage/40 bg-brand-cream"
            />
          </div>
          <div className="lg:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-brand-orange text-white text-label-sm">
                <Sparkles className="w-3.5 h-3.5" />
                Premium Flagship Product
              </span>
              <span className="px-3 py-1 rounded-full bg-brand-forest-dark border border-brand-sage/30 text-brand-cream text-label-sm">
                Android &amp; iOS Options
              </span>
            </div>
            <h2 className="font-headline text-headline-lg text-white">{datingApp.name}</h2>
            <p className="text-body-md text-brand-cream/85">{datingApp.shortDesc}</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-body-sm text-brand-cream">
              {(datingApp.features || []).map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-brand-orange shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-label-sm text-brand-cream/80 mr-1">Platform:</span>
              {(datingApp.platformOptions || ['Android', 'iOS', 'Android + iOS']).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setDatingPlatform(opt)}
                  className={`px-3 py-1 rounded-sm text-label-sm border transition-colors ${
                    datingPlatform === opt
                      ? 'bg-brand-orange border-brand-orange text-white'
                      : 'bg-brand-forest-dark border-brand-sage/30 text-brand-cream hover:border-white'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>

            <p className="text-xs text-brand-cream/75">{datingApp.note}</p>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-brand-sage/25">
              <div>
                <span className="text-xs text-brand-cream/75 block">Starting Price</span>
                <span className="font-mono text-headline-lg text-white tabular-nums">
                  {formatINR(datingApp.price)}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedProduct(datingApp)}
                  className="px-4 py-2.5 rounded-sm border border-brand-cream/40 text-brand-cream hover:bg-white/10 text-label-md"
                >
                  View Full Specs
                </button>
                <button
                  type="button"
                  onClick={() => handleAdd(datingApp, { platform: datingPlatform })}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-white text-brand-forest hover:bg-brand-cream text-label-md font-semibold"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleBuy(datingApp, { platform: datingPlatform })}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md font-semibold"
                >
                  <Zap className="w-4 h-4" />
                  <span>Buy Now</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Category 4: Split into TWO separate sections (A. Video Editing & B. Logo Design) */}
      {categoryId === 'video-logo-design' ? (
        <div className="flex flex-col gap-12">
          <section className="flex flex-col gap-5">
            <div className="flex items-center gap-3 border-b border-light-outline-variant pb-3">
              <span className="w-10 h-10 rounded-sm bg-brand-forest text-brand-cream flex items-center justify-center">
                <Film className="w-5 h-5 text-brand-orange" />
              </span>
              <div>
                <span className="text-label-sm uppercase text-brand-orange-dark">Section A · {videoItems.length} Services</span>
                <h2 className="font-headline text-headline-md text-brand-forest">Video Editing</h2>
              </div>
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
            <div className="flex items-center gap-3 border-b border-light-outline-variant pb-3">
              <span className="w-10 h-10 rounded-sm bg-brand-forest text-brand-cream flex items-center justify-center">
                <Palette className="w-5 h-5 text-brand-orange" />
              </span>
              <div>
                <span className="text-label-sm uppercase text-brand-orange-dark">Section B · {logoItems.length} Services</span>
                <h2 className="font-headline text-headline-md text-brand-forest">Logo Design</h2>
                <p className="text-body-sm text-light-on-surface-variant">
                  Clear complexity, file formats, and revisions. Starter tiers (₹9–₹19) include limited non-vector PNG/JPEG deliverables.
                </p>
              </div>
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
