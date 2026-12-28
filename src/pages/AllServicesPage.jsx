import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import ProductDetailModal from '../components/ProductDetailModal';

export default function AllServicesPage() {
  const { products, categories } = useCatalog();
  const { addItem } = useCart();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      const catOk = selectedCat === 'all' || p.category === selectedCat;
      if (!catOk) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        p.categoryLabel.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return list;
  }, [products, query, selectedCat, sortBy]);

  const handleAdd = (p, opts) => addItem(p, opts, true);
  const handleBuy = (p, opts) => {
    addItem(p, opts, false);
    navigate('/checkout');
  };

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-light-outline-variant pb-6">
        <div>
          <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Complete Directory</span>
          <h1 className="font-headline text-headline-lg text-brand-forest mt-1">All IT &amp; Business Services</h1>
          <p className="text-body-md text-light-on-surface-variant mt-1">
            {products.length} fixed-price digital services across 5 categories. Mix and match services in a single cart.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search 36 services…"
              className="w-full pl-9 pr-3 py-2 rounded-sm bg-white border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort services"
            className="px-3 py-2 rounded-sm bg-white border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          >
            <option value="default">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Quick Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            to={cat.route}
            className="bg-white border border-light-outline-variant rounded p-3 flex items-center justify-between gap-2 hover:border-brand-orange transition-colors"
          >
            <div className="min-w-0">
              <p className="font-headline text-label-lg text-brand-forest truncate">{cat.shortName}</p>
              <p className="text-body-sm text-light-on-surface-variant">
                {products.filter((p) => p.category === cat.id).length} products
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-brand-orange shrink-0" />
          </Link>
        ))}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-4 py-1.5 rounded-full text-label-md transition-colors ${
            selectedCat === 'all'
              ? 'bg-brand-orange text-white'
              : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:bg-brand-cream'
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`px-4 py-1.5 rounded-full text-label-md transition-colors ${
                selectedCat === cat.id
                  ? 'bg-brand-forest text-white'
                  : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:bg-brand-cream'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-light-outline-variant rounded p-12 text-center">
          <p className="font-headline text-headline-sm text-brand-forest">No matching services found</p>
          <p className="text-body-sm text-light-on-surface-variant mt-1">Try clearing your search or category filter.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedCat('all');
            }}
            className="mt-4 px-4 py-2 rounded-sm bg-brand-forest text-white text-label-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filtered.map((product) => (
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
