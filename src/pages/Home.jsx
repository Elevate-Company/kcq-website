import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowLeftRight, ArrowRight, BadgePercent, Briefcase, CircleAlert, Search, Ship, Ticket } from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, ICON, Skeleton } from '../components/ui';
import { PassengerPicker, PortPicker } from '../components/BookingDropdowns';
import { manilaToday, peso, routeLabel } from '../lib/format';
import { paxProblem, readSearch, searchParams } from '../lib/search';
import { useSite, useTitle } from '../lib/site';

export default function Home() {
  useTitle();
  const { site, loading, error, reload } = useSite();
  const [params] = useSearchParams();
  const cards = [
    [CircleAlert, 'Travel advisories', 'Check for weather disruptions and schedule updates.', '/advisories'],
    [BadgePercent, 'Fares & discounts', site ? `Regular fare ${peso(site.fares.base)}. Discounts for children, students and seniors.` : 'See passenger fares and discounts.', '/faqs?topic=fares'],
    [Briefcase, 'Baggage policy', site ? `${site.baggage.free_kg} kg included. Excess baggage is ${peso(site.baggage.excess_per_kg)} per kg at the port.` : 'Check what you can bring on board.', '/faqs?topic=baggage'],
    [Ticket, 'How to buy', 'Book online when available or buy at a ticket outlet.', '/outlets'],
  ];
  return (
    <div className="container page-body home">
      <section className="home-hero">
        <PromoCarousel promos={site?.promos || []} />
        {site ? <SearchForm key={params.toString()} initial={readSearch(params)} site={site} />
          : <div className="card card-pad">{loading ? <Skeleton height={300} /> : <ErrorState title="Couldn’t load trip search" error={error} onRetry={reload} />}</div>}
      </section>
      <section className="stack" aria-labelledby="travel-info">
        <h2 className="section-title" id="travel-info">Travel information</h2>
        <div className="info-grid">
          {cards.map(([Icon, title, copy, href]) => (
            <Link className="card card-pad info-card" key={href} to={href}>
              <span className="feature-icon"><Icon {...ICON} /></span>
              <h3>{title}</h3><p>{copy}</p>
            </Link>
          ))}
        </div>
      </section>
      {!!site?.routes.length && (
        <section className="stack" aria-labelledby="popular-routes">
          <h2 className="section-title" id="popular-routes">Popular routes</h2>
          <div className="info-grid">
            {site.routes.map(({ origin, destination }) => (
              <Link className="card card-pad info-card route-card" key={routeLabel(origin, destination)}
                to={`/trips?${searchParams({ from: origin, to: destination, date: manilaToday(), pax: { adult: 1 } })}`}>
                <h3>{routeLabel(origin, destination)}</h3>
                <span>From {peso(site.fares.base)}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function PromoCarousel({ promos }) {
  const [index, setIndex] = useState(0);
  const promo = promos[index];
  return (
    <section className="promo" aria-label="KCQ Express promotions">
      {promo?.image ? (
        promo.link_url
          ? <a href={promo.link_url}><img className="promo-image" src={promo.image} alt={promo.title} /></a>
          : <img className="promo-image" src={promo.image} alt={promo.title} />
      ) : (
        <div className="promo-art">
          <Ship size={56} strokeWidth={1.25} aria-hidden="true" />
          <div><strong>{promo?.title || 'Sail with KCQ Express'}</strong><p>Ferry trips across Leyte and Cebu</p></div>
          {promo?.link_url && <a className="btn btn-outline" href={promo.link_url}>View promotion <ArrowRight {...ICON} /></a>}
        </div>
      )}
      {promos.length > 1 && (
        <div className="promo-controls">
          <button type="button" className="btn btn-icon btn-outline" aria-label="Previous promotion"
            onClick={() => setIndex((index - 1 + promos.length) % promos.length)}><ArrowLeft {...ICON} /></button>
          <div className="promo-dots">
            {promos.map((p, i) => <button key={p.id} type="button" aria-label={p.title} aria-pressed={i === index} onClick={() => setIndex(i)} />)}
          </div>
          <button type="button" className="btn btn-icon btn-outline" aria-label="Next promotion"
            onClick={() => setIndex((index + 1) % promos.length)}><ArrowRight {...ICON} /></button>
        </div>
      )}
    </section>
  );
}

function SearchForm({ initial, site }) {
  const navigate = useNavigate();
  const today = manilaToday();
  const [search, setSearch] = useState({ ...initial, out: '', date: initial.date >= today ? initial.date : today });
  const [round, setRound] = useState(Boolean(initial.returnDate));
  const [problem, setProblem] = useState('');
  const [openMenu, setOpenMenu] = useState(null);
  const { from, to, date, returnDate, pax } = search;
  const set = (values) => { setSearch((current) => ({ ...current, ...values })); setProblem(''); };
  const toggleMenu = (menu, open) => setOpenMenu((current) => (open ? menu : current === menu ? null : current));
  useEffect(() => {
    if (!openMenu) return undefined;
    function dismiss(event) {
      if (!event.target.closest('[data-booking-dropdown]')) setOpenMenu(null);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [openMenu]);
  function submit(event) {
    event.preventDefault();
    const findPort = (value) => site.ports.find((port) => port.name.toLowerCase() === value.trim().toLowerCase())?.name;
    const origin = findPort(from);
    const destination = findPort(to);
    if (!origin || !destination || origin === destination) {
      setProblem('Choose two different ports from the list.');
      return;
    }
    const issue = paxProblem(pax);
    if (issue) { setProblem(issue); return; }
    navigate(`/trips?${searchParams({ ...search, from: origin, to: destination, returnDate: round ? returnDate : '' })}`);
  }
  if (!site.ports.length) return <div className="card"><EmptyState icon={Ship} title="No routes are listed yet" text="Check back for the ferry schedule." /></div>;
  return (
    <form className="card search-box stack" onSubmit={submit}>
      <div><h1>Book your trip</h1><p className="soft">Find a ferry, reserve your seats and get e-tickets.</p></div>
      <fieldset className="choice-bar">
        <legend className="sr-only">Trip type</legend>
        {[['One-way', false], ['Round trip', true]].map(([label, value]) => (
          <label key={label}><input type="radio" name="trip-type" checked={round === value} onChange={() => setRound(value)} /> <span>{label}</span></label>
        ))}
      </fieldset>
      <div className="search-ports">
        <PortPicker label="From" value={from} onChange={(value) => set({ from: value })} ports={site.ports} other={to}
          open={openMenu === 'from'} onToggle={(open) => toggleMenu('from', open)} />
        <button className="btn btn-outline btn-icon swap-ports" type="button" aria-label="Swap ports" disabled={!from && !to}
          onClick={() => set({ from: to, to: from })}><ArrowLeftRight {...ICON} /></button>
        <PortPicker label="To" value={to} onChange={(value) => set({ to: value })} ports={site.ports} other={from}
          open={openMenu === 'to'} onToggle={(open) => toggleMenu('to', open)} />
      </div>
      <div className="form-grid">
        <label className="field"><span className="field-label">Departure date</span>
          <input className="input" type="date" required min={today} value={date} onChange={(event) => set({ date: event.target.value, returnDate: returnDate < event.target.value ? '' : returnDate })} />
        </label>
        {round && <label className="field"><span className="field-label">Return date</span>
          <input className="input" type="date" required min={date || today} value={returnDate} onChange={(event) => set({ returnDate: event.target.value })} />
        </label>}
      </div>
      <PassengerPicker pax={pax} max={site.booking.max_passengers}
        onChange={(code, step) => set({ pax: { ...pax, [code]: pax[code] + step } })}
        open={openMenu === 'passengers'} onToggle={(open) => toggleMenu('passengers', open)} />
      {problem && <p className="field-error" role="alert">{problem}</p>}
      <button className="btn btn-primary btn-lg" type="submit"><Search {...ICON} /> Search trips</button>
    </form>
  );
}
