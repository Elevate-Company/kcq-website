import { useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Ship } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, ICON, PageBand, SeatsBadge, Skeleton, Stepper } from '../components/ui';
import { api } from '../lib/api';
import { formatDateKey, formatDuration, formatTime, manilaToday, peso, routeLabel } from '../lib/format';
import { bookUrl, paxProblem, paxSummary, paxTotal, readSearch, searchParams } from '../lib/search';
import { useLoad, useSite, useTitle } from '../lib/site';

export default function Trips() {
  const [params] = useSearchParams();
  const search = readSearch(params);
  useTitle('Trip results');
  if (!search.from || !search.to || search.from === search.to || !search.date || paxProblem(search.pax)) {
    return <div className="container page-body"><EmptyState icon={Ship} title="Choose your route and travel date">
      <Link className="btn btn-primary" to="/">Search trips</Link>
    </EmptyState></div>;
  }
  return <Results key={params.toString()} search={search} />;
}

function Results({ search }) {
  const { site } = useSite();
  const { from, to, date, returnDate, out, pax } = search;
  const returning = Boolean(out && returnDate);
  const origin = returning ? to : from;
  const destination = returning ? from : to;
  const day = returning ? returnDate : date;
  const count = paxTotal(pax);
  const { data, loading, error, reload } = useLoad(async () => {
    const [result, outbound] = await Promise.all([
      api.searchTrips({ origin, destination, date: day }),
      returning ? api.trip(out) : null,
    ]);
    return { ...result, outbound };
  }, [origin, destination, day, out]);
  const dateStrip = useRef(null);
  useEffect(() => {
    const strip = dateStrip.current;
    const selected = strip?.querySelector('[aria-current="date"]');
    if (!selected || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollLeft += selected.getBoundingClientRect().left - strip.getBoundingClientRect().left
      - (strip.clientWidth - selected.offsetWidth) / 2;
  }, [data, loading]);
  const today = manilaToday();
  const earliest = returning && date > today ? date : today;
  const bookingOff = site?.booking.gateway === 'none';
  const allDeparted = data?.trips.length > 0 && data.trips.every((trip) => trip.state === 'departed');
  const modify = `/?${searchParams({ ...search, out: '' })}`;
  const changeDay = (value) => `/trips?${searchParams(returning
    ? { ...search, returnDate: value }
    : { ...search, date: value, returnDate: returnDate && returnDate < value ? value : returnDate })}`;
  return (
    <>
      <PageBand icon={Ship} title="Choose a trip" subtitle={returnDate ? `Step ${returning ? '2 of 2 · Return' : '1 of 2 · Outbound'}` : undefined} />
      <div className="container page-body">
        <Stepper current={1} />
        <div className="card card-pad result-summary">
          <div><h2>{routeLabel(origin, destination)}</h2><p className="muted">{formatDateKey(day)} · {paxSummary(pax)}</p></div>
          <Link className="btn btn-outline" to={modify}>Modify search</Link>
        </div>
        {returning && <Link className="result-back" to={`/trips?${searchParams({ ...search, out: '' })}`}><ArrowLeft {...ICON} /> Change outbound trip</Link>}
        {bookingOff && <div className="alert alert-info"><span>Online booking is off. Buy tickets at a port or <Link to="/outlets">ticket outlet</Link>.</span></div>}
        {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={180} /> : (
          <>
            <nav className="date-strip" aria-label="Travel dates" ref={dateStrip}>
              {data.dates.map((entry) => (
                <Link to={changeDay(entry.date)} key={entry.date} aria-current={entry.date === day ? 'date' : undefined}
                  className={entry.date < earliest ? 'date-past' : undefined}>
                  <strong>{formatDateKey(entry.date)}</strong>
                  <small>{dateAvailability(entry, earliest, bookingOff, site?.fares.base)}</small>
                </Link>
              ))}
            </nav>
            {allDeparted && (
              <div className="alert alert-info trip-next">
                <CalendarDays {...ICON} />
                <div><strong>All trips on {formatDateKey(day)} have departed.</strong>
                  {data.next_available && <p>Next departures are on {formatDateKey(data.next_available)}.</p>}
                </div>
                {data.next_available && <Link className="btn btn-outline" to={changeDay(data.next_available)}>View next departures</Link>}
              </div>
            )}
            {data.trips.length > 0 && <div className="stack">
              {data.trips.map((trip) => {
                const tooEarly = returning && new Date(trip.departure_time) <= new Date(data.outbound.arrival_time);
                const selectable = trip.state === 'available' && trip.seats_left >= count && !tooEarly && !bookingOff;
                const url = returnDate && !returning
                  ? `/trips?${searchParams({ ...search, out: trip.id })}`
                  : bookUrl({ outId: returning ? out : trip.id, retId: returning ? trip.id : null, pax });
                const outlet = bookingOff && trip.state === 'available' && trip.seats_left >= count && !tooEarly;
                return <TripCard key={trip.id} trip={trip} selectable={selectable} url={url} tooEarly={tooEarly} count={count} outlet={outlet} />;
              })}
            </div>}
            {data.trips.length === 0 && (
              <EmptyState icon={CalendarDays} title={`No trips on ${formatDateKey(day)}`}
                text={data.next_available ? `Next departures are on ${formatDateKey(data.next_available)}.` : 'Try another date or route.'}>
                {data.next_available && <Link className="btn btn-primary" to={changeDay(data.next_available)}>View next departures</Link>}
              </EmptyState>
            )}
          </>
        )}
      </div>
    </>
  );
}

function dateAvailability(entry, earliest, bookingOff, fare) {
  if (!entry.trips) return 'No trips';
  if (bookingOff && entry.date >= earliest) return `${entry.trips} ${entry.trips === 1 ? 'sailing' : 'sailings'}`;
  if (!entry.bookable || entry.date < earliest) return 'No online bookings';
  return fare ? `From ${peso(fare)}` : 'Trips available';
}

function TripCard({ trip, url, selectable, tooEarly, count, outlet }) {
  const states = { sold_out: 'Sold out', departed: 'Departed', closed: 'Online sales closed', suspended: 'Suspended' };
  const status = states[trip.state] || (tooEarly ? 'Before outbound arrival' : trip.seats_left < count ? 'Too few seats' : '');
  return (
    <article className="card card-pad trip-card">
      <div className="trip-timing">
        <div><strong>{formatTime(trip.departure_time)}</strong><span>{trip.origin}</span></div>
        <span className="trip-duration"><small>{formatDuration(trip.duration_minutes)}</small><ArrowRight {...ICON} /></span>
        <div><strong>{formatTime(trip.arrival_time)}</strong><span>{trip.destination}</span></div>
      </div>
      <div className="trip-meta">
        <span className="row"><Ship {...ICON} /> {trip.boat}</span>
        {status ? <span className={`badge ${['suspended', 'sold_out'].includes(trip.state) ? 'badge-danger' : ''}`}>{status}</span>
          : <SeatsBadge left={trip.seats_left} />}
        {trip.advisory && <Link to={`/advisories/${trip.advisory.id}`}>View advisory</Link>}
      </div>
      <div className="trip-action"><span>From <strong>{peso(trip.fare_from)}</strong></span>
        {selectable && <Link className="btn btn-primary" to={url} aria-label={`Select ${formatTime(trip.departure_time)} trip`}>Select <ArrowRight {...ICON} /></Link>}
        {outlet && <Link className="btn btn-outline" to="/outlets">Find an outlet</Link>}
      </div>
    </article>
  );
}
