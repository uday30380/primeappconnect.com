import { useEffect, useState } from 'react';
import { X, Check, AlertCircle, ShoppingCart, Zap, Clock, RotateCcw, FileCheck2 } from 'lucide-react';
import { formatINR } from '../lib/format';

export default function ProductDetailModal({ product, onClose, onAddToCart, onBuyNow }) {
  const [platform, setPlatform] = useState('');
  const [govtFeeOptionId, setGovtFeeOptionId] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [requirements, setRequirements] = useState('');

  useEffect(() => {
    if (!product) return;
    setPlatform(product.platformOptions?.[0] || '');
    setGovtFeeOptionId(product.govtFeeOptions?.[0]?.id || '');
    setBusinessName('');
    setRequirements('');
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  if (!product) return null;

  const selectedGovtOpt = product.govtFeeOptions?.find((o) => o.id === govtFeeOptionId);
  const govtAmount = selectedGovtOpt ? Number(selectedGovtOpt.amount || 0) : 0;
  const totalPreview = Number(product.price || 0) + govtAmount;

  const options = {
    platform,
    govtFeeOptionId,
    businessName,
    requirements,
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-forest-dark/65 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-light-outline-variant rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white border-b border-light-outline-variant px-6 py-4 flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-orange-soft text-brand-orange-dark text-label-sm">
              {product.categoryLabel}
            </span>
            <h2 id="modal-product-title" className="font-headline text-headline-md text-brand-forest mt-1">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="w-8 h-8 rounded-sm border border-light-outline-variant flex items-center justify-center text-light-on-surface hover:bg-brand-cream shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-5 rounded overflow-hidden border border-light-outline-variant bg-brand-cream">
              <img src={product.image} alt={product.name} className="w-full aspect-[4/3] object-cover" />
            </div>
            <div className="sm:col-span-7 flex flex-col gap-2.5">
              <p className="text-body-md text-light-on-surface-variant">{product.shortDesc}</p>
              <div className="flex flex-wrap gap-2 text-body-sm">
                {product.deliveryTime && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-cream text-brand-forest">
                    <Clock className="w-3.5 h-3.5 text-brand-orange" />
                    {product.deliveryTime}
                  </span>
                )}
                {product.revisions && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-cream text-brand-forest">
                    <RotateCcw className="w-3.5 h-3.5 text-brand-orange" />
                    {product.revisions}
                  </span>
                )}
                {product.fileFormats && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-brand-cream text-brand-forest">
                    <FileCheck2 className="w-3.5 h-3.5 text-brand-orange" />
                    {product.fileFormats}
                  </span>
                )}
              </div>
              {product.platforms?.length > 0 && (
                <p className="text-body-sm text-light-on-surface">
                  <strong>Platforms:</strong> {product.platforms.join(', ')}
                </p>
              )}
              {product.campaignLimit && (
                <p className="text-body-sm text-light-on-surface">
                  <strong>Campaign Limit:</strong> {product.campaignLimit}
                </p>
              )}
            </div>
          </div>

          {/* Marketing fee split */}
          {product.category === 'digital-marketing' && (
            <div className="rounded bg-brand-cream border border-light-outline-variant p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <p className="text-label-sm text-light-on-surface-variant uppercase">Management Charges</p>
                <p className="font-mono text-headline-sm text-brand-forest tabular-nums">
                  {formatINR(product.managementFee)}/month
                </p>
              </div>
              <div>
                <p className="text-label-sm text-light-on-surface-variant uppercase">Included Ad Budget</p>
                <p className="font-mono text-headline-sm text-brand-orange-dark tabular-nums">
                  {product.includedAdBudget > 0 ? `${formatINR(product.includedAdBudget)}/month` : '₹0 (Organic)'}
                </p>
              </div>
            </div>
          )}

          {/* Included Features */}
          <div className="rounded bg-brand-cream-soft border border-light-outline-variant p-4 flex flex-col gap-2">
            <h3 className="font-headline text-label-lg text-brand-forest">What&apos;s Included</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-body-sm text-light-on-surface">
              {(product.features || []).map((feat, idx) => (
                <li key={idx} className="flex items-start gap-1.5">
                  <Check className="w-4 h-4 text-brand-orange shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Registration specifics */}
          {product.category === 'business-registrations' && (
            <div className="flex flex-col gap-3">
              <div className="rounded bg-brand-cream border border-light-outline-variant p-4 flex flex-col gap-2 text-body-sm">
                <p><strong>Eligibility:</strong> {product.eligibility}</p>
                {product.requiredDocs?.length > 0 && (
                  <div>
                    <strong>Required Documents:</strong>
                    <ul className="list-disc list-inside mt-1 space-y-0.5 text-light-on-surface-variant">
                      {product.requiredDocs.map((d, i) => <li key={i}>{d}</li>)}
                    </ul>
                  </div>
                )}
                {product.process?.length > 0 && (
                  <div>
                    <strong>Application Process:</strong>
                    <ol className="list-decimal list-inside mt-1 space-y-0.5 text-light-on-surface-variant">
                      {product.process.map((step, i) => <li key={i}>{step}</li>)}
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Option selectors */}
          {product.platformOptions?.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <span className="text-label-md text-brand-forest">Select Development Platform</span>
              <div className="flex flex-wrap gap-2">
                {product.platformOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setPlatform(opt)}
                    className={`px-3 py-1.5 rounded-sm text-label-md border transition-colors ${
                      platform === opt
                        ? 'bg-brand-forest text-white border-brand-forest'
                        : 'bg-white text-light-on-surface border-light-outline-variant hover:bg-brand-cream'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.govtFeeOptions?.length > 0 && (
            <label className="flex flex-col gap-1.5">
              <span className="text-label-md text-brand-forest">Statutory Government Fee Option</span>
              <select
                value={govtFeeOptionId}
                onChange={(e) => setGovtFeeOptionId(e.target.value)}
                className="w-full px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md text-light-on-surface focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange"
              >
                {product.govtFeeOptions.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          )}

          {/* Customer requirements input */}
          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
            <h3 className="font-headline text-label-lg text-brand-forest">
              Project Requirements (Optional now, editable in Cart)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Business / Brand Name</span>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="e.g. Kaveri Organics"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-light-on-surface-variant">Brief / Links / Instructions</span>
                <input
                  type="text"
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Colors, domain idea, Drive link..."
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                />
              </label>
            </div>
          </div>

          {/* Transparent disclaimer note */}
          {product.note && (
            <div className="rounded-sm bg-warning-container/70 border border-warning/30 p-3 flex items-start gap-2 text-body-sm text-on-warning-container">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-warning" />
              <p>{product.note}</p>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="sticky bottom-0 bg-brand-cream border-t border-light-outline-variant px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-body-sm text-light-on-surface-variant block">
              {govtAmount > 0
                ? `Service ${formatINR(product.price)} + Govt Fee ${formatINR(govtAmount)}`
                : product.pricePrefix
                  ? `${product.pricePrefix.trim()} Price`
                  : 'Package Price'}
            </span>
            <span className="font-mono text-headline-md text-brand-forest font-bold tabular-nums">
              {formatINR(totalPreview)}
              {product.unit && <span className="text-body-sm font-normal text-light-on-surface-variant">{product.unit}</span>}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, options);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-lg transition-colors"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onBuyNow(product, options);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg transition-colors"
            >
              <Zap className="w-4 h-4" />
              <span>Buy Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
