import { X, Printer } from 'lucide-react';
import { formatDate, formatINR, formatPaymentStatus } from '../lib/format';

export default function InvoiceModal({ order, settings, onClose }) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-brand-forest-dark/70 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-light-outline-variant shadow-2xl">
        <div className="no-print px-6 py-4 bg-brand-cream border-b border-light-outline-variant flex items-center justify-between">
          <h2 className="font-headline text-title-md text-brand-forest">Tax / Service Invoice</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-brand-forest text-white text-label-md hover:bg-brand-forest-dark"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close invoice"
              className="w-8 h-8 rounded-sm border border-light-outline-variant bg-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-8 flex flex-col gap-6 text-light-on-surface">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-light-outline-variant pb-5">
            <div>
              <img src="/assets/logo-horizontal.jpg" alt="PRIMEAPPCONNECT" className="h-10 w-auto object-contain mb-2" />
              <p className="text-body-sm text-light-on-surface-variant">
                {settings?.supportEmail} · {settings?.supportPhone}
              </p>
              <p className="text-body-sm text-light-on-surface-variant">
                Udyam Registered – MSME Government of India
                {settings?.udyamVerified && settings?.udyamNumber ? ` (${settings.udyamNumber})` : ''}
              </p>
            </div>
            <div className="text-right">
              <p className="font-headline text-headline-sm text-brand-forest">INVOICE</p>
              <p className="font-mono text-mono-md text-brand-orange-dark">#{order.orderCode}</p>
              <p className="text-body-sm text-light-on-surface-variant mt-1">Date: {formatDate(order.createdAt)}</p>
              <p className="text-body-sm font-medium mt-0.5">
                Status: {formatPaymentStatus(order.paymentStatus)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-body-sm">
            <div>
              <p className="text-label-sm uppercase text-light-on-surface-variant mb-1">Billed To</p>
              <p className="font-semibold text-brand-forest">{order.customer?.name}</p>
              {order.customer?.businessName && <p>{order.customer.businessName}</p>}
              <p>{order.customer?.email}</p>
              <p>{order.customer?.phone}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-label-sm uppercase text-light-on-surface-variant mb-1">Payment Details</p>
              <p className="font-mono text-xs">Order Ref: {order.razorpayOrderId || '—'}</p>
              <p className="font-mono text-xs">Payment ID: {order.paymentId || 'Not yet verified'}</p>
              <p className="mt-1">Order Stage: <strong>{order.orderStatus}</strong></p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-body-sm">
              <thead>
                <tr className="bg-brand-cream border-y border-light-outline-variant text-brand-forest">
                  <th className="py-2.5 px-3">Service</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Service Fee</th>
                  <th className="py-2.5 px-3 text-right">Govt Fee</th>
                  <th className="py-2.5 px-3 text-right">Line Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant">
                {(order.items || []).map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 px-3">
                      <p className="font-medium text-brand-forest">{item.name}</p>
                      {item.platform && <p className="text-xs text-light-on-surface-variant">Platform: {item.platform}</p>}
                      {item.includedAdBudget > 0 && (
                        <p className="text-xs text-light-on-surface-variant">
                          Mgmt {formatINR(item.managementFee)} + Ad Budget {formatINR(item.includedAdBudget)}
                        </p>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono tabular-nums">{item.qty}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(item.unitPrice)}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{formatINR(item.selectedGovtFee || 0)}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">{formatINR(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-end gap-1 text-body-sm border-t border-light-outline-variant pt-4">
            <div className="flex justify-between w-60">
              <span className="text-light-on-surface-variant">Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(order.subtotal)}</span>
            </div>
            {Number(order.govtFeesTotal || 0) > 0 && (
              <div className="flex justify-between w-60">
                <span className="text-light-on-surface-variant">Statutory Govt Fees</span>
                <span className="font-mono tabular-nums">{formatINR(order.govtFeesTotal)}</span>
              </div>
            )}
            {Number(order.discount || 0) > 0 && (
              <div className="flex justify-between w-60 text-success">
                <span>Discount ({order.couponCode || 'Coupon'})</span>
                <span className="font-mono tabular-nums">-{formatINR(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between w-60 pt-2 mt-1 border-t border-light-outline-variant text-title-md font-bold text-brand-forest">
              <span>Total</span>
              <span className="font-mono tabular-nums">{formatINR(order.total)}</span>
            </div>
          </div>

          <p className="text-xs text-light-on-surface-variant border-t border-light-outline-variant pt-4">
            Note: Business registration approvals depend on Government of India eligibility &amp; regulations. Digital marketing additional ad spend requires prior customer approval.
          </p>
        </div>
      </div>
    </div>
  );
}
