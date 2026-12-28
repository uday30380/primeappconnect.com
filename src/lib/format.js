export function formatINR(amount) {
  const num = Number(amount || 0);
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

export function formatDate(value) {
  if (!value) return '—';
  const d =
    typeof value?.toDate === 'function'
      ? value.toDate()
      : value instanceof Date
        ? value
        : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function calcCouponDiscount(subtotal, coupon) {
  if (!coupon || !coupon.active) return 0;
  const sub = Number(subtotal || 0);
  if (coupon.minOrder && sub < Number(coupon.minOrder)) return 0;
  if (coupon.type === 'percent') {
    return Math.min(sub, Math.round((sub * Number(coupon.value || 0)) / 100));
  }
  return Math.min(sub, Math.round(Number(coupon.value || 0)));
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function getStatusTone(status) {
  switch (status) {
    case 'Delivered':
    case 'Completed':
    case 'Payment Successful':
    case 'paid':
      return 'bg-success-container text-on-success-container';
    case 'Work in Progress':
      return 'bg-brand-orange-soft text-brand-orange-dark';
    case 'Under Review':
    case 'pending_payment':
    case 'awaiting_gateway_config':
      return 'bg-warning-container text-on-warning-container';
    case 'failed':
    case 'cancelled':
      return 'bg-light-error-container text-light-error';
    default:
      return 'bg-light-surface-container text-light-on-surface-variant';
  }
}

export function formatPaymentStatus(status) {
  switch (status) {
    case 'paid':
      return 'Payment Verified';
    case 'pending_payment':
      return 'Pending Payment';
    case 'awaiting_gateway_config':
      return 'Awaiting Gateway Setup';
    case 'failed':
      return 'Payment Failed';
    default:
      return status || 'Pending';
  }
}
