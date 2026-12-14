import { Map } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui';
import { useTitle } from '../lib/site';

export default function NotFound() {
  useTitle('Page not found');
  return <div className="container page-body"><h1 className="sr-only">Page not found</h1>
    <EmptyState icon={Map} title="Page not found" text="The address may have changed.">
      <Link className="btn btn-primary" to="/">Go to home page</Link>
    </EmptyState>
  </div>;
}
