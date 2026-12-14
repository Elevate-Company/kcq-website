/*
 * Price summary for Passenger details: the trip(s), each passenger's fare and
 * discount (per trip), and the total. Rendered in the desktop sidebar and in the
 * mobile bottom sheet.
 *   lines: [{ key, name, sub, amount }]   amount = number or null while fares load
 */
import { peso } from '../../lib/format';
import { Skeleton } from '../ui';
import { TripLegs } from './TripSummary';

export function PriceLines({ lines }) {
  return (
    <ul className="bk-paxlines">
      {lines.map((l) => (
        <li key={l.key} className="bk-line">
          <span className="bk-line-text">
            <span className="bk-line-name">{l.name}</span>
            <span className="bk-line-sub">{l.sub}</span>
          </span>
          <span className="bk-line-amt">{l.amount == null ? <Skeleton width={64} height={14} /> : peso(l.amount)}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PriceSummary({ trips, lines, total, headingId, children, tripAction }) {
  const round = trips.length > 1;
  return (
    <div className="bk-summary">
      <h2 id={headingId} className="bk-sum-title">Price summary</h2>
      <TripLegs trips={trips} action={tripAction} />
      <PriceLines lines={lines} />
      {round && <p className="bk-fine">Fares shown per trip. The total covers both trips (×2).</p>}
      <div className="bk-total">
        <span className="bk-total-label">Total</span>
        <span className="bk-total-amt">{total == null ? <Skeleton width={120} height={28} /> : peso(total)}</span>
      </div>
      {children}
    </div>
  );
}
