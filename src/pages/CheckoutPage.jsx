import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, AlertCircle, Smartphone, CreditCard, Building2 } from 'lucide-react';
import { httpsCallable } from 'firebase/functions';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useCatalog } from '../context/CatalogContext';
import { functions, isFirebaseConfigured } from '../lib/firebase';
import { loadRazorpayScript, openRazorpayCheckout } from '../lib/razorpay';
import { formatINR } from '../lib/format';
import FirebaseNotice from '../components/FirebaseNotice';

export default function CheckoutPage() {
  const { user, profile } = useAuth();
  const { items, subtotal, govtFeesTotal, discount, total, couponCode, appliedCoupon, clearCart } = useCart();
  const { settings } = useCatalog();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    businessName: '',
    instructions: '',
    acceptedTerms: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    if (profile || user) {
      setForm((prev) => ({
        ...prev,
        name: prev.name || profile?.name || user?.displayName || '',
        email: prev.email || profile?.email || user?.email || '',
        phone: prev.phone || profile?.phone || '',
        businessName: prev.businessName || profile?.businessName || '',
      }));
    }
  }, [profile, user]);

  async function handleCheckoutSubmit(e) {
    e.preventDefault();
    setError('');
    setStatusMsg('');

    if (items.length === 0) {
      setError('Your cart is empty. Add at least one service before checking out.');
      return;
    }

    if (!form.acceptedTerms) {
      setError('Please accept the Terms & Conditions and Refund Policy to continue.');
      return;
    }

    if (!isFirebaseConfigured || !functions) {
      setError(
        'Live payment checkout requires Firebase + Razorpay Cloud Functions configuration. Copy .env.example to .env.local and deploy functions with RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET. Orders are never marked as paid without verified gateway confirmation.'
      );
      return;
    }

    if (!user) {
      navigate('/auth', { state: { from: '/checkout' } });
      return;
    }

    setSubmitting(true);
    try {
      setStatusMsg('Loading secure Razorpay Checkout…');
      await loadRazorpayScript();

      setStatusMsg('Creating verified order on server…');
      const createOrderFn = httpsCallable(functions, 'createRazorpayOrder');
      const { data } = await createOrderFn({
        items: items.map((i) => ({
          id: i.productId,
          qty: i.qty,
          platform: i.platform || '',
          govtFeeOptionId: i.govtFeeOptionId || '',
          businessName: i.businessName || form.businessName || '',
          requirements: i.requirements || '',
        })),
        couponCode: couponCode || '',
        customer: {
          name: form.name,
          phone: form.phone,
          email: form.email,
          businessName: form.businessName,
        },
        instructions: form.instructions,
      });

      setStatusMsg('Opening Razorpay payment window…');
      openRazorpayCheckout({
        keyId: data.keyId || import.meta.env.VITE_RAZORPAY_KEY_ID || settings.razorpayKeyId,
        amountPaise: data.amountPaise,
        currency: data.currency || 'INR',
        razorpayOrderId: data.razorpayOrderId,
        orderCode: data.orderCode,
        customer: form,
        onSuccess: async (rzpResponse) => {
          try {
            setStatusMsg('Verifying Razorpay cryptographic signature…');
            const verifyFn = httpsCallable(functions, 'verifyRazorpayPayment');
            const res = await verifyFn({
              orderCode: data.orderCode,
              razorpayOrderId: rzpResponse.razorpay_order_id,
              razorpayPaymentId: rzpResponse.razorpay_payment_id,
              razorpaySignature: rzpResponse.razorpay_signature,
            });
            if (res.data?.verified) {
              await clearCart();
              navigate(`/order-success/${data.orderCode}`, { replace: true });
            } else {
              setError('Payment could not be verified. Please contact support with your payment reference.');
            }
          } catch (verifyErr) {
            setError(verifyErr.message || 'Server signature verification failed.');
          } finally {
            setSubmitting(false);
            setStatusMsg('');
          }
        },
        onDismiss: (reason) => {
          setSubmitting(false);
          setStatusMsg('');
          setError(
            reason ||
              `Payment window closed before completion. Order #${data.orderCode} remains unpaid ("Pending Payment") and will NOT be marked paid until verified.`
          );
        },
      });
    } catch (err) {
      setSubmitting(false);
      setStatusMsg('');
      setError(
        err.message ||
          'Unable to initialize Razorpay order. Ensure Cloud Functions secrets RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured.'
      );
    }
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-6">
      <div className="border-b border-light-outline-variant pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Step 3 of 3 · Billing &amp; Verified Payment</span>
          <h1 className="font-headline text-headline-lg text-brand-forest mt-1">Secure Checkout</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-label-md text-success bg-success-container px-3 py-1.5 rounded-full">
          <Lock className="w-4 h-4" />
          <span>256-bit Encrypted · Razorpay Verified</span>
        </span>
      </div>

      <FirebaseNotice />

      {!user && isFirebaseConfigured && (
        <div className="rounded bg-brand-cream border border-brand-orange/40 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-body-sm text-brand-forest">
            Please sign in or create an account so your order history, requirements, and invoice stay linked to your dashboard.
          </p>
          <Link
            to="/auth"
            state={{ from: '/checkout' }}
            className="px-4 py-2 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark"
          >
            Sign In / Register
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white border border-light-outline-variant rounded-lg p-12 text-center">
          <p className="font-headline text-headline-sm text-brand-forest">Your cart is empty</p>
          <Link to="/services" className="inline-block mt-4 px-5 py-2.5 rounded-sm bg-brand-orange text-white text-label-lg">
            Explore Services
          </Link>
        </div>
      ) : (
        <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Billing Details + Payment Options */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              <h2 className="font-headline text-headline-sm text-brand-forest">1. Customer &amp; Billing Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Customer Name *</span>
                  <input
                    required
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full Name"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Mobile Number *</span>
                  <input
                    required
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Email Address (for Invoice) *</span>
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@company.in"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-label-md text-brand-forest">Business Name (Optional)</span>
                  <input
                    type="text"
                    value={form.businessName}
                    onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Company / Brand Name"
                    className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Project Requirements &amp; Additional Instructions</span>
                <textarea
                  rows={3}
                  value={form.instructions}
                  onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                  placeholder="Share brand colors, target launch dates, domain ideas, or special notes..."
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </label>
            </section>

            <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-sm text-brand-forest">2. Payment Gateway (Razorpay)</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-brand-orange-soft text-brand-orange-dark text-label-sm">
                  Server-Verified Only
                </span>
              </div>
              <p className="text-body-sm text-light-on-surface-variant">
                Clicking Pay opens the official Razorpay Checkout modal supporting all Indian payment modes. Your card/UPI credentials never touch our servers, and orders are only marked paid after HMAC-SHA256 verification.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-body-sm">
                <div className="p-3 rounded-sm bg-brand-cream border border-light-outline-variant flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-brand-orange shrink-0" />
                  <div>
                    <p className="font-semibold text-brand-forest">UPI / QR</p>
                    <p className="text-xs text-light-on-surface-variant">GPay, PhonePe, Paytm</p>
                  </div>
                </div>
                <div className="p-3 rounded-sm bg-brand-cream border border-light-outline-variant flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-orange shrink-0" />
                  <div>
                    <p className="font-semibold text-brand-forest">Debit / Credit Card</p>
                    <p className="text-xs text-light-on-surface-variant">Visa, Mastercard, RuPay</p>
                  </div>
                </div>
                <div className="p-3 rounded-sm bg-brand-cream border border-light-outline-variant flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-brand-orange shrink-0" />
                  <div>
                    <p className="font-semibold text-brand-forest">Net Banking</p>
                    <p className="text-xs text-light-on-surface-variant">50+ Indian Banks</p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Right: Order Review */}
          <aside className="lg:col-span-5 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4 sticky top-24">
            <h2 className="font-headline text-headline-sm text-brand-forest">
              Order Review ({items.reduce((s, i) => s + i.qty, 0)} Items)
            </h2>

            <div className="flex flex-col divide-y divide-light-outline-variant">
              {items.map((item) => (
                <div key={item.key} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-headline text-label-lg text-brand-forest">{item.name}</p>
                    <p className="text-body-sm text-light-on-surface-variant">
                      Qty: {item.qty} · {item.categoryLabel}
                      {item.platform ? ` · ${item.platform}` : ''}
                    </p>
                    {item.govtFeeAmount > 0 && (
                      <p className="text-[11px] text-brand-orange-dark">
                        Govt Fee: {formatINR(item.govtFeeAmount * item.qty)}
                      </p>
                    )}
                    {item.product.category === 'digital-marketing' && (
                      <p className="text-[11px] text-light-on-surface-variant">
                        Mgmt {formatINR(item.product.managementFee)} + Ad {formatINR(item.product.includedAdBudget)}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-mono-md font-semibold text-brand-forest tabular-nums shrink-0">
                    {formatINR(item.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-1.5 text-body-md">
              <div className="flex justify-between">
                <span className="text-light-on-surface-variant">Subtotal</span>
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
                  <span>Coupon ({appliedCoupon?.code})</span>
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

            <label className="flex items-start gap-2 text-body-sm text-light-on-surface-variant">
              <input
                type="checkbox"
                checked={form.acceptedTerms}
                onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}
                className="mt-0.5 rounded-sm border-light-outline-variant text-brand-orange focus:ring-brand-orange"
              />
              <span>
                I agree to the{' '}
                <Link to="/terms-and-conditions" className="text-brand-orange-dark underline">
                  Terms &amp; Conditions
                </Link>{' '}
                and{' '}
                <Link to="/refund-policy" className="text-brand-orange-dark underline">
                  Refund &amp; Cancellation Policy
                </Link>
                .
              </span>
            </label>

            {statusMsg && (
              <div className="p-3 rounded-sm bg-brand-cream text-brand-forest text-body-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-brand-orange animate-pulse shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-sm bg-light-error-container text-light-error text-body-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark shadow-cta text-label-lg disabled:opacity-60"
            >
              <Lock className="w-4 h-4" />
              <span>{submitting ? 'Processing…' : `Pay ${formatINR(total)} with Razorpay`}</span>
            </button>

            <Link to="/cart" className="text-center text-label-md text-brand-forest hover:underline">
              ← Return to Cart
            </Link>
          </aside>
        </form>
      )}
    </div>
  );
}
