import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Package, ShoppingCart, Headphones, LogOut, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { formatINR } from '../lib/format';

export default function MyAccountPage() {
  const { user, profile, isAdmin, updateUserProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    businessName: '',
    phone: '',
    gstin: '',
  });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');
  const [stats, setStats] = useState({ active: 0, completed: 0, spent: 0 });

  useEffect(() => {
    setForm({
      name: profile?.name || user?.displayName || '',
      businessName: profile?.businessName || '',
      phone: profile?.phone || '',
      gstin: profile?.gstin || '',
    });
  }, [profile, user]);

  useEffect(() => {
    if (!isFirebaseConfigured || !db || !user) return;
    getDocs(query(collection(db, 'orders'), where('userId', '==', user.uid)))
      .then((snap) => {
        let active = 0;
        let completed = 0;
        let spent = 0;
        snap.forEach((doc) => {
          const o = doc.data();
          if (o.orderStatus === 'Completed' || o.orderStatus === 'Delivered') completed++;
          else active++;
          if (o.paymentStatus === 'paid') spent += Number(o.total || 0);
        });
        setStats({ active, completed, spent });
      })
      .catch(() => {});
  }, [user]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    setErrMsg('');
    try {
      await updateUserProfile(form);
      setSavedMsg('Profile updated successfully.');
    } catch (err) {
      setErrMsg(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    await logout();
    navigate('/');
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-white border border-light-outline-variant rounded-lg p-5 flex flex-col gap-4">
        <div className="pb-4 border-b border-light-outline-variant">
          <div className="w-11 h-11 rounded-full bg-brand-forest text-brand-cream flex items-center justify-center font-headline font-bold mb-2">
            {(form.name || user?.email || 'U').slice(0, 1).toUpperCase()}
          </div>
          <p className="font-headline text-title-md text-brand-forest truncate">{form.name || 'Customer'}</p>
          <p className="text-body-sm text-light-on-surface-variant truncate">{user?.email}</p>
        </div>

        <nav className="flex flex-col gap-1 text-label-md">
          <Link to="/account" className="inline-flex items-center gap-2 px-3 py-2 rounded-sm bg-brand-orange-soft text-brand-orange-dark">
            <User className="w-4 h-4" />
            <span>Account Overview</span>
          </Link>
          <Link to="/orders" className="inline-flex items-center gap-2 px-3 py-2 rounded-sm text-light-on-surface-variant hover:bg-brand-cream">
            <Package className="w-4 h-4" />
            <span>My Orders &amp; Invoices</span>
          </Link>
          <Link to="/cart" className="inline-flex items-center gap-2 px-3 py-2 rounded-sm text-light-on-surface-variant hover:bg-brand-cream">
            <ShoppingCart className="w-4 h-4" />
            <span>Saved Cart</span>
          </Link>
          <Link to="/contact" className="inline-flex items-center gap-2 px-3 py-2 rounded-sm text-light-on-surface-variant hover:bg-brand-cream">
            <Headphones className="w-4 h-4" />
            <span>Contact Support</span>
          </Link>
          {isAdmin && (
            <Link to="/admin" className="inline-flex items-center gap-2 px-3 py-2 rounded-sm text-brand-forest bg-brand-cream font-semibold">
              <ShieldCheck className="w-4 h-4 text-brand-orange" />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-2 inline-flex items-center gap-2 px-3 py-2 rounded-sm text-light-error hover:bg-light-error-container text-left"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 flex flex-col gap-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white border border-light-outline-variant rounded-lg p-5">
            <p className="text-label-sm text-light-on-surface-variant uppercase">Active Orders</p>
            <p className="font-mono text-headline-lg text-brand-forest tabular-nums mt-1">{stats.active}</p>
          </div>
          <div className="bg-white border border-light-outline-variant rounded-lg p-5">
            <p className="text-label-sm text-light-on-surface-variant uppercase">Completed Services</p>
            <p className="font-mono text-headline-lg text-success tabular-nums mt-1">{stats.completed}</p>
          </div>
          <div className="bg-white border border-light-outline-variant rounded-lg p-5">
            <p className="text-label-sm text-light-on-surface-variant uppercase">Total Verified Spend</p>
            <p className="font-mono text-headline-lg text-brand-orange-dark tabular-nums mt-1">{formatINR(stats.spent)}</p>
          </div>
        </div>

        <section className="bg-white border border-light-outline-variant rounded-lg p-6 flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-4">
            <h1 className="font-headline text-headline-sm text-brand-forest">Profile &amp; Billing Details</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container text-label-sm">
              {isAdmin ? 'Admin Account' : 'Customer Account'}
            </span>
          </div>

          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">Full Name</span>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">Business Name</span>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">Mobile / WhatsApp</span>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">GSTIN (Optional)</span>
              <input
                type="text"
                value={form.gstin}
                onChange={(e) => setForm({ ...form, gstin: e.target.value })}
                placeholder="22AAAAA0000A1Z5"
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md uppercase focus:outline-none focus:border-brand-orange"
              />
            </label>

            {savedMsg && (
              <p className="sm:col-span-2 text-body-sm text-success inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                {savedMsg}
              </p>
            )}
            {errMsg && <p className="sm:col-span-2 text-body-sm text-light-error">{errMsg}</p>}

            <div className="sm:col-span-2 flex flex-wrap gap-3 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-md disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save Profile Changes'}
              </button>
              <Link
                to="/orders"
                className="px-4 py-2.5 rounded-sm border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md"
              >
                View My Orders
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
