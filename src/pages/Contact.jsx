import { Building2, ExternalLink, Facebook, Headphones, Mail, MessageCircle, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState, ErrorState, ICON, PageBand, Skeleton } from '../components/ui';
import { mapsUrl, telHref } from '../lib/format';
import { useSite, useTitle } from '../lib/site';

export default function Contact() {
  useTitle('Contact us');
  const { site, loading, error } = useSite();
  const c = site?.contact;
  return (
    <>
      <PageBand icon={Headphones} title="Customer support" subtitle="How can we help?" />
      <div className="container page-body">
        {error ? <ErrorState error={error} onRetry={() => window.location.reload()} /> : loading ? <Skeleton height={160} /> : !c ? (
          <EmptyState icon={Headphones} title="Contact details are unavailable"><Link to="/outlets" className="btn btn-outline">Find an outlet</Link></EmptyState>
        ) : <>
          <h2 className="section-title">Get in touch</h2>
          <div className="content-grid">
            <section className="card card-pad stack">
              <span className="feature-icon"><Phone {...ICON} /></span><h3>Bookings & payments</h3>
              {c.hotline && <a className="row" href={telHref(c.hotline)}><Phone {...ICON} /> {c.hotline}</a>}
              {c.mobile && <a className="row" href={telHref(c.mobile)}><Phone {...ICON} /> {c.mobile}</a>}
              {c.email && <a className="row" href={`mailto:${c.email}`}><Mail {...ICON} /> {c.email}</a>}
              {c.weekday_hours && <p className="muted">{c.weekday_hours}</p>}
              {c.holiday_hours && <p className="muted">{c.holiday_hours}</p>}
            </section>
            {c.facebook_url && <section className="card card-pad stack">
              <span className="feature-icon"><Facebook {...ICON} /></span><h3>Facebook</h3>
              <a className="btn btn-outline" href={c.facebook_url} target="_blank" rel="noreferrer">Open Facebook page <ExternalLink {...ICON} /></a>
            </section>}
            {c.messenger_url && <section className="card card-pad stack">
              <span className="feature-icon"><MessageCircle {...ICON} /></span><h3>Facebook Messenger</h3>
              {c.messenger_note && <p className="muted">{c.messenger_note}</p>}
              <a className="btn btn-outline" href={c.messenger_url} target="_blank" rel="noreferrer">Message us <ExternalLink {...ICON} /></a>
            </section>}
            {(c.office_name || c.office_address) && <section className="card card-pad stack">
              <span className="feature-icon"><Building2 {...ICON} /></span><h3>{c.office_name || 'Main office'}</h3>
              {c.office_address && <p>{c.office_address}</p>}
              {c.office_hours && <p className="muted">{c.office_hours}</p>}
              {(c.office_map_url || c.office_address) && <a className="btn btn-outline" href={c.office_map_url || mapsUrl(c.office_address)}
                target="_blank" rel="noreferrer">Get directions <ExternalLink {...ICON} /></a>}
            </section>}
          </div>
        </>}
      </div>
    </>
  );
}
