/*
 * Small shared pieces. Classes live in src/styles/base.css.
 */
import { AlertTriangle, Check, CloudLightning, Info, RefreshCw, TriangleAlert } from 'lucide-react';

export const ICON = { size: 18, strokeWidth: 1.75, 'aria-hidden': true };

/** Inner-page header band: large line icon, title, one-line subtitle. */
export function PageBand({ icon: Icon, title, subtitle, children }) {
  return (
    <div className="page-band">
      <div className="container page-band-inner">
        {Icon && (
          <span className="page-band-icon" aria-hidden="true">
            <Icon size={28} strokeWidth={1.5} />
          </span>
        )}
        <div style={{ minWidth: 0, flex: 1 }}>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, children, className = '' }) {
  return (
    <div className={`empty-state ${className}`}>
      {Icon && (
        <span className="empty-state-icon" aria-hidden="true">
          <Icon size={26} strokeWidth={1.75} />
        </span>
      )}
      <p className="empty-state-title">{title}</p>
      {text && <p className="empty-state-text">{text}</p>}
      {children && <div className="empty-state-actions">{children}</div>}
    </div>
  );
}

/** Load failure with a retry button. */
export function ErrorState({ error, onRetry, title = 'We couldn’t load this' }) {
  return (
    <EmptyState icon={TriangleAlert} title={title} text={error?.message || 'Something went wrong.'}>
      {onRetry && (
        <button type="button" className="btn btn-outline" onClick={onRetry}>
          <RefreshCw {...ICON} /> Try again
        </button>
      )}
    </EmptyState>
  );
}

export function Skeleton({ width = '100%', height = 16, style, className = '' }) {
  return <span className={`skeleton ${className}`} aria-hidden="true" style={{ width, height, ...style }} />;
}

// --- Status badges (one mapping, used everywhere) ---------------------------

const BOOKING_BADGE = {
  CONFIRMED: ['badge-success', 'Confirmed'],
  PENDING_PAYMENT: ['badge-warning', 'Pending payment'],
  EXPIRED: ['badge-danger', 'Hold expired'],
  CANCELLED: ['badge-danger', 'Cancelled'],
  NEEDS_ATTENTION: ['badge-warning', 'Paid · being reviewed'],
  USED: ['', 'Used'],
};

/** Booking status. Pass the whole booking so "Used" and suspensions show. */
export function BookingBadge({ booking }) {
  if (booking?.suspension) {
    return (
      <span className="badge badge-danger">
        <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" /> Trip suspended
      </span>
    );
  }
  const key = booking?.used ? 'USED' : booking?.status;
  const [cls, label] = BOOKING_BADGE[key] || ['', key || '—'];
  return <span className={`badge badge-dot ${cls}`}>{label}</span>;
}

/** Ticket boarding status from the staff app: NOT_BOARDED | BOARDED | CANCELLED */
export function TicketBadge({ status }) {
  if (status === 'BOARDED') return <span className="badge">Used</span>;
  if (status === 'CANCELLED') return <span className="badge badge-danger">Cancelled</span>;
  return <span className="badge badge-success badge-dot">Confirmed</span>;
}

/** Seats left on a trip: "12 seats left" neutral, "Only 3 left" warning, "Sold out" danger. */
export function SeatsBadge({ left }) {
  if (left <= 0) return <span className="badge badge-danger">Sold out</span>;
  if (left <= 5) return <span className="badge badge-warning">Only {left} left</span>;
  return <span className="badge">{left} seats left</span>;
}

const ADVISORY = {
  SUSPENDED: { cls: 'badge-danger', label: 'Suspended', icon: CloudLightning, strip: 'is-danger' },
  DELAYED: { cls: 'badge-warning', label: 'Delayed', icon: AlertTriangle, strip: 'is-warning' },
  INFO: { cls: 'badge-primary', label: 'Info', icon: Info, strip: 'is-info' },
};
export const advisoryStyle = (severity) => ADVISORY[severity] || ADVISORY.INFO;

export function AdvisoryBadge({ severity }) {
  const a = advisoryStyle(severity);
  const Icon = a.icon;
  return (
    <span className={`badge ${a.cls}`}>
      <Icon size={14} strokeWidth={2} aria-hidden="true" /> {a.label}
    </span>
  );
}

/** Booking flow stepper: Trip · Passengers · Payment · E-ticket. current = 1..4 */
const STEPS = ['Trip', 'Passengers', 'Payment', 'E-ticket'];
export function Stepper({ current }) {
  return (
    <ol className="stepper" aria-label="Booking steps">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const isCurrent = n === current;
        return (
          <li key={label} className={`${done ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`} aria-current={isCurrent ? 'step' : undefined}>
            <span className="stepper-dot" aria-hidden="true">
              {done ? <Check size={16} strokeWidth={2.25} /> : n}
            </span>
            <span className="stepper-label">
              {label}
              {done && <span className="sr-only"> (done)</span>}
            </span>
            {n < STEPS.length && <span className="stepper-line" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
