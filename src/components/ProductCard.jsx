import { ShoppingCart, Zap, Eye, Clock, RotateCcw, FileText, Smartphone } from 'lucide-react';
import { formatINR } from '../lib/format';
import { SplitBarMini } from './Charts3D';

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

  const isFlagship =
    product.isPremium ||
    product.badge === 'Flagship Web' ||
    product.badge === 'Growth Bundle' ||
    product.badge === 'Full Vector Kit';

  return (
    <article
      className={`h-full card-3d rounded-lg p-4 flex flex-col justify-between gap-3.5 ${
        isFlagship ? '!border-brand-orange !border-2' : ''
      }`}
    >
      <div className="flex flex-col gap-3">
        {/* Clean preview visual */}
        <div className="relative rounded overflow-hidden border border-light-outline-variant/60 bg-brand-cream">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="w-full aspect-[4/3] object-cover"
          />
          <span
            className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-label-sm shadow-sm ${
              product.badge ? 'bg-brand-orange text-white' : 'bg-brand-forest/90 text-brand-cream'
            }`}
          >
            {product.badge || product.categoryLabel}
          </span>
          {isApp && (
            <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-brand-forest/90 text-brand-cream text-[11px]">
              <Smartphone className="w-3 h-3 text-brand-orange" />
              iOS &amp; Android
            </span>
          )}
        </div>

        {/* Minimal title */}
        <h3 className="font-headline text-title-md text-brand-forest leading-snug">
          {product.name}
        </h3>

        {/* Visual Split Bars instead of verbose text */}
        {isMarketing && (
          <SplitBarMini
            leftLabel={`Mgmt ${formatINR(product.managementFee)}`}
            leftValue={product.managementFee}
            rightLabel={`Ad ${formatINR(product.includedAdBudget)}`}
            rightValue={product.includedAdBudget}
            rightText={
              product.includedAdBudget > 0
                ? `Ad ${formatINR(product.includedAdBudget)}`
                : '₹0 Ad (Organic)'
            }
          />
        )}

        {isRegistration && (
          <SplitBarMini
            leftLabel={`CA ${formatINR(product.professionalFee ?? product.price)}`}
            leftValue={product.professionalFee ?? product.price}
            rightLabel="Govt"
            rightValue={product.govtFee || 0}
            rightText={
              product.govtFee > 0
                ? `Govt ${formatINR(product.govtFee)}+ sep.`
                : product.govtFeeIncluded
                  ? 'Govt ₹0'
                  : 'Govt extra'
            }
          />
        )}

        {/* Compact spec chips */}
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          {product.deliveryTime && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/60 text-brand-forest">
              <Clock className="w-3 h-3 text-brand-orange" />
              {product.deliveryTime}
            </span>
          )}
          {(isVideo || isLogo) && product.revisions && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/60 text-brand-forest">
              <RotateCcw className="w-3 h-3 text-brand-orange" />
              {product.revisions}
            </span>
          )}
          {isLogo && product.fileFormats && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-sm bg-brand-cream border border-light-outline-variant/60 text-brand-forest">
              <FileText className="w-3 h-3 text-brand-orange" />
              {product.fileFormats}
            </span>
          )}
          {isVideo && product.duration && (
            <span className="px-2 py-0.5 rounded-sm bg-brand-orange-soft text-brand-orange-dark font-medium">
              {product.duration.replace(' (9:16 vertical)', '')}
            </span>
          )}
          {!isMarketing && !isRegistration && !isVideo && !isLogo && (
            <span className="px-2 py-0.5 rounded-sm bg-brand-cream text-light-on-surface-variant">
              {(product.features || []).length} inclusions
            </span>
          )}
        </div>
      </div>

      {/* Clean price + 3 crisp actions */}
      <div className="flex flex-col gap-2.5 pt-3 border-t border-light-outline-variant">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            {product.pricePrefix && (
              <span className="text-[11px] text-light-on-surface-variant mr-1">From</span>
            )}
            <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums">
              {formatINR(product.price)}
            </span>
            {product.unit && (
              <span className="text-body-sm text-light-on-surface-variant">{product.unit}</span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onViewDetails(product)}
            className="inline-flex items-center gap-1 text-label-md text-brand-orange-dark hover:text-brand-forest transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Specs</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md transition-colors"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>
          <button
            type="button"
            onClick={() => onBuyNow(product)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md transition-colors"
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy</span>
          </button>
        </div>
      </div>
    </article>
  );
}
