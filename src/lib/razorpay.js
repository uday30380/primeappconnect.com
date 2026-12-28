const RAZORPAY_SCRIPT_SRC = 'https://checkout.razorpay.com/v1/checkout.js';

export function loadRazorpayScript() {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') return reject(new Error('Window unavailable'));
    if (window.Razorpay) return resolve(true);

    const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(true));
      existing.addEventListener('error', () => reject(new Error('Failed to load Razorpay Checkout SDK')));
      return;
    }

    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Unable to load Razorpay Checkout. Check your internet connection.'));
    document.body.appendChild(script);
  });
}

export function openRazorpayCheckout({
  keyId,
  amountPaise,
  currency = 'INR',
  razorpayOrderId,
  orderCode,
  customer,
  onSuccess,
  onDismiss,
}) {
  if (!window.Razorpay) {
    throw new Error('Razorpay Checkout SDK is not loaded.');
  }

  const options = {
    key: keyId,
    amount: amountPaise,
    currency,
    name: 'PRIMEAPPCONNECT',
    description: `Service Order ${orderCode}`,
    image: '/assets/favicon.png',
    order_id: razorpayOrderId,
    prefill: {
      name: customer.name || '',
      email: customer.email || '',
      contact: customer.phone || '',
    },
    notes: {
      orderCode,
      businessName: customer.businessName || '',
    },
    theme: {
      color: '#20402C',
    },
    modal: {
      ondismiss: () => {
        if (onDismiss) onDismiss();
      },
    },
    handler: (response) => {
      if (onSuccess) onSuccess(response);
    },
  };

  const rzp = new window.Razorpay(options);
  rzp.on('payment.failed', (failureResp) => {
    if (onDismiss) {
      onDismiss(failureResp?.error?.description || 'Payment failed at gateway.');
    }
  });
  rzp.open();
}
