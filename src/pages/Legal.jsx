import { FileText } from 'lucide-react';
import { EmptyState, ErrorState, PageBand, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { formatDateKey } from '../lib/format';
import { useLoad, useTitle } from '../lib/site';

const TITLES = { terms: 'Terms & conditions', refund: 'Refund policy', privacy: 'Privacy notice' };

export default function Legal({ slug }) {
  const { data, loading, error, reload } = useLoad(() => api.page(slug), [slug]);
  const page = !loading && data?.slug === slug ? data : null;
  const title = page?.title || TITLES[slug];
  useTitle(title);
  return (
    <>
      <PageBand icon={FileText} title={title} subtitle={page?.intro} />
      <div className="container page-body">
        {error?.status === 404 ? <EmptyState icon={FileText} title="This policy is unavailable" />
          : error ? <ErrorState error={error} onRetry={reload} /> : !page ? <Skeleton height={250} /> :
            <div className="legal-grid">
              <nav aria-label="On this page" className="card card-pad legal-nav">
                <h2>On this page</h2>
                {page.sections.map((section) => <a key={section.id} href={`#section-${section.id}`}>{section.heading}</a>)}
              </nav>
              <article className="card card-pad stack legal-copy">
                <p className="muted">Updated {formatDateKey(page.updated_on, { year: 'numeric' })}</p>
                {page.sections.map((section) => (
                  <section className="stack" key={section.id} id={`section-${section.id}`}>
                    <h2>{section.heading}</h2>
                    {section.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                  </section>
                ))}
              </article>
            </div>}
      </div>
    </>
  );
}
