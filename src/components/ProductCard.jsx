import { ShoppingCart, Zap, Eye, Check, Clock, RotateCcw, FileText, Smartphone } from 'lucide-react';
import { formatINR } from '../lib/format';

export default function ProductCard({
  product,
  onViewDetails,
  onAddToCart,
  onBuyNow,
}) {
  const isMarketing = product.category === 'digital-marketing';
  const isRegistration = product.category === 'business-registrations';
  const isApp = product.category === 'mobile-app-development';
  const isVideo = product.subcategory === 'video-editing';
  const isLogo = product.subcategory === 'logo-design';

  const highlightBorder =
    product.isPremium || product.badge === 'Flagship Web' || product.badge === 'Growth Bundle' || product.badge === 'Full Vector Kit'
      ? 'border-2 border-brand-orange'
      : 'border border-light-outline-variant hover:border-brand-forest';

  return (
    <article
      className={`h-full bg-white rounded ${highlightBorder} p-4 flex flex-col justify-between gap-4 transition-all duration-150 hover:shadow-card`}
    >
      <div className="flex flex-col gap-3">
        {/* Product Image */}
        <div className="relative rounded-sm bg-brand-cream overflow-hidden border border-light-outline-variant/70">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full aspect-[4/3] object-cover"
          />
          <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
            {product.badge ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-orange text-white text-label-sm shadow-sm">
                {product.badge}
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-brand-forest/90 text-brand-cream text-label-sm">
                {product.categoryLabel}
              </span>
            )}
          </div>
          {isApp && (
            <div className="absolute bottom-2 right-2 flex items-center gap-1 px-2 py-0.5 rounded bg-brand-forest/90 text-brand-cream text-[11px] font-medium">
              <Smartphone className="w-3 h-3 text-brand-orange" />
              <span>Android &amp; iOS</span>
            </div>
          )}
        </div>

        {/* Title & Short Description */}
        <header className="flex flex-col gap-1">
          <h3 className="font-headline text-title-md text-light-on-surface leading-snug">
            {product.name}
          </h3>
          <p className="text-body-sm text-light-on-surface-variant">
            {product.shortDesc}
          </p>
        </header>

        {/* Category-specific transparent fee / spec boxes */}
        {isMarketing && (
          <div className="rounded-sm bg-brand-cream border border-light-outline-variant/80 p-2.5 flex flex-col gap-1 text-body-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant">Management Fee:</span>
              <span className="font-mono font-semibold text-brand-forest tabular-nums">
                {formatINR(product.managementFee)}/mo
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant">Included Ad Budget:</span>
              <span className="font-mono font-semibold text-brand-orange-dark tabular-nums">
                {product.includedAdBudget > 0
                  ? `${formatINR(product.includedAdBudget)}/mo`
                  : '₹0 (Organic)'}
              </span>
            </div>
            {product.campaignLimit && (
              <p className="text-[11px] text-light-on-surface-variant pt-1 border-t border-light-outline-variant/60">
                {product.campaignLimit}
              </p>
            )}
          </div>
        )}

        {isRegistration && (
          <div className="rounded-sm bg-brand-cream border border-light-outline-variant/80 p-2.5 flex flex-col gap-1 text-body-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-light-on-surface-variant">Professional / CA Fee:</span>
              <span className="font-mono font-semibold text-brand-forest tabular-nums">
                {formatINR(product.professionalFee ?? product.price)}
              </span>
            </div>
            <div className="flex items-start justify-between gap-2 pt-0.5">
              <span className="text-light-on-surface-variant shrink-0">Govt Fee:</span>
              <span className="font-mono text-[11px] text-brand-orange-dark text-right leading-tight">
                {product.govtFeeLabel || (product.govtFee > 0 ? `${formatINR(product.govtFee)} separate` : '₹0')}
              </span>
            </div>
          </div>
        )}

        {(isVideo || isLogo) && (
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {product.duration && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/70 text-brand-forest">
                <Clock className="w-3 h-3 text-brand-orange" />
                {product.duration}
              </span>
            )}
            {product.fileFormats && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/70 text-brand-forest">
                <FileText className="w-3 h-3 text-brand-orange" />
                {product.fileFormats}
              </span>
            )}
            {product.revisions && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/70 text-brand-forest">
                <RotateCcw className="w-3 h-3 text-brand-orange" />
                {product.revisions}
              </span>
            )}
          </div>
        )}

        {/* Top Features preview */}
        {!isMarketing && !isRegistration && Array.isArray(product.features) && (
          <ul className="flex flex-col gap-1 text-body-sm text-light-on-surface">
            {product.features.slice(0, 4).map((feat, idx) => (
              <li key={idx} className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-brand-orange shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Price & Actions */}
      <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            {product.pricePrefix && (
              <span className="text-[11px] font-medium text-light-on-surface-variant block leading-none mb-0.5">
                {product.pricePrefix.trim()}
              </span>
            )}
            <span className="font-mono text-headline-sm text-brand-forest font-semibold tabular-nums">
              {formatINR(product.price)}
              {product.unit && (
                <span className="text-body-sm font-normal text-light-on-surface-variant">
                  {product.unit}
                </span>
              )}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="inline-flex items-center gap-1 text-label-md text-brand-orange-dark hover:text-brand-forest transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy Now</span>
          </button>
        </div>
      </div>
    </article>
  );
}
