import { useRef, useState } from 'react';
import { CircleAlert, Clock, CreditCard, LockKeyhole, QrCode, Wallet } from 'lucide-react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookingSummary } from '../components/booking/TripSummary';
import { StateCard, useCountdown } from '../components/booking/bits';
import { mmss, paxCounts, searchUrl } from '../components/booking/util';
import { ErrorState, ICON, PageBand, Skeleton, Stepper } from '../components/ui';
import { api } from '../lib/api';
import { peso } from '../lib/format';
import { useLoad, useSite, useTitle } from '../lib/site';

export default function Pay() {
  const { reference } = useParams();
  const { data, loading, error, reload } = useLoad(() => api.booking(reference), [reference]);
  useTitle('Review & payment');
  return (
    <>
      <PageBand icon={CreditCard} title="Review & payment" subtitle="Check your trip details and choose a payment method." />
      <div className="container page-body">
        <Stepper current={3} />
        {loading ? <Skeleton height={250} /> : error?.status === 404 ? (
          <StateCard icon={CircleAlert} title="Find your booking"><Link className="btn btn-primary" to="/find-booking">Find my booking</Link></StateCard>
        ) : error ? <ErrorState error={error} onRetry={reload} /> : !data.can_pay
          ? <Navigate to={`/booking/${reference}`} replace />
          : <PaymentForm key={reference} booking={data} reload={reload} />}
      </div>
    </>
  );
}

function PaymentForm({ booking, reload }) {
  const { site, loading: siteLoading, error: siteError } = useSite();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [method, setMethod] = useState(booking.payment_method);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(null);
  const pending = useRef(false);
  const left = useCountdown(booking.seconds_left, booking);
  const restart = searchUrl(booking.trips, paxCounts(booking.passengers));
  const expired = left === 0;
  const methods = site?.booking.methods || [];

  async function act(action) {
    if (pending.current) return;
    pending.current = true;
    setBusy(action);
    setError(null);
    try {
      if (action === 'pay') {
        const session = await api.pay(booking.reference, method);
        window.location.assign(session.checkout_url);
        return;
      }
      const result = await api.cancelBooking(booking.reference);
      navigate(result.status === 'CANCELLED' || result.status === 'EXPIRED' ? restart : `/booking/${booking.reference}`, { replace: true });
    } catch (failure) {
      if (['hold_expired', 'already_paid'].includes(failure.code)) reload();
      setError(failure);
    } finally {
      pending.current = false;
      setBusy('');
    }
  }

  if (expired) return <StateCard icon={Clock} title="Your seat hold expired" actions={<>
    <Link className="btn btn-primary" to={restart}>Search again</Link>
    <button className="btn btn-outline" type="button" onClick={reload}>Check booking status</button>
  </>}><p>If you made a payment, check its status before booking again.</p></StateCard>;

  return (
    <>
      <div className="alert alert-warning hold-banner"><Clock {...ICON} /><span>Seats held for <strong className="tnum">{mmss(left)}</strong></span></div>
      {params.get('payment') === 'cancelled' && <div className="alert alert-warning" role="status"><CircleAlert {...ICON} />
        <span><strong>Payment was not completed.</strong> Try again while your seats are still held.</span></div>}
      <div className="booking-grid">
        <div className="card card-pad stack payment-card">
          <h2>Payment method</h2>
          {site?.booking.paymongo_test_mode && <p className="alert alert-info">PayMongo sandbox. Use the simulator for QR Ph. Scanning the QR with a payment app can charge real money.</p>}
          {siteLoading && <Skeleton height={80} />}
          {siteError && <ErrorState error={siteError} onRetry={() => window.location.reload()} />}
          {site?.booking.gateway === 'none' ? <div className="alert alert-warning">Online payments are unavailable.</div> : <>
            <fieldset className="stack method-options">
              <legend className="sr-only">Choose how to pay</legend>
              {methods.map(({ code, label }) => {
                const Icon = { card: CreditCard, qrph: QrCode }[code] || Wallet;
                return <label className="method-card" key={code}><Icon {...ICON} /> <span>{label}</span>
                  <input type="radio" name="payment-method" value={code} checked={method === code} onChange={() => setMethod(code)} disabled={Boolean(busy)} />
                </label>;
              })}
            </fieldset>
            <p className="field-help"><LockKeyhole size={14} aria-hidden="true" /> You’ll be redirected to complete payment securely.</p>
            <button className="btn btn-primary btn-lg" type="button" disabled={!methods.some(({ code }) => code === method) || Boolean(busy)} onClick={() => act('pay')}>
              {busy === 'pay' ? 'Redirecting…' : `Pay ${peso(booking.total_amount)}`}
            </button>
          </>}
          <button className="btn btn-outline" type="button" onClick={() => act('cancel')} disabled={Boolean(busy)}>{busy === 'cancel' ? 'Releasing seats…' : 'Cancel hold and start again'}</button>
          {error && <p className="alert alert-danger" role="alert">{error.message}</p>}
        </div>
        <BookingSummary booking={booking} showTotal />
      </div>
    </>
  );
}
