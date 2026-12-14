import { ArrowLeft, CloudLightning } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdvisoryBadge, EmptyState, ErrorState, ICON, PageBand, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { formatDate, formatDayTime, routeLabel } from '../lib/format';
import { useLoad, useTitle } from '../lib/site';

export default function AdvisoryDetail() {
  const { id } = useParams();
  const { data, loading, error, reload } = useLoad(() => api.advisory(id), [id]);
  useTitle(data?.title || 'Travel advisory');
  return (
    <>
      <PageBand icon={CloudLightning} title="Travel advisory" />
      <div className="container page-body">
        <Link className="row" to="/advisories"><ArrowLeft {...ICON} /> All travel advisories</Link>
        {error?.status === 404 ? <EmptyState icon={CloudLightning} title="This advisory is no longer available" />
          : error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={180} /> :
            <article className="card card-pad stack advisory-detail">
              <div className="row actions"><AdvisoryBadge severity={data.severity} /><time dateTime={data.posted_at} className="muted">{formatDate(data.posted_at)}</time></div>
              <h2 className="section-title">{data.title}</h2>
              <p>{data.summary}</p>
              {data.details && <p className="content-prose">{data.details}</p>}
              {data.affected_routes && <p><strong>Affected routes</strong> · {data.affected_routes}</p>}
              {data.trips?.length > 0 && <ul>{data.trips.map((trip) => <li key={trip.id}>{routeLabel(trip.origin, trip.destination)} · {formatDayTime(trip.departure_time)}</li>)}</ul>}
              {data.what_to_do.length > 0 && <section><h3>What to do</h3><ul>{data.what_to_do.map((item, index) => <li key={index}>{item}</li>)}</ul></section>}
              {data.next_update && <p className="alert alert-info">{data.next_update}</p>}
              <Link to="/find-booking" className="btn btn-outline outlet-directions">Find my booking</Link>
            </article>}
      </div>
    </>
  );
}
