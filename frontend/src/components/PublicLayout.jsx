import { Link, Outlet, useParams } from 'react-router-dom';
import { getOrganization } from '../api/reports.js';
import { useLoad } from '../useLoad.js';
import Message from './Message.jsx';

// Wraps the pages for people who report bugs. It finds the organization in the link
// and gives its name to the page inside.
export default function PublicLayout() {
  const { slug } = useParams();
  const { data, error, loading } = useLoad(() => getOrganization(slug), slug);

  if (loading) {
    return <p className="px-5 py-8 text-[13.5px] text-muted sm:px-7">Loading…</p>;
  }
  if (error) {
    return (
      <div className="max-w-xl px-4 pt-6 pb-10 sm:px-6">
        <Message>
          {error.status === 404
            ? 'No organization has this link. Check the address and try again.'
            : error.message}
        </Message>
        <Link
          to="/"
          className="mt-4 inline-flex rounded-full border border-line-strong bg-white px-4 py-2 text-[13px] font-semibold hover:border-ink"
        >
          Back to overview
        </Link>
      </div>
    );
  }
  return <Outlet key={slug} context={{ slug, name: data.name }} />;
}
