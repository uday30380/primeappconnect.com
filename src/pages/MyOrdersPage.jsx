import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, MessageSquarePlus, Package, Headphones } from 'lucide-react';
import { collection, doc, onSnapshot, query, where, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { formatDate, formatINR, formatPaymentStatus, getStatusTone } from '../lib/format';
import StatusStepper from '../components/StatusStepper';
import InvoiceModal from '../components/InvoiceModal';

export default function MyOrdersPage() {
  const { user } = useAuth();
  const { settings } = useCatalog();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [noteDrafts, setNoteDrafts] = useState({});
  const [savingId, setSavingId] = useState('');
  const [savedId, setSavedId] = useState('');

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'orders'), where('userId', '==', user.uid));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => {
            const ta = a.createdAt?.toMillis?.() || 0;
            const tb = b.createdAt?.toMillis?.() || 0;
            return tb - ta;
          });
        setOrders(list);
        setLoading(false);
      },
      () => setLoading(false)
    );
    return () => unsub();
  }, [user]);

  async function saveAdditionalRequirements(orderId) {
    const text = noteDrafts[orderId];
    if (!text?.trim()) return;
    setSavingId(orderId);
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        additionalRequirements: text.trim(),
        updatedAt: serverTimestamp(),
      });
      setSavedId(orderId);
      setTimeout(() => setSavedId(''), 2500);
    } finally {
      setSavingId('');
    }
  }

  const filtered = orders.filter((o) => {
    if (filter === 'all') return true;
    return o.orderStatus === filter;
  });

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-light-outline-variant pb-5">
        <div>
          <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Order Tracking &amp; Payment History</span>
          <h1 className="font-headline text-headline-lg text-brand-forest mt-1">My Orders</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {['all', 'Work in Progress', 'Under Review', 'Delivered'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-full text-label-sm transition-colors ${
                filter === tab
                  ? 'bg-brand-forest text-white'
                  : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:bg-brand-cream'
              }`}
            >
              {tab === 'all' ? `All (${orders.length})` : tab}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-8 h-8 rounded-full border-4 border-brand-cream border-t-brand-orange animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border border-light-outline-variant rounded-lg p-12 text-center flex flex-col items-center gap-3">
          <Package className="w-12 h-12 text-brand-sage" />
          <h2 className="font-headline text-headline-sm text-brand-forest">No orders found</h2>
          <p className="text-body-sm text-light-on-surface-variant">
            Once you complete a verified order checkout, it will appear here with live milestone tracking and downloadable invoices.
          </p>
          <Link to="/services" className="mt-2 px-5 py-2.5 rounded-sm bg-brand-orange text-white text-label-md">
            Explore Services
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {filtered.map((order) => (
            <article key={order.id} className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-mono-md font-bold text-brand-forest">#{order.orderCode}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${getStatusTone(order.orderStatus)}`}>
                      {order.orderStatus}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-label-sm ${getStatusTone(order.paymentStatus)}`}>
                      {formatPaymentStatus(order.paymentStatus)}
                    </span>
                  </div>
                  <h2 className="font-headline text-title-md text-brand-forest mt-2">
                    {(order.items || []).map((i) => `${i.name}${i.qty > 1 ? ` (${i.qty}x)` : ''}`).join(' + ')}
                  </h2>
                  <p className="text-body-sm text-light-on-surface-variant mt-0.5">
                    Placed {formatDate(order.createdAt)} · Razorpay ID:{' '}
                    <span className="font-mono">{order.paymentId || 'Pending'}</span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-headline-sm font-bold text-brand-forest tabular-nums">
                    {formatINR(order.total)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setInvoiceOrder(order)}
                    className="mt-1 inline-flex items-center gap-1 text-label-sm text-brand-orange-dark hover:underline"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Download Invoice</span>
                  </button>
                </div>
              </div>

              <StatusStepper currentStatus={order.orderStatus} />

              {/* Additional project requirements box */}
              <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-2">
                <label className="text-label-sm text-brand-forest flex items-center gap-1.5">
                  <MessageSquarePlus className="w-4 h-4 text-brand-orange" />
                  <span>Submit Additional Project Requirements</span>
                </label>
                {order.additionalRequirements && (
                  <p className="text-body-sm bg-brand-cream px-3 py-2 rounded-sm text-brand-forest">
                    Saved note: {order.additionalRequirements}
                  </p>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteDrafts[order.id] ?? ''}
                    onChange={(e) => setNoteDrafts({ ...noteDrafts, [order.id]: e.target.value })}
                    placeholder="Add Google Drive links, revision feedback, or extra docs note…"
                    className="flex-1 px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm focus:outline-none focus:border-brand-orange"
                  />
                  <button
                    type="button"
                    disabled={savingId === order.id}
                    onClick={() => saveAdditionalRequirements(order.id)}
                    className="px-4 py-2 rounded-sm bg-brand-forest text-white hover:bg-brand-forest-dark text-label-md shrink-0 disabled:opacity-60"
                  >
                    {savingId === order.id ? 'Saving…' : 'Send Update'}
                  </button>
                  <Link
                    to="/contact"
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-sm border border-light-outline-variant text-brand-forest hover:bg-brand-cream text-label-md shrink-0"
                  >
                    <Headphones className="w-3.5 h-3.5" />
                    <span>Support</span>
                  </Link>
                </div>
                {savedId === order.id && (
                  <p className="text-xs text-success">Additional requirements saved to your order.</p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} settings={settings} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
