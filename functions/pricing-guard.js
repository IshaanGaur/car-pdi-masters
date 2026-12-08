// Server-side check of the amount a customer is charged.
// The booking document is written by the browser, so its amounts and payment
// mode cannot be trusted on their own. This compares them with the Admin
// pricing document (pricing/current) and the website's plan defaults.

const LUXURY_DEFAULT = { booking: 1999 };
const EV_DEFAULT = { booking: 499 };

function num(value) {
  return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
}

// Every booking amount the website or Admin can legitimately charge right now.
function allowedBookingAmounts(pricing) {
  const p = pricing || {};
  const amounts = new Set();
  const add = (value) => { const n = num(value); if (n !== null && n > 0) amounts.add(Math.round(n * 100)); };
  add(p.bookingAmount);
  add(p.comprehensiveBookingAmount);
  add(p.services?.evCarPdi?.bookingAmount ?? EV_DEFAULT.booking);
  add(p.services?.luxuryCarPdi?.bookingAmount ?? LUXURY_DEFAULT.booking);
  return amounts;
}

// The payment mode always comes from Admin pricing, never from the booking.
function adminPaymentMode(pricing) {
  const mode = String(pricing?.paymentMode || 'LIVE').toUpperCase();
  return mode === 'TEST' ? 'TEST' : 'LIVE';
}

function checkAgainstAdminPricing(amountRupees, pricing) {
  const paise = Math.round(Number(amountRupees) * 100);
  if (!allowedBookingAmounts(pricing).has(paise)) {
    return { ok: false, mode: adminPaymentMode(pricing) };
  }
  return { ok: true, mode: adminPaymentMode(pricing) };
}

module.exports = { allowedBookingAmounts, adminPaymentMode, checkAgainstAdminPricing };
