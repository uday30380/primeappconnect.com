import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR } from '../lib/format';

export default function CartDrawer() {
  const {
    items,
    subtotal,
    govtFeesTotal,
    discount,
    total,
    couponCode,
    appliedCoupon,
    drawerOpen,
    setDrawerOpen,
    updateQty,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();

  const [couponInput, setCouponInput] = useState(couponCode || '');
  const [couponMsg, setCouponMsg] = useState(null);
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const res = applyCoupon(couponInput);
    setCouponMsg(res);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-forest-dark/60 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) setDrawerOpen(false);
      }}
    >
      <div className="bg-white w-full max-w-md h-full border-l border-light-outline-variant flex flex-col justify-between shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 bg-brand-cream border-b border-light-outline-variant flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-brand-orange" />
            <h2 className="font-headline text-headline-sm text-brand-forest">Your Service Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close cart"
            className="w-8 h-8 rounded-sm border border-light-outline-variant bg-white flex items-center justify-center hover:bg-brand-cream-soft"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-3">
          {items.length === 0 ? (
            <div className="py-12 text-center flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-brand-cream flex items-center justify-center text-brand-forest">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <p className="font-headline text-title-md text-brand-forest">Your cart is empty</p>
              <p className="text-body-sm text-light-on-surface-variant max-w-xs">
                Combine websites, mobile apps, marketing plans, video edits, logos, or registrations in one cart.
              </p>
              <Link
                to="/services"
                onClick={() => setDrawerOpen(false)}
                className="mt-1 px-4 py-2 rounded-sm bg-brand-orange text-white text-label-md hover:bg-brand-orange-dark"
              >
                Explore Services
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="border border-light-outline-variant rounded-sm p-3 bg-white flex items-start justify-between gap-3"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-14 h-12 rounded-sm object-cover border border-light-outline-variant shrink-0 bg-brand-cream"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-headline text-label-lg text-brand-forest truncate">{item.name}</p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    {formatINR(item.unitPrice)}{item.unit}
                    {item.platform ? ` · ${item.platform}` : ''}
                  </p>
                  {item.govtFeeAmount > 0 && (
                    <p className="text-[11px] text-brand-orange-dark">
                      + Govt Fee: {formatINR(item.govtFeeAmount)}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <div className="inline-flex items-center border border-light-outline-variant rounded-sm">
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.qty - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-brand-cream text-brand-forest font-mono"
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-mono-sm tabular-nums">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.key, item.qty + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-brand-cream text-brand-forest font-mono"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="text-light-error hover:bg-light-error-container p-1.5 rounded-sm"
                      aria-label={`Remove ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <span className="font-mono text-mono-md font-semibold text-brand-forest tabular-nums shrink-0">
                  {formatINR(item.lineTotal)}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Summary & CTA */}
        {items.length > 0 && (
          <div className="border-t border-light-outline-variant bg-brand-cream-soft p-5 flex flex-col gap-3">
            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Coupon (PRIME10)"
                  className="w-full pl-8 pr-3 py-2 rounded-sm bg-white border border-light-outline-variant text-body-sm uppercase focus:outline-none focus:border-brand-orange"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark"
              >
                Apply
              </button>
            </form>
            {couponMsg && (
              <p className={`text-[12px] ${couponMsg.ok ? 'text-success' : 'text-light-error'}`}>
                {couponMsg.message}
              </p>
            )}
            {appliedCoupon && (
              <div className="flex items-center justify-between text-body-sm text-success">
                <span>Applied: <strong>{appliedCoupon.code}</strong></span>
                <button type="button" onClick={removeCoupon} className="underline text-xs">
                  Remove
                </button>
              </div>
            )}

            <div className="flex flex-col gap-1 text-body-sm border-t border-light-outline-variant pt-2.5">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Service Subtotal</span>
                <span className="font-mono tabular-nums">{formatINR(subtotal)}</span>
              </div>
              {govtFeesTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-light-on-surface-variant">Statutory Govt Fees</span>
                  <span className="font-mono tabular-nums">{formatINR(govtFeesTotal)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="font-mono tabular-nums">-{formatINR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-1.5 mt-1 border-t border-light-outline-variant">
                <span className="font-headline text-title-md text-brand-forest">Total Payable</span>
                <span className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums">
                  {formatINR(total)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/cart');
                }}
                className="px-3 py-2.5 rounded-sm border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md"
              >
                Edit Cart &amp; Brief
              </button>
              <button
                type="button"
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/checkout');
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md"
              >
                <span>Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
