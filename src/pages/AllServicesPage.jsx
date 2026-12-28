import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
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
        p.categoryLabel.toLowerCase().includes(q)
      );
    });
    if (sortBy === 'price-asc') list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === 'price-desc') list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    return list;
  }, [products, query, selectedCat, sortBy]);

  const handleAdd = (p, opts) => addItem(p, opts, true);
  const handleBuy = (p, opts) => {
    addItem(p, opts, false);
    navigate('/checkout');
  };

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-light-outline-variant pb-5">
        <h1 className="font-headline text-headline-lg text-brand-forest">
          All Services <span className="font-mono text-title-md text-brand-orange-dark">({filtered.length})</span>
        </h1>
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search services…"
              className="w-full pl-9 pr-3 py-2 rounded-full bg-white border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort"
            className="px-4 py-2 rounded-full bg-white border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
          >
            <option value="default">Featured</option>
            <option value="price-asc">Low → High</option>
            <option value="price-desc">High → Low</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={`px-4 py-1.5 rounded-full text-label-md ${
            selectedCat === 'all' ? 'bg-brand-orange text-white' : 'bg-white border border-light-outline-variant hover:bg-brand-cream'
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCat(cat.id)}
            className={`px-4 py-1.5 rounded-full text-label-md ${
              selectedCat === cat.id ? 'bg-brand-forest text-white' : 'bg-white border border-light-outline-variant hover:bg-brand-cream'
            }`}
          >
            {cat.shortName} ({products.filter((p) => p.category === cat.id).length})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-light-outline-variant rounded-lg p-12 text-center">
          <p className="font-headline text-title-md text-brand-forest">No results</p>
          <button type="button" onClick={() => { setQuery(''); setSelectedCat('all'); }} className="mt-3 px-4 py-2 rounded-full bg-brand-forest text-white text-label-sm">
            Reset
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
