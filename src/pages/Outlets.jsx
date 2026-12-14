import { useState } from 'react';
import { ExternalLink, MapPin, Phone, Search } from 'lucide-react';
import { EmptyState, ErrorState, ICON, PageBand, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { mapsUrl, telHref } from '../lib/format';
import { useLoad, useTitle } from '../lib/site';

const KINDS = [['', 'All'], ['PORT_TERMINAL', 'Port terminals'], ['TICKET_OUTLET', 'Ticket outlets']];

export default function Outlets() {
  useTitle('Ports & ticket outlets');
  const { data, loading, error, reload } = useLoad(api.outlets);
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('');
  const outlets = (data || []).filter((outlet) => (!kind || outlet.kind === kind)
    && `${outlet.name} ${outlet.address}`.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <>
      <PageBand icon={MapPin} title="Ports & ticket outlets" subtitle="Find the nearest place to buy tickets." />
      <div className="container page-body">
        <div className="stack content-controls">
          <label className="input-group"><Search {...ICON} /><input type="search" className="input"
            aria-label="Search by name, city or province" placeholder="Search by name, city or province"
            value={query} onChange={(event) => setQuery(event.target.value)} /></label>
          <div className="actions" aria-label="Outlet type">{KINDS.map(([key, label]) =>
            <button key={key} type="button" className="chip" aria-pressed={kind === key} onClick={() => setKind(key)}>{label}</button>)}</div>
        </div>
        {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={160} /> : !outlets.length
          ? <EmptyState icon={MapPin} title={query || kind ? 'No outlets match your search' : 'No outlets are listed yet'}
            text={query || kind ? 'Try another search or filter.' : undefined} />
          : <div className="content-grid">{outlets.map((outlet) => <OutletCard key={outlet.id} outlet={outlet} />)}</div>}
      </div>
    </>
  );
}

function OutletCard({ outlet }) {
  return (
    <article className="card card-pad stack">
      <div><span className="badge badge-primary">{outlet.kind_label}</span><h2>{outlet.name}</h2></div>
      <p className="row"><MapPin {...ICON} /> {outlet.address}</p>
      {outlet.phone && <a className="row" href={telHref(outlet.phone)}><Phone {...ICON} /> {outlet.phone}</a>}
      {!!outlet.hours.length && <details className="content-disclosure">
        <summary>Operating hours</summary>
        <dl>{outlet.hours.map((row) => <div key={row.day}><dt>{row.full}</dt><dd>{row.text || 'Hours unavailable'}</dd></div>)}</dl>
      </details>}
      {(outlet.map_url || outlet.address) && <a className="btn btn-outline outlet-directions" href={outlet.map_url || mapsUrl(outlet.address)}
        target="_blank" rel="noreferrer">Get directions <ExternalLink {...ICON} /></a>}
    </article>
  );
}
