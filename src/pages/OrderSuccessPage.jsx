import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Clock, AlertTriangle, Printer } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useCatalog } from '../context/CatalogContext';
import { formatDate, formatINR, formatPaymentStatus } from '../lib/format';
import StatusStepper from '../components/StatusStepper';
import InvoiceModal from '../components/InvoiceModal';

export default function OrderSuccessPage() {
  const { orderId } = useParams();
  const { settings } = useCatalog();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showInvoice, setShowInvoice] = useState(false);

  useEffect(() => {
    async function loadOrder() {
      if (!isFirebaseConfigured || !db || !orderId) {
        setError('Unable to load order without a live Firebase connection and valid order ID.');
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(doc(db, 'orders', orderId));
        if (!snap.exists()) {
          setError(`Order #${orderId} was not found.`);
        } else {
          setOrder({ id: snap.id, ...snap.data() });
        }
      } catch (err) {
        setError(err.message || 'Sign in with the account that placed this order to view its details.');
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="w-9 h-9 rounded-full border-4 border-brand-cream border-t-brand-orange animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center flex flex-col items-center gap-4">
        <AlertTriangle className="w-12 h-12 text-warning" />
        <h1 className="font-headline text-headline-md text-brand-forest">Order Verification Unavailable</h1>
        <p className="text-body-md text-light-on-surface-variant">{error || 'Order not found.'}</p>
        <p className="text-body-sm text-light-on-surface-variant">
          We never show fake order confirmations. Please check your verified orders in My Orders.
        </p>
        <div className="flex gap-3">
          <Link to="/orders" className="px-5 py-2.5 rounded-sm bg-brand-forest text-white text-label-md">
            Go to My Orders
          </Link>
          <Link to="/services" className="px-5 py-2.5 rounded-sm border border-light-outline-variant bg-white text-brand-forest text-label-md">
            Browse Services
          </Link>
        </div>
      </div>
    );
  }

  const isPaid = order.paymentStatus === 'paid';

  return (
    <div className="max-w-[960px] w-full mx-auto px-4 py-10 flex flex-col gap-6">
      <section className="bg-white border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <span
            className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${
              isPaid ? 'bg-success-container text-on-success-container' : 'bg-warning-container text-on-warning-container'
            }`}
          >
            {isPaid ? <CheckCircle2 className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </span>
          <div>
            <span className={`font-mono text-mono-sm font-semibold ${isPaid ? 'text-success' : 'text-warning'}`}>
              {formatPaymentStatus(order.paymentStatus)}
            </span>
            <h1 className="font-headline text-headline-lg text-brand-forest mt-0.5">
              {isPaid ? `Order Confirmed (#${order.orderCode})` : `Order Pending Payment (#${order.orderCode})`}
            </h1>
            <p className="text-body-md text-light-on-surface-variant mt-1">
              {isPaid
                ? `Thank you, ${order.customer?.name}. Your payment has been verified and a confirmation email is dispatched to ${order.customer?.email}.`
                : 'This order has been created but payment has not yet been verified by Razorpay. It will not move into Work in Progress until payment settles.'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-y border-light-outline-variant py-4 text-body-sm">
          <div>
            <p className="text-label-sm text-light-on-surface-variant">Order ID</p>
            <p className="font-mono font-semibold text-brand-forest">#{order.orderCode}</p>
          </div>
          <div>
            <p className="text-label-sm text-light-on-surface-variant">Date</p>
            <p className="font-mono text-brand-forest">{formatDate(order.createdAt)}</p>
          </div>
          <div>
            <p className="text-label-sm text-light-on-surface-variant">Razorpay Payment ID</p>
            <p className="font-mono text-brand-forest break-all">{order.paymentId || 'Not verified yet'}</p>
          </div>
          <div>
            <p className="text-label-sm text-light-on-surface-variant">Amount</p>
            <p className={`font-mono font-bold ${isPaid ? 'text-success' : 'text-warning'}`}>
              {formatINR(order.total)}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="font-headline text-title-md text-brand-forest">Order Tracking Progress</h2>
          <StatusStepper currentStatus={order.orderStatus} />
        </div>

        <div className="border border-light-outline-variant rounded divide-y divide-light-outline-variant">
          {(order.items || []).map((item, idx) => (
            <div key={idx} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="font-headline text-label-lg text-brand-forest">
                  {item.name} (Qty: {item.qty})
                </p>
                <p className="text-body-sm text-light-on-surface-variant">
                  {item.categoryLabel}
                  {item.platform ? ` · ${item.platform}` : ''}
                </p>
              </div>
              <span className="font-mono text-mono-md font-semibold text-brand-forest tabular-nums">
                {formatINR(item.lineTotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowInvoice(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md"
          >
            <Printer className="w-4 h-4" />
            <span>View / Download Invoice</span>
          </button>
          <Link
            to="/orders"
            className="px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md"
          >
            Go to My Orders
          </Link>
          <Link
            to="/services"
            className="px-4 py-2.5 rounded-sm border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md"
          >
            Continue Shopping
          </Link>
        </div>
      </section>

      {showInvoice && (
        <InvoiceModal order={order} settings={settings} onClose={() => setShowInvoice(false)} />
      )}
    </div>
  );
}
