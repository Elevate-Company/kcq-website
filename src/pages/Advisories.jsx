import { ArrowRight, CloudLightning } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdvisoryBadge, EmptyState, ErrorState, ICON, PageBand, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { formatDate } from '../lib/format';
import { useLoad, useTitle } from '../lib/site';

export default function Advisories() {
  useTitle('Travel advisories');
  const { data, loading, error, reload } = useLoad(api.advisories);
  return (
    <>
      <PageBand icon={CloudLightning} title="Travel advisories" subtitle="Updates on weather, delays and trip suspensions." />
      <div className="container page-body">
        {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={150} /> : !data.length
          ? <EmptyState icon={CloudLightning} title="No active travel advisories" /> : <div className="stack">
            {data.map((advisory) => <article className="card card-pad stack" key={advisory.id}>
              <div className="row actions"><AdvisoryBadge severity={advisory.severity} /><time dateTime={advisory.posted_at} className="muted">{formatDate(advisory.posted_at)}</time></div>
              <h2>{advisory.title}</h2>
              {advisory.affected_routes && <p><strong>Affected routes</strong> · {advisory.affected_routes}</p>}
              <p className="soft">{advisory.summary}</p>
              <Link className="row" to={`/advisories/${advisory.id}`}>View details <ArrowRight {...ICON} /></Link>
            </article>)}
          </div>}
      </div>
    </>
  );
}
