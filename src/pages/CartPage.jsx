import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Lock, ShoppingCart, Tag, Trash2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';

export default function CartPage() {
  const {
    items,
    subtotal,
    govtFeesTotal,
    discount,
    total,
    couponCode,
    appliedCoupon,
    updateQty,
    updateItemMeta,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [couponFeedback, setCouponFeedback] = useState(null);
  const navigate = useNavigate();

  function handleCouponSubmit(e) {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponFeedback(res);
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Step 2 of 3 · Review &amp; Requirements</span>
          <h1 className="font-headline text-headline-lg text-brand-forest mt-1">Your Service Cart</h1>
          <p className="text-body-md text-light-on-surface-variant mt-1">
            Combine services across categories, add your project requirements, and apply coupons before checkout.
          </p>
        </div>
        <Link
          to="/services"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-white text-brand-forest border border-light-outline-variant hover:bg-brand-cream text-label-md"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Continue Shopping</span>
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <div className="w-16 h-16 rounded-full bg-brand-cream flex items-center justify-center text-brand-forest">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="font-headline text-headline-sm text-brand-forest">Your cart is empty</h2>
          <p className="text-body-md text-light-on-surface-variant max-w-md">
            Browse our 36 fixed-price services across Website Development, Mobile Apps, Digital Marketing, Video &amp; Logo Design, and Business Registrations.
          </p>
          <Link
            to="/services"
            className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg"
          >
            <span>Browse All Services</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Items Column */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {items.map((item) => (
              <article
                key={item.key}
                className="bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex items-start gap-4 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-16 rounded-sm object-cover border border-light-outline-variant bg-brand-cream shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="font-mono text-mono-sm text-brand-orange-dark">{item.categoryLabel}</span>
                      <h2 className="font-headline text-title-md text-brand-forest">{item.name}</h2>
                      <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                        {formatINR(item.unitPrice)}{item.unit} each
                        {item.platform ? ` · Platform: ${item.platform}` : ''}
                      </p>
                      {item.product.category === 'digital-marketing' && (
                        <p className="text-xs text-brand-forest mt-1 bg-brand-cream px-2 py-0.5 rounded inline-block">
                          Mgmt {formatINR(item.product.managementFee)} + Ad Budget {formatINR(item.product.includedAdBudget)}
                        </p>
                      )}
                      {item.govtFeeAmount > 0 && (
                        <p className="text-xs text-brand-orange-dark mt-1">
                          Statutory Govt Fee selected: +{formatINR(item.govtFeeAmount)} × {item.qty}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:flex-col sm:items-end gap-3 shrink-0">
                    <span className="font-mono text-headline-sm font-semibold text-brand-forest tabular-nums">
                      {formatINR(item.lineTotal)}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="inline-flex items-center border border-light-outline-variant rounded-sm bg-brand-cream-soft">
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 hover:bg-brand-cream font-mono text-brand-forest"
                        >
                          −
                        </button>
                        <span className="w-8 text-center font-mono text-mono-md tabular-nums">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.key, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 hover:bg-brand-cream font-mono text-brand-forest"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        className="inline-flex items-center gap-1 px-2 py-1.5 rounded-sm text-light-error hover:bg-light-error-container text-label-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Per-Service Project Requirements */}
                <div className="border-t border-light-outline-variant pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-brand-forest">Business / Brand Name</span>
                    <input
                      type="text"
                      value={item.businessName || ''}
                      onChange={(e) => updateItemMeta(item.key, { businessName: e.target.value })}
                      placeholder="e.g. Kaveri Organics Pvt Ltd"
                      className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm text-brand-forest">
                      Project Requirements / Footage Link / Domain Notes
                    </span>
                    <input
                      type="text"
                      value={item.requirements || ''}
                      onChange={(e) => updateItemMeta(item.key, { requirements: e.target.value })}
                      placeholder="Colors, sample sites, Drive link, brand brief..."
                      className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                    />
                  </label>
                  {item.product.govtFeeOptions?.length > 0 && (
                    <label className="sm:col-span-2 flex flex-col gap-1">
                      <span className="text-label-sm text-brand-forest">Statutory Government Fee Option</span>
                      <select
                        value={item.govtFeeOptionId || ''}
                        onChange={(e) => updateItemMeta(item.key, { govtFeeOptionId: e.target.value })}
                        className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                      >
                        {item.product.govtFeeOptions.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>
              </article>
            ))}
          </div>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5 sticky top-24">
            <h2 className="font-headline text-headline-sm text-brand-forest">Order Summary</h2>

            <form onSubmit={handleCouponSubmit} className="flex flex-col gap-2">
              <label htmlFor="cart-coupon" className="text-label-md text-brand-forest">
                Have a Coupon Code?
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="cart-coupon"
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Try PRIME10"
                    className="w-full pl-9 pr-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md uppercase focus:outline-none focus:border-brand-orange"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md shrink-0"
                >
                  Apply
                </button>
              </div>
              {couponFeedback ? (
                <p className={`text-body-sm ${couponFeedback.ok ? 'text-success' : 'text-light-error'}`}>
                  {couponFeedback.message}
                </p>
              ) : (
                <p className="text-body-sm text-light-on-surface-variant">
                  Try <span className="font-mono font-semibold">PRIME10</span> (10% off) or{' '}
                  <span className="font-mono font-semibold">WELCOME500</span> (₹500 off ₹1,000+).
                </p>
              )}
              {appliedCoupon && (
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-xs text-light-error hover:underline text-left w-fit"
                >
                  Remove coupon {appliedCoupon.code}
                </button>
              )}
            </form>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Service Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Statutory Govt Fees</span>
                <span className="font-mono tabular-nums">{formatINR(govtFeesTotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Coupon Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center border-t border-light-outline-variant pt-3 mt-1">
                <span className="font-headline text-title-md text-brand-forest">Total Payable</span>
                <span className="font-mono text-headline-md font-bold text-brand-forest tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark shadow-cta text-label-lg"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-body-sm text-light-on-surface-variant">
              <Lock className="w-4 h-4 text-success shrink-0" />
              <span>Secured by Razorpay · UPI, Debit/Credit Cards &amp; Net Banking</span>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
