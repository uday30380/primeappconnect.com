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
          heading: '1. Information We Collect',
          body: 'When you register, place an order, or submit an enquiry on PRIMEAPPCONNECT, we collect your name, email address, phone/WhatsApp number, business details, and project requirements (such as brand assets, content briefs, or KYC documents required for statutory business registrations).',
        },
        {
          heading: '2. Payment Security (Razorpay)',
          body: 'All online payments are processed securely through Razorpay. PRIMEAPPCONNECT does not store your credit/debit card numbers, CVV, UPI PINs, or net-banking credentials on our servers.',
        },
        {
          heading: '3. Use of Registration Documents',
          body: 'Documents submitted for Udyam, FSSAI, GST, Trademark, LLP, or Private Limited Company filings are used strictly for preparing and submitting applications with relevant Government of India portals and authorized CA/CS professionals.',
        },
        {
          heading: '4. Data Protection & Requests',
          body: `Customer data is stored securely in Firebase with role-based access rules. To request corrections or deletion, contact ${settings.supportEmail}.`,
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
          heading: '1. Service Scope & Deliverables',
          body: 'Each service listed on PRIMEAPPCONNECT includes the specific features, file formats, revisions, and timelines displayed on its product card. Custom features, third-party API licenses, domain/hosting renewals, and app store developer account fees are billed separately unless explicitly stated.',
        },
        {
          heading: '2. Digital Marketing & Advertising Spend',
          body: 'Monthly Digital Marketing packages clearly separate management charges from included advertising budget. Any advertising spend beyond the included allocation requires prior written customer approval. PRIMEAPPCONNECT does not advertise or offer unlimited ads or unlimited campaigns.',
        },
        {
          heading: '3. Business Registrations & Statutory Compliance',
          body: 'Professional and CA service charges are displayed separately from statutory government fees wherever applicable. Registration approvals depend on applicant eligibility, accurate documentation, and applicable Government of India regulations; PRIMEAPPCONNECT does not guarantee statutory approval.',
        },
        {
          heading: '4. Payment Verification & Fulfillment',
          body: 'Orders are marked Payment Successful and queued for production only after verified cryptographic confirmation from Razorpay via our server-side verification workflow.',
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
          heading: '1. Cancellation Before Work Begins',
          body: 'Orders cancelled within 24 hours of placement and before status changes to “Work in Progress” are eligible for a 100% refund to the original Razorpay payment method.',
        },
        {
          heading: '2. Work in Progress & Milestone Refunds',
          body: 'Once design, development, video editing, or CA filing work has commenced, refunds are calculated proportionally based on uncompleted milestones. Completed and delivered digital assets (including logo design starter tiers delivered as-is) are non-refundable.',
        },
        {
          heading: '3. Statutory Government Fees & Ad Spend',
          body: 'Statutory government fees already remitted to MCA, GST, FSSAI, or Trademark portals, and advertising spend already deployed on Meta or Google Ads, are strictly non-refundable.',
        },
        {
          heading: '4. Refund Processing Timeline',
          body: `Approved refunds are initiated via Razorpay within 5–7 business days. For cancellation or refund requests, email ${settings.supportEmail} with your Order ID.`,
        },
      ]}
    />
  );
}
