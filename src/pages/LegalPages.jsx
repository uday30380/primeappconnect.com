import { Link } from 'react-router-dom';
import { useCatalog } from '../context/CatalogContext';

function PolicyShell({ title, updated, sections }) {
  return (
    <div className="max-w-[900px] w-full mx-auto px-4 py-12 flex flex-col gap-6">
      <div className="border-b border-light-outline-variant pb-5">
        <span className="font-mono text-mono-sm text-brand-orange-dark">Effective Date: {updated}</span>
        <h1 className="font-headline text-headline-lg text-brand-forest mt-1">{title}</h1>
      </div>

      <div className="bg-white border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col gap-6">
        {sections.map((sec, i) => (
          <section key={i} className="flex flex-col gap-2">
            <h2 className="font-headline text-headline-sm text-brand-forest">{sec.heading}</h2>
            <p className="text-body-md text-light-on-surface-variant leading-relaxed">{sec.body}</p>
          </section>
        ))}
      </div>

      <div className="flex flex-wrap gap-3 text-label-md">
        <Link to="/privacy-policy" className="text-brand-forest hover:text-brand-orange-dark underline">Privacy Policy</Link>
        <Link to="/terms-and-conditions" className="text-brand-forest hover:text-brand-orange-dark underline">Terms &amp; Conditions</Link>
        <Link to="/refund-policy" className="text-brand-forest hover:text-brand-orange-dark underline">Refund &amp; Cancellation Policy</Link>
      </div>
    </div>
  );
}

export function PrivacyPolicyPage() {
  const { settings } = useCatalog();
  return (
    <PolicyShell
      title="Privacy Policy"
      updated="1 January 2026"
      sections={[
        {
          heading: '1. Data Collected',
          body: 'Name, email, phone, business info, project briefs, and filing documents.',
        },
        {
          heading: '2. Payments',
          body: 'Processed securely by Razorpay. We never store card, CVV, or UPI PIN data.',
        },
        {
          heading: '3. Registration Docs',
          body: 'Used strictly for official portal filings and CA/CS processing.',
        },
        {
          heading: '4. Deletion Requests',
          body: `Email ${settings.supportEmail} for corrections or account removal.`,
        },
      ]}
    />
  );
}

export function TermsConditionsPage() {
  return (
    <PolicyShell
      title="Terms & Conditions"
      updated="1 January 2026"
      sections={[
        {
          heading: '1. Service Scope',
          body: 'Deliverables match each product card. Domains, hosting, store accounts & 3rd-party APIs are billed separately.',
        },
        {
          heading: '2. Ad Spend',
          body: 'Marketing packages separate management fees from included ad budgets. Extra spend needs approval. No unlimited ads.',
        },
        {
          heading: '3. Business Registrations',
          body: 'CA fees and statutory govt fees are listed separately. Approval depends on eligibility & regulations.',
        },
        {
          heading: '4. Payment Verification',
          body: 'Orders start only after server-verified Razorpay confirmation.',
        },
      ]}
    />
  );
}

export function RefundPolicyPage() {
  const { settings } = useCatalog();
  return (
    <PolicyShell
      title="Refund & Cancellation Policy"
      updated="1 January 2026"
      sections={[
        {
          heading: '1. Before Work Starts',
          body: '100% refund if cancelled within 24 hours and before Work in Progress.',
        },
        {
          heading: '2. In Progress / Delivered',
          body: 'Partial refund for uncompleted milestones. Delivered digital files are non-refundable.',
        },
        {
          heading: '3. Govt Fees & Ad Spend',
          body: 'Statutory fees already remitted and deployed Meta/Google ad spend are non-refundable.',
        },
        {
          heading: '4. Timeline',
          body: `Processed via Razorpay in 5–7 business days. Contact ${settings.supportEmail}.`,
        },
      ]}
    />
  );
}
