/*
 * Display helpers. Every date and time shows in Philippine time (Asia/Manila),
 * whatever the visitor's phone is set to.
 *   peso('1040')                 → "₱1,040.00"
 *   formatDay(iso)               → "Sat, Dec 13"
 *   formatDate(iso)              → "Sat, Dec 13, 2026"
 *   formatTime(iso)              → "8:30 AM"
 *   formatDayTime(iso)           → "Sat, Dec 13 · 8:30 AM"
 *   formatDuration(150)          → "2h 30m"
 *   manilaToday()                → "2026-12-12"   (YYYY-MM-DD in Manila)
 *   addDays('2026-12-12', 3)     → "2026-12-15"
 *   formatDateKey('2026-12-13')  → "Sun, Dec 13"  (for YYYY-MM-DD values)
 *   routeLabel(a, b)             → "Camotes → Ormoc"
 */
const TZ = 'Asia/Manila';

export function peso(value) {
  const n = Number(value || 0);
  return '₱' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const toDate = (v) => (v instanceof Date ? v : new Date(v));

export function formatDay(iso) {
  return toDate(iso).toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric' });
}
export function formatDate(iso) {
  return toDate(iso).toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
}
export function formatTime(iso) {
  return toDate(iso).toLocaleTimeString('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
}
export function formatDayTime(iso) {
  return `${formatDay(iso)} · ${formatTime(iso)}`;
}
export function formatDuration(minutes) {
  const m = Math.max(0, Math.round(Number(minutes) || 0));
  const h = Math.floor(m / 60);
  return h ? `${h}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`;
}

/** Today's date in Manila as YYYY-MM-DD. */
export function manilaToday() {
  return new Date().toLocaleDateString('en-CA', { timeZone: TZ });
}
/** YYYY-MM-DD + n days (calendar arithmetic, no time zone involved). */
export function addDays(dateKey, n) {
  const d = new Date(`${dateKey}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
/** Label for a YYYY-MM-DD value, e.g. "Sun, Dec 13". */
export function formatDateKey(dateKey, opts = {}) {
  const d = new Date(`${dateKey}T12:00:00+08:00`);
  return d.toLocaleDateString('en-US', { timeZone: TZ, weekday: 'short', month: 'short', day: 'numeric', ...opts });
}

export function routeLabel(origin, destination) {
  return `${origin} → ${destination}`;
}

/** Google Maps search link for an address (used when no map URL is set in admin). */
export function mapsUrl(address) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}
/** tel: link from a display phone number like "(053) 000 0000". */
export function telHref(phone) {
  return `tel:${String(phone).replace(/[^\d+]/g, '')}`;
}
