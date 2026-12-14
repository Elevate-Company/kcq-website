import { useState } from 'react';
import { CircleHelp, Search } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState, ErrorState, ICON, PageBand, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { useLoad, useTitle } from '../lib/site';

export default function Faqs() {
  useTitle('FAQs');
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const { data, loading, error, reload } = useLoad(api.faqs);
  const categories = data?.categories || [];
  const topic = categories.find(({ code }) => code === params.get('topic'))?.code || categories[0]?.code;
  const term = query.trim().toLowerCase();
  const visible = categories.filter(({ code }) => term || code === topic)
    .map((category) => ({ ...category, items: category.items.filter(({ question, answer }) => `${question} ${answer}`.toLowerCase().includes(term)) }))
    .filter(({ items }) => items.length);
  return (
    <>
      <PageBand icon={CircleHelp} title="Frequently asked questions" subtitle="Answers about booking, fares, baggage and boarding." />
      <div className="container page-body">
        <label className="input-group content-controls"><Search {...ICON} /><input type="search" className="input" aria-label="Search FAQs"
          placeholder="Search FAQs" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        {error ? <ErrorState error={error} onRetry={reload} /> : loading ? <Skeleton height={150} /> : <>
          {!term && <div className="actions" aria-label="FAQ topics">{categories.map(({ code, label }) => (
            <button key={code} type="button" className="chip" aria-pressed={topic === code} onClick={() => setParams({ topic: code }, { replace: true })}>{label}</button>
          ))}</div>}
          {visible.length ? visible.map(({ code, label, items }) => <section className="stack faq-section" key={code}>
            <h2 className="section-title">{label}</h2>
            {items.map((item) => <details className="card card-pad content-disclosure" key={item.id}>
              <summary>{item.question}</summary><p>{item.answer}</p>
            </details>)}
          </section>) : <EmptyState icon={CircleHelp} title={term ? 'No matching questions' : 'No questions are listed in this topic'}>
            <Link to="/contact" className="btn btn-outline">Contact support</Link>
          </EmptyState>}
        </>}
      </div>
    </>
  );
}
