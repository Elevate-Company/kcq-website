import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Copy, Download, LoaderCircle, Ticket } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { StateCard, Toast, useToast } from '../components/booking/bits';
import { BookingSummary } from '../components/booking/TripSummary';
import { LEG_LABEL, paxCounts, searchUrl, tripRoute } from '../components/booking/util';
import { BookingBadge, ErrorState, ICON, PageBand, Skeleton, Stepper, TicketBadge } from '../components/ui';
import { api } from '../lib/api';
import { formatDate, formatTime } from '../lib/format';
import { useLoad, useSite, useTitle } from '../lib/site';

export default function Booking() {
  const { reference } = useParams();
  const [params] = useSearchParams();
  return <BookingView key={reference} reference={reference} checking={params.get('payment') === 'done'} />;
}

function BookingView({ reference, checking }) {
  useTitle('Your booking');
  const { data, loading, error, reload } = useLoad(() => api.booking(reference), [reference]);
  return (
    <>
      <PageBand icon={Ticket} title="Your booking" subtitle={reference.toUpperCase()} />
      <div className="container page-body">
        {loading ? <Skeleton height={260} /> : error?.status === 404 ? (
          <StateCard icon={Ticket} title="Find your booking" actions={<Link className="btn btn-primary" to={`/find-booking?ref=${encodeURIComponent(reference)}`}>Find my booking</Link>}>
            <p>Enter the email or mobile number used to book.</p>
          </StateCard>
        ) : error ? <ErrorState error={error} onRetry={reload} /> : <BookingStatus initial={data} checking={checking} reload={reload} />}
      </div>
    </>
  );
}

function BookingStatus({ initial, checking, reload }) {
  const [latest, setLatest] = useState(initial);
  const [polling, setPolling] = useState(false);
  const [toast, show] = useToast();
  const [pdfBusy, setPdfBusy] = useState(false);
  const ticketGrid = useRef(null);
  const booking = latest;
  const { site } = useSite();
  const reference = initial.reference;

  useEffect(() => {
    setLatest(initial);
    if (!checking || !['PENDING_PAYMENT', 'EXPIRED'].includes(initial.status)) return undefined;
    let active = true;
    let timer;
    const deadline = Date.now() + 60_000;
    setPolling(true);

    async function check() {
      try {
        const next = await api.booking(reference);
        if (!active) return;
        setLatest(next);
        if (!['PENDING_PAYMENT', 'EXPIRED'].includes(next.status)) {
          setPolling(false);
          return;
        }
      } catch {
        // Transient network failures can recover on the next status check.
      }
      if (!active) return;
      if (Date.now() < deadline) timer = setTimeout(check, 2500);
      else setPolling(false);
    }
    timer = setTimeout(check, 2500);
    return () => { active = false; clearTimeout(timer); };
  }, [initial, checking, reference]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(reference);
      show('Booking reference copied.', 'success');
    } catch { show(`Booking reference: ${reference}`); }
  }

  async function download() {
    setPdfBusy(true);
    try {
      const { downloadTickets } = await import('../lib/ticketPdf');
      downloadTickets(booking, [...ticketGrid.current.querySelectorAll('canvas')]);
    } catch {
      show('The PDF could not be prepared. Try again.');
    } finally { setPdfBusy(false); }
  }

  const paid = booking.status === 'CONFIRMED';
  const restart = searchUrl(booking.trips, paxCounts(booking.passengers));

  if (polling && ['PENDING_PAYMENT', 'EXPIRED'].includes(booking.status)) return (
    <StateCard icon={LoaderCircle} spin tone="info" title="Checking your payment" live="polite">
      <p>Keep this page open while we check for confirmation. Your booking reference is <strong>{reference}</strong>.</p>
    </StateCard>
  );

  return (
    <>
      {paid && <div className="no-print"><Stepper current={4} /></div>}
      <section className="card card-pad booking-heading">
        {paid && <span className="feature-icon is-success"><CheckCircle2 size={25} aria-hidden="true" /></span>}
        <div>
          <h2>{paid ? 'Booking confirmed' : booking.status === 'NEEDS_ATTENTION' ? 'Payment received' : 'Booking status'}</h2>
          <div className="row reference"><strong>{reference}</strong><button className="btn btn-icon btn-ghost no-print" type="button" onClick={copy} aria-label="Copy booking reference"><Copy {...ICON} /></button></div>
          {paid && <p className="muted">E-ticket email: {booking.contact.email}</p>}
        </div>
        <BookingBadge booking={booking} />
      </section>
      {booking.suspension && <ChangeRequests booking={booking} onUpdate={setLatest} />}
      {!paid && <section className="card card-pad stack">
        <h2>{booking.can_pay ? 'Complete your payment' : booking.status === 'NEEDS_ATTENTION' ? 'Your booking is under review' : booking.status === 'CANCELLED' ? 'This booking was cancelled' : 'Your seat hold expired'}</h2>
        {booking.status === 'NEEDS_ATTENTION' && <p>Contact support with your booking reference so our team can help.</p>}
        {checking && booking.can_pay && <p>We haven’t received payment confirmation yet. If you already paid, check the status again before retrying.</p>}
        <div className="actions">
          {booking.can_pay && <Link className="btn btn-primary" to={`/booking/${reference}/pay`}>Continue to payment</Link>}
          {booking.status === 'NEEDS_ATTENTION' && <Link className="btn btn-primary" to="/contact">Contact support</Link>}
          {['CANCELLED', 'EXPIRED'].includes(booking.status) && <Link className="btn btn-primary" to={restart}>Search trips</Link>}
          {booking.status !== 'CANCELLED' && <button type="button" className="btn btn-outline" onClick={reload}><Clock {...ICON} /> Check status</button>}
        </div>
      </section>}
      {booking.tickets.length > 0 && <section className="stack" aria-labelledby="ticket-heading">
        <div className="result-summary"><h2 className="section-title" id="ticket-heading">E-tickets</h2>
          <button className="btn btn-outline no-print" type="button" disabled={pdfBusy} onClick={download}><Download {...ICON} /> {pdfBusy ? 'Preparing PDF…' : 'Download PDF'}</button></div>
        <div className="ticket-grid" ref={ticketGrid}>
          {booking.tickets.map((ticket) => <TicketCard key={ticket.ticket_number} ticket={ticket} round={booking.trips.length > 1} />)}
        </div>
        <div className="alert alert-info"><Ticket {...ICON} /><p>Arrive 30 minutes early and bring a valid ID. {site?.baggage && `Your fare includes ${site.baggage.free_kg} kg of baggage.`}</p></div>
      </section>}
      <BookingSummary booking={booking} showTotal />
      <Toast toast={toast} />
    </>
  );
}

function TicketCard({ ticket, round }) {
  return (
    <article className="card card-pad eticket">
      <div className="result-summary"><span className="muted">{round ? LEG_LABEL[ticket.leg] : 'KCQ Express'}</span><TicketBadge status={ticket.boarding_status} /></div>
      <div className="ticket-qr" role="img" aria-label={`QR code for ticket ${ticket.ticket_number}`}>
        <QRCodeCanvas value={ticket.ticket_number} size={180} marginSize={4} />
      </div>
      <div className="stack">
        <div><h3>{ticket.passenger_name}</h3><p className="muted">{ticket.ticket_number}</p></div>
        <div><strong>{tripRoute(ticket.trip)}</strong><p>{formatDate(ticket.trip.departure_time)} · {formatTime(ticket.trip.departure_time)}</p></div>
        <p>Seat <strong>{ticket.seat_number}</strong> · {ticket.type_label}</p>
      </div>
    </article>
  );
}

function ChangeRequests({ booking, onUpdate }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(null);
  const requested = (kind) => booking.requests.some((request) => request.kind === kind && request.status === 'OPEN');
  async function send(kind) {
    setBusy(kind);
    setError(null);
    try { onUpdate(await api.requestChange(booking.reference, kind)); }
    catch (failure) { setError(failure); }
    finally { setBusy(''); }
  }
  return (
    <section className="card card-pad stack no-print">
      <div className="alert alert-danger"><AlertTriangle {...ICON} /><div><strong>{booking.suspension.title}</strong><p>{booking.suspension.summary}</p></div></div>
      <Link to={`/advisories/${booking.suspension.advisory_id}`}>View travel advisory</Link>
      <div className="actions">
        {[['REBOOK', 'Request free rebooking'], ['REFUND', 'Request a refund']].map(([kind, label]) => (
          <button key={kind} type="button" className="btn btn-outline" disabled={Boolean(busy) || requested(kind)} onClick={() => send(kind)}>
            {requested(kind) ? (kind === 'REFUND' ? 'Refund requested' : 'Rebooking requested') : busy === kind ? 'Sending…' : label}
          </button>
        ))}
      </div>
      {error && <p className="field-error" role="alert">{error.message}</p>}
    </section>
  );
}
