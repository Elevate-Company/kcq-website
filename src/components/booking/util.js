/*
 * Helpers shared by the booking flow pages (Book, Pay, Booking, Find my booking, Test checkout).
 */
import { PAX_LABEL, PAX_TYPES, searchParams } from '../../lib/search';
import { formatDay, formatTime, routeLabel } from '../../lib/format';

/** YYYY-MM-DD of an ISO time in Philippine time. */
export function manilaDateKey(iso) {
  return new Date(iso).toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
}

/** { adult: 2, child: 1, ... } from a list of { age_group }. */
export function paxCounts(list = []) {
  const pax = Object.fromEntries(PAX_TYPES.map((t) => [t.code, 0]));
  for (const p of list) if (p.age_group in pax) pax[p.age_group] += 1;
  return pax;
}

export function sameCounts(a, b) {
  return PAX_TYPES.every((t) => (a?.[t.code] || 0) === (b?.[t.code] || 0));
}

/** Trip results URL for the same route and date(s) as these trips. */
export function searchUrl(trips, pax) {
  const out = trips?.[0];
  if (!out) return '/';
  const ret = trips[1];
  const p = searchParams({
    from: out.origin,
    to: out.destination,
    date: manilaDateKey(out.departure_time),
    returnDate: ret ? manilaDateKey(ret.departure_time) : '',
    pax,
  });
  return `/trips?${p}`;
}

export const LEG_LABEL = { OUT: 'Outbound', RET: 'Return' };

/** "Sat, Dec 13 · 8:30 AM" */
export function tripWhen(trip) {
  return `${formatDay(trip.departure_time)} · ${formatTime(trip.departure_time)}`;
}

export function tripRoute(trip) {
  return routeLabel(trip.origin, trip.destination);
}

/** Fare table from site.fares: { adult: { price, discount, label, note }, ... } */
export function fareTable(site) {
  return Object.fromEntries((site?.fares?.types || []).map((t) => [t.code, t]));
}

/** Second line of a price row: "Adult · regular fare", "Senior citizen · 20% off −₱80.00", "Infant · free". */
export function fareNote(code, fare, base, pesoFn) {
  const label = PAX_LABEL[code] || fare?.label || code;
  if (!fare) return label;
  const price = Number(fare.price);
  const discount = Number(fare.discount);
  if (!discount) return `${label} · regular fare`;
  if (!price) return `${label} · free`;
  const pct = Number(base) ? Math.round((discount / Number(base)) * 100) : null;
  return `${label} · ${pct ? `${pct}% off ` : ''}−${pesoFn(discount)}`;
}

/** Same rules as the server: "+63 917…", "917…" and "0917 123 4567" all become "09171234567". */
export function normalizeMobile(value) {
  let digits = String(value || '').replace(/\D/g, '');
  if (digits.startsWith('63')) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith('9') && digits.length === 10) digits = `0${digits}`;
  return digits;
}

export const isValidMobile = (value) => /^09\d{9}$/.test(normalizeMobile(value));
export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());

/** "09171234567" → "0917 123 4567" */
export function formatMobile(value) {
  const d = normalizeMobile(value);
  return /^09\d{9}$/.test(d) ? `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7)}` : String(value || '');
}

/** 899 → "14:59" */
export function mmss(seconds) {
  const s = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const methodLabel = (site, code) =>
  site?.booking?.methods?.find((m) => m.code === code)?.label ||
  ({ gcash: 'GCash', paymaya: 'Maya', card: 'Credit/debit card', qrph: 'QR Ph' }[code] || '');

/** aria-describedby from optional ids. */
export const describedBy = (...ids) => ids.filter(Boolean).join(' ') || undefined;
