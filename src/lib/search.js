/*
 * Trip search state lives in the URL so results can be shared and the back
 * button works. Used by the booking box (Home), Trip results and Passenger details.
 *
 *   /trips?from=Camotes&to=Ormoc&date=2026-12-13[&return=2026-12-15]&adult=1&child=0&infant=0&senior=0&student=0
 *   Round trip, after choosing the outbound trip:   ...same params...&out=<outboundTripId>
 *   Passenger details:   /book?out=<tripId>[&ret=<returnTripId>]&adult=1&child=0&infant=0&senior=0&student=0
 */
export const PAX_TYPES = [
  { code: 'adult', label: 'Adult', note: 'Regular fare' },
  { code: 'child', label: 'Child', note: '4–10 years · 50% off' },
  { code: 'infant', label: 'Infant', note: '1–3 years · free' },
  { code: 'senior', label: 'Senior citizen', note: '20% off · ID at boarding' },
  { code: 'student', label: 'Student', note: '20% off · ID at boarding' },
];
export const PAX_LABEL = Object.fromEntries(PAX_TYPES.map((t) => [t.code, t.label]));

const clampCount = (v) => Math.max(0, Math.min(10, parseInt(v, 10) || 0));

/** Passenger counts from URLSearchParams. At least 1 adult when nothing is set. */
export function readPax(params) {
  const pax = Object.fromEntries(PAX_TYPES.map((t) => [t.code, clampCount(params.get(t.code))]));
  if (!Object.values(pax).some(Boolean)) pax.adult = 1;
  return pax;
}

export function paxTotal(pax) {
  return Object.values(pax).reduce((a, b) => a + b, 0);
}

/** "2 adults, 1 child" */
export function paxSummary(pax) {
  const plural = { adult: 'adults', child: 'children', infant: 'infants', senior: 'seniors', student: 'students' };
  const single = { adult: 'adult', child: 'child', infant: 'infant', senior: 'senior', student: 'student' };
  return PAX_TYPES.filter((t) => pax[t.code])
    .map((t) => `${pax[t.code]} ${pax[t.code] === 1 ? single[t.code] : plural[t.code]}`)
    .join(', ');
}

/** [{ age_group: 'adult' }, { age_group: 'adult' }, { age_group: 'child' }] in PAX_TYPES order */
export function paxList(pax) {
  return PAX_TYPES.flatMap((t) => Array.from({ length: pax[t.code] || 0 }, () => ({ age_group: t.code })));
}

/** Children and infants must travel with an adult, student or senior citizen. */
export function paxProblem(pax) {
  const total = paxTotal(pax);
  if (total === 0) return 'Add at least one passenger.';
  if (total > 10) return 'Book up to 10 passengers at a time.';
  if (!(pax.adult + pax.senior + pax.student)) return 'Children and infants must travel with an adult, student or senior citizen.';
  return null;
}

/** Read the whole search from URLSearchParams. */
export function readSearch(params) {
  return {
    from: params.get('from') || '',
    to: params.get('to') || '',
    date: params.get('date') || '',
    returnDate: params.get('return') || '',
    out: params.get('out') || '',
    pax: readPax(params),
  };
}

/** Build URLSearchParams from { from, to, date, returnDate?, out?, pax }. */
export function searchParams({ from, to, date, returnDate, out, pax }) {
  const p = new URLSearchParams({ from, to, date });
  if (returnDate) p.set('return', returnDate);
  if (out) p.set('out', out);
  for (const t of PAX_TYPES) p.set(t.code, String(pax?.[t.code] || 0));
  return p;
}

/** /book URL for the chosen trip(s). */
export function bookUrl({ outId, retId, pax }) {
  const p = new URLSearchParams({ out: String(outId) });
  if (retId) p.set('ret', String(retId));
  for (const t of PAX_TYPES) p.set(t.code, String(pax?.[t.code] || 0));
  return `/book?${p}`;
}
