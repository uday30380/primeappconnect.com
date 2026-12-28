import { useState } from 'react';
import { MessageCircle, Mail, Clock, Send, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import { Card3D } from '../components/Charts3D';

export default function ContactPage() {
  const { user } = useAuth();
  const { settings } = useCatalog();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    service: 'Website Development',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [refId, setRefId] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setRefId('');

    if (!isFirebaseConfigured || !db) {
      setError('Firebase is not connected.');
      return;
    }

    setSubmitting(true);
    try {
      const docRef = await addDoc(collection(db, 'enquiries'), {
        ...form,
        userId: user?.uid || null,
        source: 'contact_page',
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setRefId(docRef.id.slice(0, 8).toUpperCase());
      setForm({ name: '', phone: '', email: '', service: 'Website Development', message: '' });
    } catch (err) {
      setError(err.message || 'Could not submit.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[1180px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      <div className="border-b border-light-outline-variant pb-4">
        <h1 className="font-headline text-headline-lg text-brand-forest">Contact Us</h1>
      </div>

      {/* 3 Minimal 3D Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card3D className="p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-lg bg-success-container text-on-success-container flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-label-sm text-light-on-surface-variant">WhatsApp</p>
            <p className="font-mono text-mono-md text-brand-forest">{settings.supportPhone}</p>
            <a href={`https://wa.me/${settings.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-label-sm text-brand-orange-dark hover:underline">
              Chat <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </Card3D>

        <Card3D className="p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-lg bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <p className="text-label-sm text-light-on-surface-variant">Email</p>
            <a href={`mailto:${settings.supportEmail}`} className="font-mono text-mono-sm text-brand-forest hover:text-brand-orange-dark truncate block">
              {settings.supportEmail}
            </a>
          </div>
        </Card3D>

        <Card3D className="p-5 flex items-center gap-4">
          <span className="w-11 h-11 rounded-lg bg-brand-cream text-brand-forest flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5 text-brand-orange" />
          </span>
          <div>
            <p className="text-label-sm text-light-on-surface-variant">Hours</p>
            <p className="text-body-sm font-medium text-brand-forest">Mon–Sat · 10 AM – 7 PM IST</p>
          </div>
        </Card3D>
      </div>

      {/* Compact Enquiry Form */}
      <Card3D className="p-6 lg:p-8">
        <h2 className="font-headline text-headline-sm text-brand-forest mb-4">Send Enquiry</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Name *"
            className="px-3.5 py-2.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          />
          <input
            required
            type="tel"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="Phone *"
            className="px-3.5 py-2.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          />
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="Email *"
            className="px-3.5 py-2.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          />
          <select
            value={form.service}
            onChange={(e) => setForm({ ...form, service: e.target.value })}
            className="px-3.5 py-2.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          >
            <option>Website Development</option>
            <option>Mobile Application Development</option>
            <option>Digital Marketing</option>
            <option>Video Editing &amp; Logo Design</option>
            <option>Business Registrations</option>
            <option>Order Support</option>
          </select>
          <textarea
            required
            rows={3}
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Message *"
            className="sm:col-span-2 px-3.5 py-2.5 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
          />

          {error && (
            <div className="sm:col-span-2 p-3 rounded-sm bg-light-error-container text-light-error text-body-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
          {refId && (
            <div className="sm:col-span-2 p-3 rounded-sm bg-success-container text-on-success-container text-body-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Received · Ref #{refId}</span>
            </div>
          )}

          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'Sending…' : 'Send'}</span>
            </button>
          </div>
        </form>
      </Card3D>
    </div>
  );
}
