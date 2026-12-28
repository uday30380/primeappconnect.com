import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tag,
  Users,
  MessageSquare,
  Settings,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Printer,
  Database,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { collection, doc, onSnapshot, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../lib/firebase';
import { useCatalog } from '../../context/CatalogContext';
import { ORDER_STATUSES } from '../../data/catalog';
import { formatDate, formatINR, formatPaymentStatus, getStatusTone, slugify } from '../../lib/format';
import InvoiceModal from '../../components/InvoiceModal';
import FirebaseNotice from '../../components/FirebaseNotice';
import { PieChart3D, BarChart3D, Card3D } from '../../components/Charts3D';

const ADMIN_TABS = [
  { id: 'overview', label: 'Overview & Revenue', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders & Invoices', icon: ShoppingBag },
  { id: 'products', label: 'Products & Pricing', icon: Package },
  { id: 'coupons', label: 'Coupons & Offers', icon: Tag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'enquiries', label: 'Enquiries', icon: MessageSquare },
  { id: 'settings', label: 'Banners, Trust & Razorpay', icon: Settings },
];

const EMPTY_PRODUCT = {
  id: '',
  category: 'website-development',
  categoryLabel: 'Website Development',
  subcategory: 'websites',
  name: '',
  price: 4999,
  unit: '',
  pricePrefix: '',
  badge: '',
  shortDesc: '',
  image: '/assets/images/cat-websites.jpg',
  deliveryTime: '',
  revisions: '',
  featuresText: '',
  note: '',
  managementFee: '',
  includedAdBudget: '',
  professionalFee: '',
  govtFeeLabel: '',
  bestSeller: false,
  active: true,
  sortOrder: 99,
};

export default function AdminDashboardPage() {
  const {
    allProducts,
    categories,
    coupons,
    settings,
    usingFirestore,
    saveProduct,
    removeProduct,
    uploadAsset,
    saveCoupon,
    removeCoupon,
    saveSettings,
    seedCatalogToFirestore,
  } = useCatalog();

  const [tab, setTab] = useState('overview');
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [toast, setToast] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // Product editor modal
  const [editingProd, setEditingProd] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: '',
    type: 'percent',
    value: 10,
    minOrder: 0,
    description: '',
    active: true,
  });

  // Settings form
  const [settingsForm, setSettingsForm] = useState(settings);
  const [testimonialDraft, setTestimonialDraft] = useState({ quote: '', author: '', role: '', rating: 5 });

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    const unsubs = [
      onSnapshot(
        collection(db, 'orders'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
          setOrders(list);
        },
        () => {}
      ),
      onSnapshot(
        collection(db, 'users'),
        (snap) => setCustomers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
        () => {}
      ),
      onSnapshot(
        collection(db, 'enquiries'),
        (snap) => {
          const list = snap.docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
          setEnquiries(list);
        },
        () => {}
      ),
    ];
    return () => unsubs.forEach((u) => u && u());
  }, []);

  function notify(type, message) {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  }

  const revenueStats = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paymentStatus === 'paid');
    const totalRevenue = paidOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const byCat = new Map();
    paidOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const key = item.categoryLabel || item.category || 'Other';
        byCat.set(key, (byCat.get(key) || 0) + Number(item.lineTotal || 0));
      });
    });
    const maxCat = Math.max(1, ...Array.from(byCat.values()));
    return {
      totalRevenue,
      paidCount: paidOrders.length,
      pendingCount: orders.filter((o) => o.paymentStatus !== 'paid').length,
      newEnquiries: enquiries.filter((e) => e.status === 'new').length,
      byCat: Array.from(byCat.entries()).sort((a, b) => b[1] - a[1]),
      maxCat,
    };
  }, [orders, enquiries]);

  async function handleOrderStatusChange(orderId, newStatus) {
    try {
      await updateDoc(doc(db, 'orders', orderId), {
        orderStatus: newStatus,
        updatedAt: serverTimestamp(),
      });
      notify('ok', `Order #${orderId} updated to "${newStatus}".`);
    } catch (err) {
      notify('err', err.message || 'Could not update order status.');
    }
  }

  async function handleEnquiryStatus(id, status) {
    try {
      await updateDoc(doc(db, 'enquiries', id), { status, updatedAt: serverTimestamp() });
      notify('ok', 'Enquiry status updated.');
    } catch (err) {
      notify('err', err.message);
    }
  }

  function openNewProduct() {
    setEditingProd({ ...EMPTY_PRODUCT });
  }

  function openEditProduct(p) {
    setEditingProd({
      ...EMPTY_PRODUCT,
      ...p,
      featuresText: Array.isArray(p.features) ? p.features.join('\n') : '',
      managementFee: p.managementFee ?? '',
      includedAdBudget: p.includedAdBudget ?? '',
      professionalFee: p.professionalFee ?? '',
      govtFeeLabel: p.govtFeeLabel ?? '',
    });
  }

  async function handleProductImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const url = await uploadAsset(file, 'products');
      setEditingProd((prev) => ({ ...prev, image: url }));
      notify('ok', 'Image uploaded to Firebase Storage.');
    } catch (err) {
      notify('err', err.message || 'Image upload failed.');
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleCertUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadAsset(file, 'certificates');
      setSettingsForm((prev) => ({ ...prev, udyamCertificateUrl: url }));
      notify('ok', 'Certificate uploaded. Save Settings to publish.');
    } catch (err) {
      notify('err', err.message || 'Upload failed.');
    }
  }

  async function handleSaveProduct(e) {
    e.preventDefault();
    const cat = categories.find((c) => c.id === editingProd.category);
    const id = editingProd.id?.trim() || slugify(editingProd.name);
    if (!id || !editingProd.name.trim()) {
      notify('err', 'Product name is required.');
      return;
    }

    const payload = {
      id,
      category: editingProd.category,
      categoryLabel: editingProd.categoryLabel || cat?.name || editingProd.category,
      subcategory: editingProd.subcategory || cat?.slug || 'general',
      name: editingProd.name.trim(),
      price: Number(editingProd.price || 0),
      unit: editingProd.unit || '',
      pricePrefix: editingProd.pricePrefix || '',
      badge: editingProd.badge || '',
      shortDesc: editingProd.shortDesc || '',
      image: editingProd.image || cat?.image || '/assets/images/cat-websites.jpg',
      deliveryTime: editingProd.deliveryTime || '',
      revisions: editingProd.revisions || '',
      features: editingProd.featuresText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      note: editingProd.note || '',
      bestSeller: Boolean(editingProd.bestSeller),
      active: editingProd.active !== false,
      sortOrder: Number(editingProd.sortOrder || 99),
    };

    if (editingProd.category === 'digital-marketing') {
      payload.managementFee = Number(editingProd.managementFee || 0);
      payload.includedAdBudget = Number(editingProd.includedAdBudget || 0);
    }
    if (editingProd.category === 'business-registrations') {
      payload.professionalFee = Number(editingProd.professionalFee || editingProd.price || 0);
      payload.govtFeeLabel = editingProd.govtFeeLabel || '';
    }

    try {
      await saveProduct(payload);
      setEditingProd(null);
      notify('ok', `Saved "${payload.name}" — changes are live across storefront, cart, and checkout.`);
    } catch (err) {
      notify('err', err.message || 'Could not save product.');
    }
  }

  async function handleDeleteProduct(p) {
    if (!window.confirm(`Delete "${p.name}" from Firestore?`)) return;
    try {
      await removeProduct(p.id);
      notify('ok', `Deleted "${p.name}".`);
    } catch (err) {
      notify('err', err.message);
    }
  }

  async function handleSaveCoupon(e) {
    e.preventDefault();
    try {
      await saveCoupon(couponForm);
      setCouponForm({ code: '', type: 'percent', value: 10, minOrder: 0, description: '', active: true });
      notify('ok', 'Coupon saved.');
    } catch (err) {
      notify('err', err.message);
    }
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    try {
      await saveSettings(settingsForm);
      notify('ok', 'Site settings, banners, trust info & testimonials updated.');
    } catch (err) {
      notify('err', err.message);
    }
  }

  function addTestimonial() {
    if (!testimonialDraft.quote.trim() || !testimonialDraft.author.trim()) return;
    setSettingsForm((prev) => ({
      ...prev,
      testimonials: [
        ...(prev.testimonials || []),
        { ...testimonialDraft, id: `t-${Date.now()}` },
      ],
    }));
    setTestimonialDraft({ quote: '', author: '', role: '', rating: 5 });
  }

  function removeTestimonial(id) {
    setSettingsForm((prev) => ({
      ...prev,
      testimonials: (prev.testimonials || []).filter((t) => t.id !== id),
    }));
  }

  async function handleSeedCatalog() {
    try {
      await seedCatalogToFirestore();
      notify('ok', 'Seeded all 5 categories, 36 products, coupons, and settings to Firestore.');
    } catch (err) {
      notify('err', err.message || 'Seeding failed.');
    }
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-8 flex flex-col gap-6">
      {/* Header */}
      <div className="bg-brand-forest text-brand-cream rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="font-mono text-label-sm text-brand-orange uppercase">Operations &amp; Catalog Console</span>
          <h1 className="font-headline text-headline-md text-white">PRIMEAPPCONNECT Admin Dashboard</h1>
          <p className="text-body-sm text-brand-cream/80">
            Manage all 36 products, live pricing, ad budgets, statutory fees, coupons, orders, enquiries, and site settings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!usingFirestore && (
            <button
              type="button"
              onClick={handleSeedCatalog}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-sm bg-brand-orange text-white text-label-md hover:bg-brand-orange-dark"
            >
              <Database className="w-4 h-4" />
              <span>Seed 36 Services</span>
            </button>
          )}
          <Link
            to="/"
            className="px-3 py-2 rounded-sm bg-brand-forest-dark border border-brand-sage/30 text-brand-cream text-label-md hover:bg-white/10"
          >
            View Live Storefront
          </Link>
        </div>
      </div>

      <FirebaseNotice compact />

      {toast && (
        <div
          className={`rounded-sm p-3 flex items-center gap-2 text-body-sm border ${
            toast.type === 'ok'
              ? 'bg-success-container border-success/30 text-on-success-container'
              : 'bg-light-error-container border-light-error/30 text-light-error'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-3">
        {ADMIN_TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm text-label-md transition-colors ${
                active
                  ? 'bg-brand-forest text-white'
                  : 'bg-white border border-light-outline-variant text-light-on-surface-variant hover:bg-brand-cream'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card3D className="p-5">
              <p className="text-label-sm text-light-on-surface-variant uppercase">Verified Revenue</p>
              <p className="font-mono text-headline-md font-bold text-brand-forest tabular-nums mt-1">
                {formatINR(revenueStats.totalRevenue)}
              </p>
            </Card3D>
            <Card3D className="p-5">
              <p className="text-label-sm text-light-on-surface-variant uppercase">Paid Orders</p>
              <p className="font-mono text-headline-md font-bold text-success tabular-nums mt-1">
                {revenueStats.paidCount}
              </p>
            </Card3D>
            <Card3D className="p-5">
              <p className="text-label-sm text-light-on-surface-variant uppercase">Services</p>
              <p className="font-mono text-headline-md font-bold text-brand-orange-dark tabular-nums mt-1">
                {allProducts.length}
              </p>
            </Card3D>
            <Card3D className="p-5">
              <p className="text-label-sm text-light-on-surface-variant uppercase">New Enquiries</p>
              <p className="font-mono text-headline-md font-bold text-brand-forest tabular-nums mt-1">
                {revenueStats.newEnquiries}
              </p>
            </Card3D>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card3D className="p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-brand-forest">
                  {revenueStats.byCat.length > 0 ? 'Revenue Share' : 'Catalog Mix'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-brand-cream text-label-sm font-mono text-brand-forest">
                  {revenueStats.byCat.length > 0 ? 'Live Orders' : 'Active Services'}
                </span>
              </div>
              <PieChart3D
                data={
                  revenueStats.byCat.length > 0
                    ? revenueStats.byCat.map(([label, value]) => ({ label: label.split(' ')[0], value }))
                    : categories.map((c) => ({
                        label: c.shortName,
                        value: allProducts.filter((p) => p.category === c.id).length,
                      }))
                }
                centerValue={revenueStats.byCat.length > 0 ? formatINR(revenueStats.totalRevenue) : String(allProducts.length)}
                centerLabel={revenueStats.byCat.length > 0 ? 'Revenue' : 'Services'}
                formatValue={(v) => (revenueStats.byCat.length > 0 ? formatINR(v) : `${v} items`)}
              />
            </Card3D>

            <Card3D className="p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-sm text-brand-forest">
                  {revenueStats.byCat.length > 0 ? 'Category Revenue' : 'Avg Service Price'}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-brand-orange-soft text-label-sm font-mono text-brand-orange-dark">
                  INR (₹)
                </span>
              </div>
              <BarChart3D
                data={
                  revenueStats.byCat.length > 0
                    ? revenueStats.byCat.map(([label, value]) => ({ label: label.split(' ')[0].slice(0, 7), value }))
                    : categories.map((c) => {
                        const list = allProducts.filter((p) => p.category === c.id);
                        const avg = list.length
                          ? Math.round(list.reduce((s, p) => s + Number(p.price || 0), 0) / list.length)
                          : 0;
                        return { label: c.shortName.slice(0, 7), value: avg };
                      })
                }
                formatValue={(v) => (v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`)}
              />
            </Card3D>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-brand-forest">All Customer Orders ({orders.length})</h2>
          {orders.length === 0 ? (
            <p className="text-body-sm text-light-on-surface-variant">No orders stored in Firestore yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="py-2.5 pr-4">Order ID</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Services</th>
                    <th className="py-2.5 pr-4">Total</th>
                    <th className="py-2.5 pr-4">Payment</th>
                    <th className="py-2.5 pr-4">Order Status</th>
                    <th className="py-2.5">Invoice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td className="py-3 pr-4 font-mono text-brand-forest font-semibold whitespace-nowrap">
                        #{order.orderCode}
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{order.customer?.name}</p>
                        <p className="text-xs text-light-on-surface-variant">{order.customer?.email}</p>
                      </td>
                      <td className="py-3 pr-4 max-w-[260px]">
                        {(order.items || []).map((i) => `${i.name} (${i.qty})`).join(', ')}
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">{formatINR(order.total)}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-full text-label-sm ${getStatusTone(order.paymentStatus)}`}>
                          {formatPaymentStatus(order.paymentStatus)}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={order.orderStatus}
                          onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          className="px-2 py-1.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-sm"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => setInvoiceOrder(order)}
                          className="inline-flex items-center gap-1 text-brand-orange-dark hover:underline text-label-sm"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Invoice</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-brand-forest">Manage Products &amp; Live Pricing</h2>
              <p className="text-body-sm text-light-on-surface-variant">
                Any price, description, ad budget, or statutory fee edit immediately updates product pages, cart, and checkout.
              </p>
            </div>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                  <th className="py-2.5 pr-4">Product</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Price</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {allProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2.5">
                        <img src={p.image} alt="" className="w-10 h-8 rounded-sm object-cover border border-light-outline-variant bg-brand-cream shrink-0" />
                        <span className="font-medium text-brand-forest">{p.name}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-4 text-light-on-surface-variant">{p.categoryLabel}</td>
                    <td className="py-2.5 pr-4 font-mono tabular-nums font-semibold">
                      {formatINR(p.price)}{p.unit}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-label-sm ${p.active !== false ? 'bg-success-container text-on-success-container' : 'bg-light-surface-container text-light-on-surface-variant'}`}>
                        {p.active !== false ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="py-2.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-light-outline-variant hover:bg-brand-cream text-label-sm mr-2"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-light-error hover:bg-light-error-container text-label-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form onSubmit={handleSaveCoupon} className="lg:col-span-5 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-brand-forest">Create / Update Coupon</h2>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Coupon Code *</span>
              <input required type="text" value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })} placeholder="FESTIVE15" className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant uppercase" />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-brand-forest">Type</span>
                <select value={couponForm.type} onChange={(e) => setCouponForm({ ...couponForm, type: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant">
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm text-brand-forest">Value *</span>
                <input required type="number" min="1" value={couponForm.value} onChange={(e) => setCouponForm({ ...couponForm, value: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Min Order (₹)</span>
              <input type="number" min="0" value={couponForm.minOrder} onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Description</span>
              <input type="text" value={couponForm.description} onChange={(e) => setCouponForm({ ...couponForm, description: e.target.value })} placeholder="15% off launch offer" className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex items-center gap-2 text-body-sm">
              <input type="checkbox" checked={couponForm.active} onChange={(e) => setCouponForm({ ...couponForm, active: e.target.checked })} />
              <span>Active</span>
            </label>
            <button type="submit" className="mt-1 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md">
              Save Coupon
            </button>
          </form>

          <div className="lg:col-span-7 bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-3">
            <h2 className="font-headline text-headline-sm text-brand-forest">Active &amp; Saved Coupons</h2>
            {coupons.map((c) => (
              <div key={c.code} className="p-4 rounded-sm bg-brand-cream-soft border border-light-outline-variant flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono font-bold text-brand-forest">{c.code}</p>
                  <p className="text-body-sm text-light-on-surface-variant">
                    {c.type === 'percent' ? `${c.value}% off` : `${formatINR(c.value)} off`} · Min {formatINR(c.minOrder || 0)} · {c.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await removeCoupon(c.code);
                      notify('ok', `Deleted coupon ${c.code}.`);
                    } catch (err) {
                      notify('err', err.message);
                    }
                  }}
                  className="text-light-error hover:bg-light-error-container p-2 rounded-sm"
                  aria-label={`Delete ${c.code}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOMERS */}
      {tab === 'customers' && (
        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-brand-forest">Registered Customers ({customers.length})</h2>
          {customers.length === 0 ? (
            <p className="text-body-sm text-light-on-surface-variant">No customer accounts found in Firestore yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-body-sm">
                <thead>
                  <tr className="border-b border-light-outline-variant text-light-on-surface-variant">
                    <th className="py-2 pr-4">Name</th>
                    <th className="py-2 pr-4">Email</th>
                    <th className="py-2 pr-4">Phone</th>
                    <th className="py-2 pr-4">Business</th>
                    <th className="py-2">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant">
                  {customers.map((c) => (
                    <tr key={c.id}>
                      <td className="py-2.5 pr-4 font-medium">{c.name || '—'}</td>
                      <td className="py-2.5 pr-4 font-mono text-xs">{c.email}</td>
                      <td className="py-2.5 pr-4">{c.phone || '—'}</td>
                      <td className="py-2.5 pr-4">{c.businessName || '—'}</td>
                      <td className="py-2.5 uppercase text-xs font-semibold text-brand-orange-dark">{c.role || 'customer'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ENQUIRIES */}
      {tab === 'enquiries' && (
        <div className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-4">
          <h2 className="font-headline text-headline-sm text-brand-forest">Customer Enquiries ({enquiries.length})</h2>
          {enquiries.length === 0 ? (
            <p className="text-body-sm text-light-on-surface-variant">No enquiries submitted yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {enquiries.map((enq) => (
                <div key={enq.id} className="p-4 rounded border border-light-outline-variant bg-brand-cream-soft flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <p className="font-headline text-title-md text-brand-forest">{enq.name} · <span className="text-brand-orange-dark text-body-sm">{enq.service}</span></p>
                    <p className="text-body-sm text-light-on-surface-variant">{enq.email} · {enq.phone} · {formatDate(enq.createdAt)}</p>
                    <p className="text-body-md text-light-on-surface mt-2">{enq.message}</p>
                  </div>
                  <select
                    value={enq.status || 'new'}
                    onChange={(e) => handleEnquiryStatus(enq.id, e.target.value)}
                    className="px-2.5 py-1.5 rounded-sm bg-white border border-light-outline-variant text-body-sm shrink-0"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS / BANNERS / TESTIMONIALS / RAZORPAY */}
      {tab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-6">
          <h2 className="font-headline text-headline-sm text-brand-forest">Homepage Banners, Offers, Udyam Trust &amp; Razorpay Config</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-label-sm text-brand-forest">Hero Main Headline</span>
              <input type="text" value={settingsForm.heroHeadline || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroHeadline: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-label-sm text-brand-forest">Hero Subtitle</span>
              <textarea rows={2} value={settingsForm.heroSubtitle || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroSubtitle: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Top Utility Banner Text</span>
              <input type="text" value={settingsForm.heroBannerText || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroBannerText: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Promotional Offer Ribbon</span>
              <input type="text" value={settingsForm.heroPromoOffer || ''} onChange={(e) => setSettingsForm({ ...settingsForm, heroPromoOffer: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Udyam Registration Number</span>
              <input type="text" value={settingsForm.udyamNumber || ''} onChange={(e) => setSettingsForm({ ...settingsForm, udyamNumber: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant font-mono" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Udyam Certificate URL / Upload</span>
              <div className="flex gap-2">
                <input type="text" value={settingsForm.udyamCertificateUrl || ''} onChange={(e) => setSettingsForm({ ...settingsForm, udyamCertificateUrl: e.target.value })} className="flex-1 px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
                <label className="px-3 py-2 rounded-sm border border-light-outline-variant bg-white cursor-pointer inline-flex items-center gap-1 text-label-sm">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="application/pdf,image/*" onChange={handleCertUpload} className="hidden" />
                </label>
              </div>
            </label>
            <label className="flex items-center gap-2 sm:col-span-2 text-body-sm">
              <input type="checkbox" checked={Boolean(settingsForm.udyamVerified)} onChange={(e) => setSettingsForm({ ...settingsForm, udyamVerified: e.target.checked })} />
              <span>Display verified Udyam number &amp; certificate publicly</span>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Razorpay Public Key ID (never enter secret here!)</span>
              <input type="text" value={settingsForm.razorpayKeyId || ''} onChange={(e) => setSettingsForm({ ...settingsForm, razorpayKeyId: e.target.value })} placeholder="rzp_test_..." className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant font-mono" />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-sm text-brand-forest">Support Email</span>
              <input type="email" value={settingsForm.supportEmail || ''} onChange={(e) => setSettingsForm({ ...settingsForm, supportEmail: e.target.value })} className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant" />
            </label>
          </div>

          <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-3">
            <h3 className="font-headline text-title-md text-brand-forest">Manage Testimonials</h3>
            {(settingsForm.testimonials || []).map((t) => (
              <div key={t.id} className="p-3 rounded-sm bg-brand-cream-soft border border-light-outline-variant flex justify-between gap-3">
                <div className="text-body-sm">
                  <p>“{t.quote}”</p>
                  <p className="font-semibold text-brand-forest mt-1">— {t.author}, {t.role}</p>
                </div>
                <button type="button" onClick={() => removeTestimonial(t.id)} className="text-light-error p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input type="text" placeholder="Customer quote" value={testimonialDraft.quote} onChange={(e) => setTestimonialDraft({ ...testimonialDraft, quote: e.target.value })} className="sm:col-span-2 px-3 py-2 rounded-sm border border-light-outline-variant text-body-sm" />
              <input type="text" placeholder="Author name" value={testimonialDraft.author} onChange={(e) => setTestimonialDraft({ ...testimonialDraft, author: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant text-body-sm" />
              <div className="flex gap-2">
                <input type="text" placeholder="Role/Company" value={testimonialDraft.role} onChange={(e) => setTestimonialDraft({ ...testimonialDraft, role: e.target.value })} className="flex-1 min-w-0 px-3 py-2 rounded-sm border border-light-outline-variant text-body-sm" />
                <button type="button" onClick={addTestimonial} className="px-3 py-2 rounded-sm bg-brand-forest text-white text-label-sm">Add</button>
              </div>
            </div>
          </div>

          <button type="submit" className="w-fit px-6 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg">
            Save All Settings
          </button>
        </form>
      )}

      {/* Product Editor Modal */}
      {editingProd && (
        <div className="fixed inset-0 z-50 bg-brand-forest-dark/65 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleSaveProduct}
            className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 flex flex-col gap-4 border border-light-outline-variant shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-3">
              <h2 className="font-headline text-headline-sm text-brand-forest">
                {editingProd.id ? `Edit: ${editingProd.name}` : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setEditingProd(null)} className="w-8 h-8 rounded-sm border border-light-outline-variant flex items-center justify-center">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-body-sm">
              <label className="flex flex-col gap-1">
                <span className="text-label-sm">Product Name *</span>
                <input required type="text" value={editingProd.name} onChange={(e) => setEditingProd({ ...editingProd, name: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm">Category</span>
                <select value={editingProd.category} onChange={(e) => {
                  const cat = categories.find((c) => c.id === e.target.value);
                  setEditingProd({ ...editingProd, category: e.target.value, categoryLabel: cat?.name || e.target.value });
                }} className="px-3 py-2 rounded-sm border border-light-outline-variant">
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm">Price (INR) *</span>
                <input required type="number" min="0" value={editingProd.price} onChange={(e) => setEditingProd({ ...editingProd, price: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-sm">Unit (e.g. /month)</span>
                <input type="text" value={editingProd.unit} onChange={(e) => setEditingProd({ ...editingProd, unit: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm">Short Description</span>
                <textarea rows={2} value={editingProd.shortDesc} onChange={(e) => setEditingProd({ ...editingProd, shortDesc: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm">Image URL or Upload to Firebase Storage</span>
                <div className="flex gap-2">
                  <input type="text" value={editingProd.image} onChange={(e) => setEditingProd({ ...editingProd, image: e.target.value })} className="flex-1 px-3 py-2 rounded-sm border border-light-outline-variant" />
                  <label className="px-3 py-2 rounded-sm border border-light-outline-variant bg-brand-cream cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-4 h-4" />
                    <span>{uploadingImg ? 'Uploading…' : 'Upload'}</span>
                    <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                  </label>
                </div>
              </label>

              {editingProd.category === 'digital-marketing' && (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm">Management Fee (₹/mo)</span>
                    <input type="number" value={editingProd.managementFee} onChange={(e) => setEditingProd({ ...editingProd, managementFee: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm">Included Ad Budget (₹/mo)</span>
                    <input type="number" value={editingProd.includedAdBudget} onChange={(e) => setEditingProd({ ...editingProd, includedAdBudget: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono" />
                  </label>
                </>
              )}

              {editingProd.category === 'business-registrations' && (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm">Professional / CA Fee (₹)</span>
                    <input type="number" value={editingProd.professionalFee} onChange={(e) => setEditingProd({ ...editingProd, professionalFee: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant font-mono" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-label-sm">Statutory Govt Fee Label</span>
                    <input type="text" value={editingProd.govtFeeLabel} onChange={(e) => setEditingProd({ ...editingProd, govtFeeLabel: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
                  </label>
                </>
              )}

              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm">Included Features (one per line)</span>
                <textarea rows={4} value={editingProd.featuresText} onChange={(e) => setEditingProd({ ...editingProd, featuresText: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
              </label>
              <label className="sm:col-span-2 flex flex-col gap-1">
                <span className="text-label-sm">Disclaimer / Additional Charges Note</span>
                <input type="text" value={editingProd.note} onChange={(e) => setEditingProd({ ...editingProd, note: e.target.value })} className="px-3 py-2 rounded-sm border border-light-outline-variant" />
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={Boolean(editingProd.bestSeller)} onChange={(e) => setEditingProd({ ...editingProd, bestSeller: e.target.checked })} />
                <span>Show in Best Sellers</span>
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={editingProd.active !== false} onChange={(e) => setEditingProd({ ...editingProd, active: e.target.checked })} />
                <span>Active / Visible in Storefront</span>
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-light-outline-variant">
              <button type="button" onClick={() => setEditingProd(null)} className="px-4 py-2 rounded-sm border border-light-outline-variant">
                Cancel
              </button>
              <button type="submit" className="px-5 py-2 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md">
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {invoiceOrder && (
        <InvoiceModal order={invoiceOrder} settings={settings} onClose={() => setInvoiceOrder(null)} />
      )}
    </div>
  );
}
