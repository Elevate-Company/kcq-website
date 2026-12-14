import { useRef, useState } from 'react';
import { ArrowRight, ChevronUp, CircleAlert, UserRound } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import PriceSummary from '../components/booking/PriceSummary';
import SeatPicker, { SeatLegend } from '../components/booking/SeatPicker';
import { fareNote, fareTable, isValidMobile, paxCounts, searchUrl, tripRoute } from '../components/booking/util';
import { EmptyState, ErrorState, ICON, PageBand, Skeleton, Stepper } from '../components/ui';
import { api } from '../lib/api';
import { peso } from '../lib/format';
import { PAX_TYPES, paxList, paxProblem, readPax } from '../lib/search';
import { useLoad, useSite, useTitle } from '../lib/site';

export default function Book() {
  useTitle('Passenger details');
  const [params] = useSearchParams();
  const pax = readPax(params);
  const out = params.get('out') || '';
  const ret = params.get('ret') || '';
  if (!/^\d+$/.test(out) || (ret && !/^\d+$/.test(ret)) || paxProblem(pax)) {
    return <div className="container page-body"><EmptyState icon={UserRound} title="Choose your trip first">
      <Link className="btn btn-primary" to="/">Search trips</Link>
    </EmptyState></div>;
  }
  return <Details key={params.toString()} ids={ret ? [out, ret] : [out]} pax={pax} />;
}

function Details({ ids, pax }) {
  const { site, loading: siteLoading, error: siteError } = useSite();
  const { data: trips, loading, error, reload } = useLoad(() => Promise.all(ids.map(api.trip)), ids);
  return (
    <>
      <PageBand icon={UserRound} title="Passenger details" subtitle="Enter the names and contact details for your booking." />
      <div className="container page-body">
        <Stepper current={2} />
        {error || siteError ? <ErrorState error={error || siteError} onRetry={siteError ? () => window.location.reload() : reload} />
          : loading || siteLoading ? <Skeleton height={250} />
            : site.booking.gateway === 'none' ? <EmptyState title="Online booking is unavailable" text="Buy tickets at a port or ticket outlet."><Link className="btn btn-primary" to="/outlets">Find an outlet</Link></EmptyState>
              : trips.some((trip) => trip.state !== 'available') ? <EmptyState title="This trip can no longer be booked"><Link className="btn btn-primary" to={searchUrl(trips, pax)}>Find another trip</Link></EmptyState>
                : <PassengerForm trips={trips} pax={pax} site={site} />}
      </div>
    </>
  );
}

function PassengerForm({ trips, pax, site }) {
  const navigate = useNavigate();
  const dialog = useRef(null);
  const pending = useRef(false);
  const [passengers, setPassengers] = useState(() => paxList(pax).map((person) => ({ ...person, name: '' })));
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const [seatVersion, setSeatVersion] = useState(0);

  const fares = fareTable(site);
  const lines = passengers.map((p, i) => ({
    key: i, name: p.name.trim() || `Passenger ${i + 1}`, amount: Number(fares[p.age_group].price),
    sub: fareNote(p.age_group, fares[p.age_group], site.fares.base, peso),
  }));
  const total = lines.reduce((sum, line) => sum + line.amount, 0) * trips.length;
  const names = passengers.map(({ name }, i) => name.trim() || `Passenger ${i + 1}`);

  function edit(index, values) {
    setPassengers((current) => current.map((p, i) => i === index ? { ...p, ...values } : p));
  }
  function chooseSeat(key, index, seat) {
    setPassengers((current) => current.map((p, i) => {
      if (i === index) return { ...p, [key]: p[key] === seat ? null : seat };
      return p[key] === seat ? { ...p, [key]: null } : p;
    }));
  }
  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const issue = paxProblem(paxCounts(passengers));
    if (issue || !isValidMobile(mobile)) {
      setProblem({ message: issue || 'Enter a Philippine mobile number, like 0917 123 4567.' });
      return;
    }
    pending.current = true;
    setBusy(true);
    setProblem(null);
    try {
      const { booking } = await api.createBooking({
        trip_id: trips[0].id,
        return_trip_id: trips[1]?.id,
        passengers,
        contact: { email, mobile },
        agree_terms: terms && privacy,
      });
      navigate(`/booking/${booking.reference}/pay`, { replace: true });
    } catch (error) {
      setProblem(error);
      if (error.code === 'seat_taken') {
        setPassengers((current) => current.map((p) => ({ ...p, seat: null, return_seat: null })));
        setSeatVersion((current) => current + 1);
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }
  const summary = { trips, lines, total };
  const changeTrip = <Link to={searchUrl(trips, paxCounts(passengers))}>Change trip</Link>;
  return (
    <form className="booking-grid" onSubmit={submit}>
      <div className="stack booking-fields">
        {passengers.map((p, i) => (
          <section className="card card-pad stack" key={i}>
            <h2>Passenger {i + 1}</h2>
            <div className="form-grid">
              <label className="field"><span className="field-label">Full name</span>
                <input className="input" aria-label={`Passenger ${i + 1} full name`} autoComplete={i === 0 ? 'name' : 'off'}
                  required maxLength={100} value={p.name} onChange={(event) => edit(i, { name: event.target.value })} />
              </label>
              <label className="field"><span className="field-label">Passenger type</span>
                <select className="select" value={p.age_group} onChange={(event) => edit(i, { age_group: event.target.value })}>
                  {PAX_TYPES.map((type) => <option key={type.code} value={type.code}>{type.label}</option>)}
                </select>
              </label>
            </div>
            {['senior', 'student'].includes(p.age_group) && <p className="field-help">Bring a valid {p.age_group === 'senior' ? 'senior citizen' : 'student'} ID to boarding to keep the discount.</p>}
          </section>
        ))}
        <section className="card card-pad stack">
          <h2>Contact details</h2>
          <div className="form-grid">
            <label className="field"><span className="field-label">Email</span>
              <input className="input" type="email" required maxLength={254} autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              <span className="field-help">Your e-tickets will be sent here.</span>
            </label>
            <label className="field"><span className="field-label">Mobile number</span>
              <input className="input" type="tel" required maxLength={24} autoComplete="tel" placeholder="+63 917 123 4567" value={mobile} onChange={(event) => setMobile(event.target.value)} />
            </label>
          </div>
        </section>
        <details className="card card-pad booking-seats">
          <summary><strong>Choose seats</strong><small>Optional · unselected seats are assigned automatically</small></summary>
          <div className="stack">
            {trips.map((trip, i) => {
              const key = i ? 'return_seat' : 'seat';
              return <SeatSelection key={trip.id} trip={trip} names={names} picks={passengers.map((p) => p[key])}
                version={seatVersion} onSeat={(index, seat) => chooseSeat(key, index, seat)} />;
            })}
          </div>
        </details>
        <div className="card card-pad stack">
          <label className="check"><input type="checkbox" required checked={terms} onChange={(event) => setTerms(event.target.checked)} />
            <span>I agree to the <Link to="/terms" target="_blank" rel="noopener">terms and conditions</Link> and <Link to="/refund-policy" target="_blank" rel="noopener">refund policy</Link>.</span>
          </label>
          <label className="check"><input type="checkbox" required checked={privacy} onChange={(event) => setPrivacy(event.target.checked)} />
            <span>I have read the <Link to="/privacy" target="_blank" rel="noopener">privacy notice</Link>.</span>
          </label>
        </div>
        {problem && <div className="alert alert-danger" role="alert"><CircleAlert {...ICON} />
          <span>{problem.message} {problem.code?.startsWith('trip_') && changeTrip}</span></div>}
        <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>{busy ? 'Holding seats…' : 'Continue to payment'} <ArrowRight {...ICON} /></button>
      </div>
      <aside className="card card-pad price-sidebar"><PriceSummary {...summary} tripAction={changeTrip} /></aside>
      <div className="price-bottom no-print">
        <button className="btn btn-ghost" type="button" onClick={() => dialog.current.showModal()}><span>Total <strong>{peso(total)}</strong></span><ChevronUp {...ICON} /></button>
      </div>
      <dialog className="price-dialog" ref={dialog} aria-labelledby="price-dialog-title">
        <PriceSummary {...summary} headingId="price-dialog-title" tripAction={changeTrip}>
          <button className="btn btn-outline btn-block" type="button" onClick={() => dialog.current.close()}>Close summary</button>
        </PriceSummary>
      </dialog>
    </form>
  );
}

function SeatSelection({ trip, names, picks, onSeat, version }) {
  const [index, setIndex] = useState(0);
  const { data, loading, error, reload } = useLoad(() => api.seats(trip.id), [trip.id, version]);
  return (
    <section className="stack">
      <h3>{tripRoute(trip)}</h3>
      <label className="field seat-passenger"><span className="field-label">Select a passenger</span>
        <select className="select" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
          {names.map((name, i) => <option key={i} value={i}>{name}{picks[i] && ` · Seat ${picks[i]}`}</option>)}
        </select>
      </label>
      {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={150} />
        : <><SeatLegend /><SeatPicker label={tripRoute(trip)} seats={data.seats} taken={data.taken} names={names} picks={picks}
          onSeat={(seat) => onSeat(index, seat)} /></>}
    </section>
  );
}
