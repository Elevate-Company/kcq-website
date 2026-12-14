/*
 * Read-only trip and booking summaries for the booking flow.
 *   <TripLegs trips={[out, ret]} />                 legs as used in price summaries
 *   <BookingSummary booking={b} action={<button/>} /> trips, passengers with seats, contact
 */
import { Mail, Phone, Ship } from 'lucide-react';
import { formatDuration, peso } from '../../lib/format';
import { formatMobile, LEG_LABEL, tripRoute, tripWhen } from './util';

/** Legs with a small "Outbound/Return" (or "Trip") label. */
export function TripLegs({ trips, action }) {
  const round = trips.length > 1;
  return (
    <div className="bk-legs">
      {trips.map((t, i) => (
        <div key={t.id} className="bk-leg">
          <span className="bk-leg-label">{round ? (i === 0 ? LEG_LABEL.OUT : LEG_LABEL.RET) : 'Trip'}</span>
          <span className="bk-leg-route">{tripRoute(t)}</span>
          <span className="bk-leg-when">
            {tripWhen(t)} · {t.boat}
          </span>
        </div>
      ))}
      {action}
    </div>
  );
}

/** Legs with a ship icon (Review & payment, booking view). */
export function TripLines({ trips }) {
  const round = trips.length > 1;
  return (
    <ul className="bk-triplines">
      {trips.map((t, i) => (
        <li key={`${t.id}-${i}`}>
          <Ship size={20} strokeWidth={1.75} aria-hidden="true" />
          <span className="bk-tripline-text">
            <span className="bk-tripline-route">
              {round && <span className="bk-tripline-leg">{i === 0 ? LEG_LABEL.OUT : LEG_LABEL.RET} · </span>}
              {tripRoute(t)}
            </span>
            <span className="bk-tripline-when">
              {tripWhen(t)} · {t.boat} · {formatDuration(t.duration_minutes)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function seatText(p, round) {
  const out = p.seats?.OUT;
  const ret = p.seats?.RET;
  if (!round) return out ? `Seat ${out}` : '';
  return [out && `Seat ${out}`, ret && `return seat ${ret}`].filter(Boolean).join(' · ');
}

/** Booking summary card: trips, passengers (type, seats, fare per trip), contact, optional total. */
export function BookingSummary({ booking, title = 'Booking summary', action, showTotal = false, headingId }) {
  const round = booking.trips.length > 1;
  return (
    <section className="card card-pad bk-card" aria-labelledby={headingId}>
      <div className="bk-card-head">
        <h2 id={headingId} className="bk-card-title">{title}</h2>
        {action}
      </div>
      <TripLines trips={booking.trips} />
      <ul className="bk-paxlines">
        {booking.passengers.map((p) => (
          <li key={p.index} className="bk-line">
            <span className="bk-line-text">
              <span className="bk-line-name">{p.name}</span>
              <span className="bk-line-sub">
                {p.type_label}
                {seatText(p, round) && ` · ${seatText(p, round)}`}
              </span>
            </span>
            <span className="bk-line-amt">{peso(p.price)}</span>
          </li>
        ))}
      </ul>
      {round && <p className="bk-fine">Fares shown per trip. The total covers both trips.</p>}
      {showTotal && (
        <div className="bk-total">
          <span className="bk-total-label">{booking.status === 'CONFIRMED' || booking.status === 'NEEDS_ATTENTION' ? 'Total paid' : 'Total'}</span>
          <span className="bk-total-amt is-sm">{peso(booking.total_amount)}</span>
        </div>
      )}
      <div className="bk-contactline">
        <span>
          <Mail size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Email: </span>
          {booking.contact.email}
        </span>
        <span>
          <Phone size={16} strokeWidth={1.75} aria-hidden="true" />
          <span className="sr-only">Mobile: </span>
          {formatMobile(booking.contact.mobile)}
        </span>
      </div>
    </section>
  );
}
