const crypto = require('node:crypto');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { onCall, onRequest, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { onDocumentWritten } = require('firebase-functions/v2/firestore');
const { checkAgainstAdminPricing } = require('./pricing-guard');

initializeApp();
const db = getFirestore();

const testKeyId = defineSecret('RAZORPAY_TEST_KEY_ID');
const testKeySecret = defineSecret('test7717');
const liveKeyId = defineSecret('RAZORPAY_LIVE_KEY_ID');
const liveKeySecret = defineSecret('LiveSecret');
const testWebhookSecret = defineSecret('RAZORPAY_TEST_WEBHOOK_SECRET');
const liveWebhookSecret = defineSecret('RAZORPAY_LIVE_WEBHOOK_SECRET');
const orderSecrets = [testKeyId, testKeySecret, liveKeyId, liveKeySecret];
const verifySecrets = [testKeyId, testKeySecret, liveKeyId, liveKeySecret];
const webhookSecrets = [testWebhookSecret, liveWebhookSecret];
const REGION = 'asia-south1';

function credentials(mode) {
  if (mode === 'TEST') return { keyId: testKeyId.value(), keySecret: testKeySecret.value() };
  if (mode === 'LIVE') return { keyId: liveKeyId.value(), keySecret: liveKeySecret.value() };
  throw new HttpsError('failed-precondition', 'The Admin payment mode is not configured.');
}

function webhookSecret(mode) {
  if (mode === 'TEST') return testWebhookSecret.value();
  if (mode === 'LIVE') return liveWebhookSecret.value();
  throw new Error('Invalid payment mode for webhook.');
}

function safeEqualHex(expected, actual) {
  if (!/^[a-f0-9]{64}$/i.test(actual || '')) return false;
  const left = Buffer.from(expected, 'hex');
  const right = Buffer.from(actual, 'hex');
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}

function normalizePhone(value) {
  return String(value || '').replace(/\D/g, '').slice(-10);
}

function validateBooking(booking, bookingCode, phone, adminPricing) {
  if (!booking || booking.bookingId !== bookingCode) {
    throw new HttpsError('not-found', 'Booking could not be verified. Reopen your booking link.');
  }
  if (!phone || normalizePhone(booking.customerPhone) !== normalizePhone(phone)) {
    throw new HttpsError('permission-denied', 'The mobile number does not match this booking.');
  }
  if (booking.bookingStatus !== 'PAYMENT_PENDING') {
    throw new HttpsError('failed-precondition', 'This booking is not awaiting its booking payment.');
  }
  if (['PAID', 'APPROVED'].includes(booking.bookingPaymentStatus)) {
    throw new HttpsError('already-exists', 'The booking payment is already recorded.');
  }
  const amount = Number(booking.bookingAmount);
  const total = Number(booking.finalAmount ?? booking.totalServicePrice);
  const balance = Number(booking.balanceAmount);
  if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(total) || amount > total || Math.abs(total - amount - balance) > 0.01) {
    throw new HttpsError('failed-precondition', 'The saved Admin pricing for this booking is invalid.');
  }
  if (booking.currency !== 'INR') {
    throw new HttpsError('failed-precondition', 'The booking currency is not configured.');
  }
  // When creating an order: the browser writes the booking, so the charged
  // amount must be one of the booking amounts set in Admin pricing, and the
  // mode always comes from Admin. After payment (no adminPricing passed) the
  // order itself is the record, so a later price change never blocks a paid customer.
  if (adminPricing === undefined) return { amountPaise: Math.round(amount * 100), amount, mode: booking.paymentMode };
  const guard = checkAgainstAdminPricing(amount, adminPricing);
  if (!guard.ok) {
    console.error('Booking amount not in Admin pricing:', bookingCode, amount);
    throw new HttpsError('failed-precondition', 'This booking amount could not be verified. No payment was taken. Please call or WhatsApp 99711 16411.');
  }
  return { amountPaise: Math.round(amount * 100), amount, mode: guard.mode };
}

async function razorpayRequest(path, method, data, auth) {
  const response = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${Buffer.from(`${auth.keyId}:${auth.keySecret}`).toString('base64')}`,
      'Content-Type': 'application/json'
    },
    body: data ? JSON.stringify(data) : undefined,
    signal: AbortSignal.timeout(12000)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload?.error?.description || 'Razorpay could not complete the request.';
    throw new Error(message);
  }
  return payload;
}

async function getExistingOrder(orderId, bookingRef, booking) {
  if (!orderId) return null;
  const snap = await db.doc(`razorpayOrders/${orderId}`).get();
  if (!snap.exists || snap.data().bookingDocId !== bookingRef.id) return null;
  const order = snap.data();
  return {
    orderId,
    amount: order.amountPaise,
    currency: order.currency,
    keyId: credentials(order.paymentMode).keyId,
    bookingId: booking.bookingId,
    customerName: booking.customerName,
    customerPhone: booking.customerPhone,
    customerEmail: booking.customerEmail || '',
    description: booking.inspectionType || 'Car inspection booking'
  };
}

exports.cpmCreateBookingRazorpayOrderV1 = onCall({ region: REGION, secrets: orderSecrets, maxInstances: 10 }, async (request) => {
  const bookingDocId = String(request.data?.bookingDocId || '');
  const bookingCode = String(request.data?.bookingId || '');
  const phone = String(request.data?.customerPhone || '');
  if (!/^[A-Za-z0-9_-]{10,80}$/.test(bookingDocId) || bookingCode.length > 48 || phone.length > 30) {
    throw new HttpsError('invalid-argument', 'A valid booking reference and mobile number are required.');
  }

  const bookingRef = db.doc(`bookings/${bookingDocId}`);
  const lockRef = db.doc(`razorpayBookingOrders/${bookingDocId}`);
  const lockToken = crypto.randomUUID();
  const pricingRef = db.doc('pricing/current');
  const reservation = await db.runTransaction(async (tx) => {
    const [bookingSnap, lockSnap, pricingSnap] = await Promise.all([tx.get(bookingRef), tx.get(lockRef), tx.get(pricingRef)]);
    const booking = bookingSnap.exists ? bookingSnap.data() : null;
    const adminPricing = pricingSnap.exists ? pricingSnap.data() : {};
    const pricing = validateBooking(booking, bookingCode, phone, adminPricing);
    const lock = lockSnap.exists ? lockSnap.data() : null;
    if (lock?.status === 'CREATED' && lock.orderId) return { existingOrderId: lock.orderId, booking, pricing };
    if (lock?.status === 'CREATING' && Number(lock.leaseUntil || 0) > Date.now()) {
      throw new HttpsError('aborted', 'Payment setup is already in progress. Please retry shortly.');
    }
    tx.set(lockRef, {
      status: 'CREATING', bookingDocId, bookingCode, paymentMode: pricing.mode,
      amountPaise: pricing.amountPaise, lockToken, leaseUntil: Date.now() + 90000,
      updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    return { booking, pricing, adminPricing };
  });

  if (reservation.existingOrderId) {
    const existing = await getExistingOrder(reservation.existingOrderId, bookingRef, reservation.booking);
    if (existing) return existing;
    throw new HttpsError('unavailable', 'The payment order needs support review. Please contact us before paying again.');
  }

  try {
    const auth = credentials(reservation.pricing.mode);
    const created = await razorpayRequest('/orders', 'POST', {
      amount: reservation.pricing.amountPaise,
      currency: 'INR',
      receipt: bookingCode.slice(0, 40),
      notes: { bookingId: bookingCode, bookingDocId, paymentMode: reservation.pricing.mode }
    }, auth);
    if (!created.id || Number(created.amount) !== reservation.pricing.amountPaise || created.currency !== 'INR') {
      throw new Error('Razorpay returned an order with a mismatched amount or currency.');
    }
    const orderRef = db.doc(`razorpayOrders/${created.id}`);
    await db.runTransaction(async (tx) => {
      const [lockSnap, bookingSnap] = await Promise.all([tx.get(lockRef), tx.get(bookingRef)]);
      if (!lockSnap.exists || lockSnap.data().lockToken !== lockToken) {
        throw new HttpsError('aborted', 'Payment setup changed. Please try again.');
      }
      const current = bookingSnap.data();
      validateBooking(current, bookingCode, phone, reservation.adminPricing);
      tx.set(orderRef, {
        bookingDocId, bookingCode, amountPaise: reservation.pricing.amountPaise,
        currency: 'INR', paymentMode: reservation.pricing.mode, status: 'CREATED',
        createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp()
      });
      tx.set(lockRef, {
        status: 'CREATED', orderId: created.id, amountPaise: reservation.pricing.amountPaise,
        paymentMode: reservation.pricing.mode, updatedAt: FieldValue.serverTimestamp()
      }, { merge: true });
    });
    return {
      orderId: created.id,
      amount: created.amount,
      currency: created.currency,
      keyId: auth.keyId,
      bookingId: bookingCode,
      customerName: reservation.booking.customerName,
      customerPhone: reservation.booking.customerPhone,
      customerEmail: reservation.booking.customerEmail || '',
      description: reservation.booking.inspectionType || 'Car inspection booking'
    };
  } catch (error) {
    await db.runTransaction(async (tx) => {
      const current = await tx.get(lockRef);
      if (current.exists && current.data().lockToken === lockToken) {
        tx.set(lockRef, { status: 'FAILED', updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      }
    }).catch(() => {});
    if (error instanceof HttpsError) throw error;
    console.error('Razorpay order creation failed:', error.message);
    throw new HttpsError('unavailable', 'Payment setup failed. No payment was taken. Please retry or contact support.');
  }
});

async function recordCapturedPayment(orderId, payment, source) {
  const orderRef = db.doc(`razorpayOrders/${orderId}`);
  const orderSnap = await orderRef.get();
  if (!orderSnap.exists) throw new Error('Payment order is not mapped to a booking.');
  const order = orderSnap.data();
  if (payment.order_id !== orderId || payment.currency !== 'INR' || Number(payment.amount) !== Number(order.amountPaise) || payment.status !== 'captured') {
    throw new Error('Captured payment details do not match the saved order.');
  }
  const bookingRef = db.doc(`bookings/${order.bookingDocId}`);
  const paymentRef = db.doc(`payments/razorpay_${payment.id}`);
  const lockRef = db.doc(`razorpayBookingOrders/${order.bookingDocId}`);
  await db.runTransaction(async (tx) => {
    const [bookingSnap, savedPayment] = await Promise.all([tx.get(bookingRef), tx.get(paymentRef)]);
    if (!bookingSnap.exists) throw new Error('The booking attached to this order no longer exists.');
    const booking = bookingSnap.data();
    if (booking.bookingId !== order.bookingCode || Math.round(Number(booking.bookingAmount) * 100) !== Number(payment.amount)) {
      throw new Error('Captured amount does not match the saved booking price.');
    }
    if (savedPayment.exists) return;
    const alreadyPaid = ['PAID', 'APPROVED'].includes(booking.bookingPaymentStatus);
    if (alreadyPaid && booking.razorpayPaymentId && booking.razorpayPaymentId !== payment.id) {
      throw new Error('A different booking payment is already recorded.');
    }
    tx.set(paymentRef, {
      bookingId: order.bookingDocId, bookingCode: order.bookingCode,
      customerId: booking.customerId || '', customerName: booking.customerName || '',
      paymentType: 'BOOKING', amount: Number(payment.amount) / 100, currency: 'INR',
      status: 'PAID', method: 'RAZORPAY', utr: payment.id,
      razorpayOrderId: orderId, razorpayPaymentId: payment.id,
      remarks: 'Captured and signature-verified by Razorpay',
      verifiedBy: source, paymentMode: order.paymentMode,
      verificationTimestamp: FieldValue.serverTimestamp(), createdAt: FieldValue.serverTimestamp()
    }, { merge: true });
    if (!alreadyPaid) {
      tx.update(bookingRef, {
        bookingPaymentStatus: 'PAID', bookingPaymentMethod: 'RAZORPAY',
        bookingPaymentUtr: payment.id, bookingPaymentRemarks: 'Razorpay captured payment verified',
        razorpayOrderId: orderId, razorpayPaymentId: payment.id,
        bookingFullyPaid: ['PAID', 'APPROVED'].includes(booking.balancePaymentStatus),
        // Same rule as the Admin panel: a paid booking moves to CONFIRMED.
        // The balance payment is tracked separately (balancePaymentStatus).
        ...(['NEW', 'PAYMENT_PENDING'].includes(booking.bookingStatus) ? { bookingStatus: 'CONFIRMED' } : {}),
        updatedAt: FieldValue.serverTimestamp()
      });
    }
    tx.set(orderRef, {
      status: 'PAID', razorpayPaymentId: payment.id,
      paymentCapturedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp()
    }, { merge: true });
    tx.set(lockRef, { status: 'PAID', orderId, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  });
}

// A booking whose booking payment is already recorded as paid moves from
// NEW/PAYMENT_PENDING to CONFIRMED (Admin panel rule). Safe to call twice.
// Covers payments recorded by the webhook before this function ran.
async function confirmPaidBooking(bookingDocId) {
  if (!bookingDocId) return;
  const ref = db.doc(`bookings/${bookingDocId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    const b = snap.data();
    if (['PAID', 'APPROVED'].includes(b.bookingPaymentStatus) && ['NEW', 'PAYMENT_PENDING'].includes(b.bookingStatus)) {
      tx.update(ref, { bookingStatus: 'CONFIRMED', updatedAt: FieldValue.serverTimestamp() });
    }
  });
}

exports.cpmConfirmBookingRazorpayPaymentV1 = onCall({ region: REGION, secrets: verifySecrets, maxInstances: 10 }, async (request) => {
  const orderId = String(request.data?.razorpay_order_id || '');
  const paymentId = String(request.data?.razorpay_payment_id || '');
  const signature = String(request.data?.razorpay_signature || '');
  const bookingDocId = String(request.data?.bookingDocId || '');
  const bookingCode = String(request.data?.bookingId || '');
  const phone = String(request.data?.customerPhone || '');
  if (!/^order_[A-Za-z0-9]+$/.test(orderId) || !/^pay_[A-Za-z0-9]+$/.test(paymentId)) {
    throw new HttpsError('invalid-argument', 'Razorpay did not return a valid payment reference.');
  }
  const orderSnap = await db.doc(`razorpayOrders/${orderId}`).get();
  if (!orderSnap.exists) throw new HttpsError('permission-denied', 'This payment order is not linked to a booking.');
  const order = orderSnap.data();
  if (order.bookingDocId !== bookingDocId || order.bookingCode !== bookingCode) {
    throw new HttpsError('permission-denied', 'This payment order does not match the booking.');
  }
  const bookingSnap = await db.doc(`bookings/${bookingDocId}`).get();
  const booking = bookingSnap.exists ? bookingSnap.data() : null;
  const auth = credentials(order.paymentMode);
  const expected = crypto.createHmac('sha256', auth.keySecret).update(`${orderId}|${paymentId}`).digest('hex');
  if (!safeEqualHex(expected, signature)) throw new HttpsError('permission-denied', 'Razorpay payment signature could not be verified.');
  if (booking?.bookingPaymentStatus === 'PAID' && booking.razorpayPaymentId === paymentId) {
    await confirmPaidBooking(bookingDocId).catch((e) => console.error('Booking status update failed:', e.message));
    return { paid: true, bookingId: bookingCode };
  }
  validateBooking(booking, bookingCode, phone);
  let payment;
  try {
    payment = await razorpayRequest(`/payments/${encodeURIComponent(paymentId)}`, 'GET', null, auth);
  } catch (error) {
    console.error('Razorpay payment lookup failed:', error.message);
    throw new HttpsError('unavailable', 'Payment verification is delayed. Your payment will be checked automatically.');
  }
  if (payment.status !== 'captured') return { paid: false, pending: true };
  try {
    await recordCapturedPayment(orderId, payment, 'RAZORPAY_CHECKOUT');
  } catch (error) {
    console.error('Captured payment could not be recorded:', error.message);
    throw new HttpsError('internal', 'Razorpay captured the payment; the booking update is being reconciled. Please contact support if it does not update.');
  }
  await confirmPaidBooking(bookingDocId).catch((e) => console.error('Booking status update failed:', e.message));
  return { paid: true, bookingId: bookingCode };
});

exports.cpmRazorpayPaymentWebhookV1 = onRequest({ region: REGION, secrets: webhookSecrets, maxInstances: 10 }, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).send('Method not allowed');
  const rawBody = req.rawBody;
  const signature = String(req.get('x-razorpay-signature') || '');
  const eventId = String(req.get('x-razorpay-event-id') || '');
  if (!Buffer.isBuffer(rawBody) || !signature) return res.status(400).send('Invalid webhook request');
  let event;
  try { event = JSON.parse(rawBody.toString('utf8')); }
  catch (_) { return res.status(400).send('Invalid JSON'); }
  if (event.event !== 'payment.captured') return res.status(200).send('Ignored');
  const payment = event.payload?.payment?.entity;
  const orderId = String(payment?.order_id || '');
  if (!payment?.id || !orderId) return res.status(400).send('Missing payment reference');
  try {
    const orderSnap = await db.doc(`razorpayOrders/${orderId}`).get();
    // Shared Razorpay account: payments for other businesses are acknowledged and ignored.
    if (!orderSnap.exists) return res.status(200).send('Ignored: not a Car PDI Masters order');
    const order = orderSnap.data();
    const expected = crypto.createHmac('sha256', webhookSecret(order.paymentMode)).update(rawBody).digest('hex');
    if (!safeEqualHex(expected, signature)) return res.status(401).send('Invalid signature');
    const webhookKey = /^evt_[A-Za-z0-9_-]{1,100}$/.test(eventId)
      ? eventId
      : crypto.createHash('sha256').update(rawBody).digest('hex');
    const eventRef = db.doc(`razorpayWebhookEvents/${webhookKey}`);
    const prior = await eventRef.get();
    if (prior.exists) return res.status(200).send('Already processed');
    await recordCapturedPayment(orderId, payment, 'RAZORPAY_WEBHOOK');
    await eventRef.set({ event: event.event, orderId, paymentId: payment.id, processedAt: FieldValue.serverTimestamp() });
    return res.status(200).send('Processed');
  } catch (error) {
    console.error('Razorpay webhook processing failed:', error.message);
    return res.status(500).send('Retry later');
  }
});

exports.cpmSubmitWebsiteEnquiryV1 = onRequest({
  region: REGION,
  cors: ['https://www.carmasters.co.in', 'https://carmasters.co.in'],
  maxInstances: 5
}, async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Method not allowed.' });
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const clean = (value, max) => String(value || '').replace(/[<>]/g, '').trim().slice(0, max);
  if (clean(body.website, 120)) return res.status(200).json({ success: true });
  const name = clean(body.name, 80);
  const phoneRaw = String(body.phone || '').replace(/\D/g, '');
  const phone = phoneRaw.startsWith('91') && phoneRaw.length === 12 ? phoneRaw.slice(2) : phoneRaw;
  const leadStage = clean(body.leadStage, 40);
  const isBookingLead = leadStage === 'BOOKING_STARTED';
  const leadToken = clean(body.leadToken, 100);
  const service = clean(body.service, 80) || (isBookingLead ? 'Other / Not Sure' : '');
  const vehicle = clean(body.vehicle, 100);
  const location = clean(body.location, 120) || (isBookingLead ? 'Not provided yet' : '');
  const contactMethod = body.contactMethod === 'Call' ? 'Call' : 'WhatsApp';
  const notes = clean(body.notes, 1000);
  const sourcePath = clean(body.sourcePath, 240);
  if (name.length < 2 || !/^[6-9]\d{9}$/.test(phone) || !service || location.length < 2 || body.consent !== true) {
    return res.status(400).json({ success: false, message: 'Please check your name, 10-digit mobile number, service, location and contact consent.' });
  }
  if (isBookingLead && !/^[A-Za-z0-9_-]{16,100}$/.test(leadToken)) {
    return res.status(400).json({ success: false, message: 'A valid booking lead reference is required.' });
  }
  const allowedServices = ['New Car PDI','New Car Inspection','Used Car PDI','Used Car Inspection','Pre-Purchase Car Inspection','EV Car PDI','Luxury Car PDI','Other / Not Sure'];
  if (!allowedServices.includes(service)) return res.status(400).json({ success: false, message: 'Please choose a valid inspection service.' });
  try {
    const ip = String(req.ip || 'unknown');
    const rateKey = crypto.createHash('sha256').update(ip + '|cpm-website-enquiry-v1').digest('hex');
    const rateRef = db.doc('websiteEnquiryRateLimits/' + rateKey);
    const now = Date.now();
    await db.runTransaction(async tx => {
      const snap = await tx.get(rateRef);
      const record = snap.exists ? snap.data() : {};
      const withinWindow = Number(record.windowStart || 0) > now - 10 * 60 * 1000;
      const count = withinWindow ? Number(record.count || 0) : 0;
      if (count >= 5) throw new Error('RATE_LIMITED');
      tx.set(rateRef, { windowStart: withinWindow ? record.windowStart : now, count: count + 1, updatedAt: FieldValue.serverTimestamp() });
    });
    const source = isBookingLead ? 'WEBSITE_BOOKING_LEAD' : 'WEBSITE_ENQUIRY';
    const bookingStatus = isBookingLead ? 'LEAD_NEW' : 'ENQUIRY_NEW';

    if (isBookingLead) {
      const tokenHash = crypto.createHash('sha256').update(leadToken).digest('hex');
      const tokenRef = db.doc('websiteBookingLeadTokens/' + tokenHash);
      const existing = await tokenRef.get();
      if (existing.exists && existing.data()?.bookingRef) {
        const existingBooking = await db.doc(existing.data().bookingRef).get();
        const existingCode = existingBooking.exists ? String(existingBooking.data()?.bookingId || '') : '';
        if (existingCode) return res.status(200).json({ success: true, enquiryId: existingCode, duplicate: true });
      }

      const ref = db.collection('bookings').doc();
      const enquiryCode = 'CPM-LEAD-' + ref.id.slice(-8).toUpperCase();
      const leadResult = await db.runTransaction(async tx => {
        const tokenSnap = await tx.get(tokenRef);
        if (tokenSnap.exists && tokenSnap.data()?.bookingRef) {
          return { enquiryId: String(tokenSnap.data()?.bookingId || '') };
        }
        tx.set(ref, {
          bookingId: enquiryCode,
          bookingStatus,
          bookingPaymentStatus: 'NOT_APPLICABLE',
          balancePaymentStatus: 'NOT_APPLICABLE',
          source,
          leadStage: 'BOOKING_STARTED',
          customerName: name,
          customerPhone: phone,
          inspectionType: service,
          vehicleMakeModel: vehicle,
          inspectionLocation: location,
          preferredContactMethod: contactMethod,
          additionalInformation: notes || 'Customer started the website booking form but did not complete the booking.',
          sourcePath,
          consentToContact: true,
          createdAt: FieldValue.serverTimestamp(),
          updatedAt: FieldValue.serverTimestamp()
        });
        tx.create(tokenRef, {
          bookingRef: ref.path,
          bookingId: enquiryCode,
          createdAt: FieldValue.serverTimestamp()
        });
        return { enquiryId: enquiryCode };
      });
      return res.status(200).json({ success: true, enquiryId: leadResult.enquiryId });
    }

    const ref = db.collection('bookings').doc();
    const enquiryCode = 'CPM-ENQ-' + ref.id.slice(-8).toUpperCase();
    await ref.set({
      bookingId: enquiryCode,
      bookingStatus,
      bookingPaymentStatus: 'NOT_APPLICABLE',
      balancePaymentStatus: 'NOT_APPLICABLE',
      source,
      customerName: name,
      customerPhone: phone,
      inspectionType: service,
      vehicleMakeModel: vehicle,
      inspectionLocation: location,
      preferredContactMethod: contactMethod,
      additionalInformation: notes,
      sourcePath,
      consentToContact: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp()
    });
    return res.status(200).json({ success: true, enquiryId: enquiryCode });
  } catch (error) {
    if (error.message === 'RATE_LIMITED') return res.status(429).json({ success: false, message: 'Too many attempts. Please try again in a few minutes or call us.' });
    console.error('Website enquiry could not be saved:', error.message);
    return res.status(500).json({ success: false, message: 'We could not save your enquiry right now. Please call 99711 16411 or WhatsApp us.' });
  }
});

// Safety net (25 Dec 2026): the live Razorpay webhook (deployed 18 Oct, not by
// CI) marks the booking payment PAID but does not move the booking to
// CONFIRMED. If the customer closes the page before the checkout confirm call
// runs, the booking stays PAYMENT_PENDING and is missing from Admin Bookings.
// This trigger applies the same Admin rule whenever a booking doc is written.
// Firestore is in asia-south2, so the trigger runs there.
exports.cpmAutoConfirmPaidBookingV1 = onDocumentWritten({ document: 'bookings/{bookingDocId}', region: 'asia-south2', maxInstances: 5 }, async (event) => {
  const after = event.data?.after?.data();
  if (!after) return;
  if (!['PAID', 'APPROVED'].includes(after.bookingPaymentStatus)) return;
  if (!['NEW', 'PAYMENT_PENDING'].includes(after.bookingStatus)) return;
  await confirmPaidBooking(event.params.bookingDocId);
  console.log('Paid booking moved to CONFIRMED:', event.params.bookingDocId);
});
