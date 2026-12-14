/*
 * Client for the public website API (/api/public/ on the Django backend).
 * See API.md for every endpoint and response shape.
 */
export const API_URL = (import.meta.env.DEV ? '' : import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'error', field = null } = {}) {
    super(message);
    this.status = status;
    this.code = code; // e.g. 'seat_taken', 'sold_out', 'hold_expired', 'not_found', 'network'
    this.field = field; // e.g. 'contact.email', 'passengers.0.name'
  }
}

async function request(path, { method = 'GET', body, bookingKey, query } = {}) {
  let url = `${API_URL}/api/public${path}`;
  if (query) {
    const qs = new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== ''));
    if ([...qs].length) url += `?${qs}`;
  }
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (bookingKey) headers['X-Booking-Key'] = bookingKey;
  let res;
  try {
    res = await fetch(url, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  } catch {
    throw new ApiError('We can’t reach KCQ Express right now. Check your connection and try again.', { code: 'network' });
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty or non-JSON body */
  }
  if (!res.ok) {
    if (res.status === 429) {
      throw new ApiError('Too many tries. Wait a minute, then try again.', { status: 429, code: 'throttled' });
    }
    if (!data && res.status >= 500) {
      throw new ApiError('The booking service is temporarily unavailable. Try again in a moment.',
        { status: res.status, code: 'network' });
    }
    throw new ApiError(data?.detail || 'Something went wrong. Try again.', {
      status: res.status, code: data?.code || 'error', field: data?.field || null,
    });
  }
  return data;
}

// --- Booking access keys -----------------------------------------------------
// A booking can only be read with its key. Keep keys per reference in this browser
// (the payment gateway sends the passenger back to the same browser).
const KEYS = 'kcq.bookingKeys';
function readKeys() {
  try { return JSON.parse(localStorage.getItem(KEYS)) || {}; } catch { return {}; }
}
export function saveBookingKey(reference, key) {
  const keys = readKeys();
  keys[reference.toUpperCase()] = key;
  localStorage.setItem(KEYS, JSON.stringify(keys));
}
export function getBookingKey(reference) {
  return reference ? readKeys()[reference.toUpperCase()] || null : null;
}

// --- Endpoints ---------------------------------------------------------------
export const api = {
  site: () => request('/site/'),
  searchTrips: ({ origin, destination, date }) => request('/trips/', { query: { origin, destination, date } }),
  trip: (id) => request(`/trips/${id}/`),
  seats: (id) => request(`/trips/${id}/seats/`),

  /** body: { trip_id, return_trip_id?, passengers: [{ name, age_group, seat?, return_seat? }],
   *          contact: { email, mobile }, agree_terms } → { booking, access_key } (key is saved for you) */
  createBooking: async (body) => {
    const data = await request('/bookings/', { method: 'POST', body });
    saveBookingKey(data.booking.reference, data.access_key);
    return data;
  },
  booking: (reference) => request(`/bookings/${reference}/`, { bookingKey: getBookingKey(reference) }),
  /** method: 'gcash' | 'paymaya' | 'card' → { checkout_url, booking } */
  pay: (reference, method) => request(`/bookings/${reference}/pay/`, { method: 'POST', body: { method }, bookingKey: getBookingKey(reference) }),
  cancelBooking: (reference) => request(`/bookings/${reference}/cancel/`, { method: 'POST', body: {}, bookingKey: getBookingKey(reference) }),
  /** kind: 'REBOOK' | 'REFUND' */
  requestChange: (reference, kind, message = '') => request(`/bookings/${reference}/requests/`, { method: 'POST', body: { kind, message }, bookingKey: getBookingKey(reference) }),
  /** Test gateway only. result: 'paid' | 'failed' */
  testPay: (reference, result) => request(`/bookings/${reference}/test-pay/`, { method: 'POST', body: { result }, bookingKey: getBookingKey(reference) }),
  /** Lookup by booking reference or ticket number, with the contact details used when booking. */
  lookupBooking: async (reference, contact) => {
    const data = await request('/bookings/lookup/', { method: 'POST', body: { reference, contact } });
    saveBookingKey(data.booking.reference, data.access_key);
    return data;
  },

  outlets: () => request('/outlets/'),
  faqs: () => request('/faqs/'),
  advisories: () => request('/advisories/'),
  advisory: (id) => request(`/advisories/${id}/`),
  page: (slug) => request(`/pages/${slug}/`), // 'terms' | 'refund' | 'privacy'
};
