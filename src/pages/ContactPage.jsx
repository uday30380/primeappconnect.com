import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle, Mail, Clock, Send, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { useCatalog } from '../context/CatalogContext';
import FirebaseNotice from '../components/FirebaseNotice';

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
      setError('Firebase is not connected yet. Configure .env.local to log enquiries, or contact us directly via WhatsApp or Email.');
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
      setError(err.message || 'Could not submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-[1280px] w-full mx-auto px-4 lg:px-6 py-10 flex flex-col gap-8">
      <div className="border-b border-light-outline-variant pb-5">
        <span className="text-label-sm uppercase text-brand-orange-dark tracking-wider">Customer Support &amp; Consultation</span>
        <h1 className="font-headline text-headline-lg text-brand-forest mt-1">Contact PRIMEAPPCONNECT</h1>
        <p className="text-body-md text-light-on-surface-variant mt-1">
          Questions about deliverables, custom app integrations, advertising budgets, or registration eligibility? Reach us directly.
        </p>
      </div>

      <FirebaseNotice compact />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Channels */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex items-start gap-4">
            <span className="w-11 h-11 rounded-sm bg-success-container text-on-success-container flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-headline text-title-md text-brand-forest">WhatsApp Business Desk</h2>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">Quick pre-sales answers &amp; requirement sharing.</p>
              <p className="font-mono text-mono-md text-brand-forest mt-1">{settings.supportPhone}</p>
              <a
                href={`https://wa.me/${settings.whatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1.5 text-label-md text-brand-orange-dark hover:underline"
              >
                <span>Start WhatsApp Chat</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex items-start gap-4">
            <span className="w-11 h-11 rounded-sm bg-brand-orange-soft text-brand-orange-dark flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </span>
            <div>
              <h2 className="font-headline text-title-md text-brand-forest">Email Support</h2>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">Project briefs, invoices, and CA documentation.</p>
              <a href={`mailto:${settings.supportEmail}`} className="font-mono text-mono-md text-brand-forest hover:text-brand-orange-dark mt-1 block">
                {settings.supportEmail}
              </a>
            </div>
          </div>

          <div className="bg-white border border-light-outline-variant rounded-lg p-5 flex items-start gap-4">
            <span className="w-11 h-11 rounded-sm bg-brand-cream text-brand-forest flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 text-brand-orange" />
            </span>
            <div>
              <h2 className="font-headline text-title-md text-brand-forest">Business Hours</h2>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">{settings.workingHours}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-0.5">Average response time: under 2 business hours.</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-md text-brand-forest">Send an Enquiry</h2>
            <p className="text-body-sm text-light-on-surface-variant mt-1">
              Share what you need and our team will respond with the right package details.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Customer Name *</span>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Priya Sharma"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Phone Number *</span>
                <input
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Email Address *</span>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="priya@company.in"
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-label-md text-brand-forest">Service Interested In</span>
                <select
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
                >
                  <option>Website Development</option>
                  <option>Mobile Application Development</option>
                  <option>Digital Marketing</option>
                  <option>Video Editing &amp; Logo Design</option>
                  <option>Business Registrations</option>
                  <option>Existing Order Support</option>
                </select>
              </label>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-label-md text-brand-forest">Message *</span>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Describe your business, timeline, or specific service package..."
                className="px-3 py-2 rounded-sm bg-brand-cream-soft border border-light-outline-variant text-body-md focus:outline-none focus:border-brand-orange"
              />
            </label>

            {error && (
              <div className="p-3 rounded-sm bg-light-error-container text-light-error text-body-sm flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {refId && (
              <div className="p-3 rounded-sm bg-success-container text-on-success-container text-body-sm flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>Thank you! Your enquiry has been saved (Reference #{refId}). Our team will reach out shortly.</span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm bg-brand-orange text-white hover:bg-brand-orange-dark text-label-lg disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting…' : 'Submit Enquiry'}</span>
              </button>
              <Link
                to="/services"
                className="px-4 py-2.5 rounded-sm border border-light-outline-variant bg-white text-brand-forest hover:bg-brand-cream text-label-md"
              >
                Browse Services Instead
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
