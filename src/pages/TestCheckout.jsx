import { useState } from 'react';
import { CreditCard } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ErrorState, Skeleton } from '../components/ui';
import { api } from '../lib/api';
import { peso } from '../lib/format';
import { useLoad, useSite, useTitle } from '../lib/site';

export default function TestCheckout() {
  const { reference } = useParams();
  const { site, loading: siteLoading, error: siteError } = useSite();
  const { data, loading, error, reload } = useLoad(() => api.booking(reference), [reference]);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState(null);
  const navigate = useNavigate();
  useTitle('Test checkout');

  async function finish(result) {
    setBusy(true);
    setProblem(null);
    try {
      await api.testPay(reference, result);
      navigate(result === 'paid' ? `/booking/${reference}?payment=done` : `/booking/${reference}/pay?payment=cancelled`, { replace: true });
    } catch (failure) { setProblem(failure); }
    finally { setBusy(false); }
  }

  return (
    <main className="container page-body">
      <div className="card card-pad stack narrow-form test-checkout">
        <span className="feature-icon"><CreditCard size={24} aria-hidden="true" /></span>
        <h1>Test checkout</h1>
        {siteLoading || loading ? <Skeleton height={100} /> : siteError ? <ErrorState error={siteError} onRetry={() => window.location.reload()} />
          : site?.booking.gateway !== 'test' ? <p>Test checkout is unavailable.</p> : error ? <ErrorState error={error} onRetry={reload} />
            : !data.can_pay ? <Link className="btn btn-primary" to={`/booking/${reference}`}>View booking status</Link> : <>
              <div className="alert alert-info">This is a simulated payment. No money will be charged.</div>
              <p>{data.reference} · <strong>{peso(data.total_amount)}</strong></p>
              <div className="actions">
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => finish('paid')}>Simulate payment</button>
                <button type="button" className="btn btn-outline" disabled={busy} onClick={() => finish('failed')}>Simulate failure</button>
              </div>
              {problem && <p className="alert alert-danger" role="alert">{problem.message}</p>}
            </>}
      </div>
    </main>
  );
}
