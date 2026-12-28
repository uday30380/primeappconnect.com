const crypto = require('crypto');
const admin = require('firebase-admin');
const Razorpay = require('razorpay');
const nodemailer = require('nodemailer');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');

admin.initializeApp();
const db = admin.firestore();

const RAZORPAY_KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const RAZORPAY_KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');
const RAZORPAY_WEBHOOK_SECRET = defineSecret('RAZORPAY_WEBHOOK_SECRET');
const SMTP_URL = defineSecret('SMTP_URL');
const MAIL_FROM = defineSecret('MAIL_FROM');

const REGION = 'asia-south1';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generateOrderCode() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PAC-${year}-${suffix}`;
}

async function computeAuthoritativeTotals(items, couponCode) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new HttpsError('invalid-argument', 'Cart must contain at least one service.');
  }

  let subtotal = 0;
  let govtFeesTotal = 0;
  const verifiedItems = [];

  for (const item of items) {
    if (!item?.id || !Number.isFinite(Number(item.qty)) || Number(item.qty) < 1) {
      throw new HttpsError('invalid-argument', 'Invalid cart item payload.');
    }
    const qty = Math.min(50, Math.floor(Number(item.qty)));
    const prodSnap = await db.collection('products').doc(String(item.id)).get();
    if (!prodSnap.exists) {
      throw new HttpsError('not-found', `Service ${item.id} is no longer available.`);
    }
    const prod = prodSnap.data();
    if (prod.active === false) {
      throw new HttpsError('failed-precondition', `${prod.name} is currently unavailable.`);
    }

    const unitPrice = Number(prod.price || 0);
    let selectedGovtFee = 0;
    let selectedGovtFeeLabel = '';

    if (item.govtFeeOptionId && Array.isArray(prod.govtFeeOptions)) {
      const opt = prod.govtFeeOptions.find((o) => o.id === item.govtFeeOptionId);
      if (opt) {
        selectedGovtFee = Number(opt.amount || 0);
        selectedGovtFeeLabel = opt.label || '';
      }
    }

    const lineSubtotal = unitPrice * qty;
    const lineGovtFee = selectedGovtFee * qty;
    subtotal += lineSubtotal;
    govtFeesTotal += lineGovtFee;

    verifiedItems.push({
      productId: prodSnap.id,
      name: prod.name,
      category: prod.category,
      categoryLabel: prod.categoryLabel || prod.category,
      unitPrice,
      unit: prod.unit || '',
      qty,
      platform: item.platform || '',
      selectedGovtFee,
      selectedGovtFeeLabel,
      managementFee: prod.managementFee ?? null,
      includedAdBudget: prod.includedAdBudget ?? null,
      requirements: String(item.requirements || '').slice(0, 2000),
      businessName: String(item.businessName || '').slice(0, 200),
      lineTotal: lineSubtotal + lineGovtFee,
    });
  }

  let discount = 0;
  let appliedCoupon = null;
  if (couponCode) {
    const code = String(couponCode).trim().toUpperCase();
    const couponSnap = await db.collection('coupons').doc(code).get();
    if (couponSnap.exists) {
      const coupon = couponSnap.data();
      if (coupon.active && (!coupon.minOrder || subtotal >= Number(coupon.minOrder))) {
        discount =
          coupon.type === 'percent'
            ? Math.min(subtotal, Math.round((subtotal * Number(coupon.value || 0)) / 100))
            : Math.min(subtotal, Math.round(Number(coupon.value || 0)));
        appliedCoupon = code;
      }
    }
  }

  const totalINR = Math.max(1, subtotal + govtFeesTotal - discount);
  return {
    verifiedItems,
    subtotal,
    govtFeesTotal,
    discount,
    appliedCoupon,
    totalINR,
    amountPaise: Math.round(totalINR * 100),
  };
}

async function sendOrderConfirmationEmail(order) {
  const smtpUrl = process.env.SMTP_URL;
  const fromAddress = process.env.MAIL_FROM || 'PRIMEAPPCONNECT <support@primeappconnect.in>';
  if (!smtpUrl || !order?.customer?.email) return false;

  try {
    const transporter = nodemailer.createTransport(smtpUrl);
    const itemsHtml = order.items
      .map(
        (i) =>
          `<tr><td style="padding:8px;border-bottom:1px solid #d0ccb7;">${escapeHtml(i.name)}${i.platform ? ` (${escapeHtml(i.platform)})` : ''} × ${Number(i.qty)}</td><td style="padding:8px;border-bottom:1px solid #d0ccb7;text-align:right;">₹${Number(i.lineTotal).toLocaleString('en-IN')}</td></tr>`
      )
      .join('');

    await transporter.sendMail({
      from: fromAddress,
      to: order.customer.email,
      subject: `Order Confirmed: #${escapeHtml(order.orderCode)} — PRIMEAPPCONNECT`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;color:#16261b;">
          <div style="background:#20402c;color:#fef6e4;padding:20px;">
            <h2 style="margin:0;">PRIMEAPPCONNECT</h2>
            <p style="margin:4px 0 0;font-size:13px;">Your Complete Digital Growth Partner.</p>
          </div>
          <div style="padding:24px;background:#ffffff;border:1px solid #d0ccb7;">
            <h3 style="color:#20402c;margin-top:0;">Payment Verified &amp; Order Confirmed (#${escapeHtml(order.orderCode)})</h3>
            <p>Hi ${escapeHtml(order.customer.name)}, thank you for choosing PRIMEAPPCONNECT. Your Razorpay payment (<code>${escapeHtml(order.paymentId)}</code>) has been verified.</p>
            <table style="width:100%;border-collapse:collapse;margin:16px 0;">${itemsHtml}</table>
            <p style="font-size:16px;font-weight:bold;">Total Paid: ₹${Number(order.total).toLocaleString('en-IN')}</p>
            <p style="font-size:13px;color:#47554b;">Track progress anytime in your Customer Dashboard under My Orders.</p>
          </div>
        </div>
      `,
    });
    return true;
  } catch (err) {
    console.error('Order email failed:', err);
    return false;
  }
}

/**
 * 1. Create Razorpay Order + authoritative Firestore order doc (pending_payment)
 */
exports.createRazorpayOrder = onCall(
  {
    region: REGION,
    secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Please sign in before placing an order.');
    }

    const { items, couponCode, customer, instructions } = request.data || {};
    if (!customer?.name || !customer?.email || !customer?.phone) {
      throw new HttpsError('invalid-argument', 'Customer name, email, and mobile number are required.');
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      throw new HttpsError(
        'failed-precondition',
        'Razorpay gateway secrets are not configured on Firebase Functions yet.'
      );
    }

    const totals = await computeAuthoritativeTotals(items, couponCode);
    const orderCode = generateOrderCode();

    const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const rzpOrder = await rzp.orders.create({
      amount: totals.amountPaise,
      currency: 'INR',
      receipt: orderCode,
      notes: {
        userId: request.auth.uid,
        orderCode,
      },
    });

    const now = admin.firestore.FieldValue.serverTimestamp();
    const orderRef = db.collection('orders').doc(orderCode);
    await orderRef.set({
      orderCode,
      userId: request.auth.uid,
      customer: {
        name: String(customer.name).slice(0, 120),
        email: String(customer.email).slice(0, 160),
        phone: String(customer.phone).slice(0, 30),
        businessName: String(customer.businessName || '').slice(0, 160),
      },
      items: totals.verifiedItems,
      instructions: String(instructions || '').slice(0, 3000),
      additionalRequirements: '',
      subtotal: totals.subtotal,
      govtFeesTotal: totals.govtFeesTotal,
      discount: totals.discount,
      couponCode: totals.appliedCoupon,
      total: totals.totalINR,
      currency: 'INR',
      razorpayOrderId: rzpOrder.id,
      paymentId: null,
      paymentStatus: 'pending_payment',
      orderStatus: 'Order Received',
      createdAt: now,
      updatedAt: now,
    });

    return {
      orderCode,
      razorpayOrderId: rzpOrder.id,
      amountPaise: totals.amountPaise,
      currency: 'INR',
      keyId,
      totalINR: totals.totalINR,
    };
  }
);

/**
 * 2. Cryptographically verify Razorpay payment signature (HMAC-SHA256)
 */
exports.verifyRazorpayPayment = onCall(
  {
    region: REGION,
    secrets: [RAZORPAY_KEY_SECRET, SMTP_URL, MAIL_FROM],
  },
  async (request) => {
    if (!request.auth) {
      throw new HttpsError('unauthenticated', 'Authentication required.');
    }

    const { orderCode, razorpayOrderId, razorpayPaymentId, razorpaySignature } = request.data || {};
    if (!orderCode || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new HttpsError('invalid-argument', 'Incomplete payment verification payload.');
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      throw new HttpsError('failed-precondition', 'Payment secret is not configured.');
    }

    const expected = crypto
      .createHmac('sha256', secret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    const sigBuf = Buffer.from(String(razorpaySignature), 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      await db.collection('orders').doc(orderCode).set(
        { paymentStatus: 'failed', updatedAt: admin.firestore.FieldValue.serverTimestamp() },
        { merge: true }
      );
      throw new HttpsError('permission-denied', 'Payment signature verification failed.');
    }

    const orderRef = db.collection('orders').doc(orderCode);
    const snap = await orderRef.get();
    if (!snap.exists) {
      throw new HttpsError('not-found', 'Order not found.');
    }
    const order = snap.data();
    if (order.userId !== request.auth.uid) {
      throw new HttpsError('permission-denied', 'Unauthorized order verification attempt.');
    }
    if (order.razorpayOrderId !== razorpayOrderId) {
      throw new HttpsError('permission-denied', 'Mismatched Razorpay order ID.');
    }

    const now = admin.firestore.FieldValue.serverTimestamp();
    await orderRef.update({
      paymentId: razorpayPaymentId,
      paymentStatus: 'paid',
      orderStatus: 'Payment Successful',
      verifiedAt: now,
      updatedAt: now,
    });

    await db.collection('payments').doc(razorpayPaymentId).set({
      paymentId: razorpayPaymentId,
      razorpayOrderId,
      orderCode,
      userId: order.userId,
      amount: order.total,
      currency: 'INR',
      status: 'captured_verified',
      source: 'checkout_signature',
      createdAt: now,
    });

    // Clear user's persisted cart after verified payment
    const cartSnap = await db.collection('users').doc(order.userId).collection('cart').get();
    const batch = db.batch();
    cartSnap.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();

    const updatedOrder = { ...order, paymentId: razorpayPaymentId, paymentStatus: 'paid' };
    await sendOrderConfirmationEmail(updatedOrder);

    return { verified: true, orderCode, paymentId: razorpayPaymentId };
  }
);

/**
 * 3. Razorpay Webhook (server-to-server backup settlement confirmation)
 */
exports.razorpayWebhook = onRequest(
  {
    region: REGION,
    secrets: [RAZORPAY_WEBHOOK_SECRET],
  },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method Not Allowed');
      return;
    }

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.get('x-razorpay-signature') || '';
    if (!webhookSecret || !signature) {
      res.status(400).send('Missing webhook secret or signature');
      return;
    }

    const expected = crypto
      .createHmac('sha256', webhookSecret)
      .update(req.rawBody)
      .digest('hex');

    const sigBuf = Buffer.from(String(signature), 'utf8');
    const expBuf = Buffer.from(expected, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      res.status(401).send('Invalid signature');
      return;
    }

    const event = req.body?.event;
    if (event === 'payment.captured') {
      const entity = req.body?.payload?.payment?.entity;
      const rzpOrderId = entity?.order_id;
      const paymentId = entity?.id;

      if (rzpOrderId && paymentId) {
        const matches = await db
          .collection('orders')
          .where('razorpayOrderId', '==', rzpOrderId)
          .limit(1)
          .get();

        if (!matches.empty) {
          const docRef = matches.docs[0].ref;
          const order = matches.docs[0].data();
          if (order.paymentStatus !== 'paid') {
            const now = admin.firestore.FieldValue.serverTimestamp();
            await docRef.update({
              paymentId,
              paymentStatus: 'paid',
              orderStatus: 'Payment Successful',
              verifiedAt: now,
              updatedAt: now,
            });
            await db.collection('payments').doc(paymentId).set({
              paymentId,
              razorpayOrderId: rzpOrderId,
              orderCode: order.orderCode,
              userId: order.userId,
              amount: order.total,
              currency: 'INR',
              status: 'captured_verified',
              source: 'webhook',
              createdAt: now,
            }, { merge: true });
          }
        }
      }
    }

    res.status(200).json({ received: true });
  }
);

/**
 * 4. Admin Role Elevation Helper (Callable only by existing admin)
 */
exports.setAdminRole = onCall({ region: REGION }, async (request) => {
  if (!request.auth || request.auth.token.admin !== true) {
    throw new HttpsError('permission-denied', 'Only verified admins can assign admin roles.');
  }
  const { uid, isAdmin } = request.data || {};
  if (!uid) throw new HttpsError('invalid-argument', 'Target user UID is required.');

  await admin.auth().setCustomUserClaims(uid, { admin: Boolean(isAdmin) });
  await db.collection('users').doc(uid).set({ role: isAdmin ? 'admin' : 'customer' }, { merge: true });
  return { ok: true, uid, role: isAdmin ? 'admin' : 'customer' };
});
