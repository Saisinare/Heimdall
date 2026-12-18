import { Outlet, useParams } from 'react-router-dom';
import { getOrganization } from '../api/reports.js';
import { useLoad } from '../useLoad.js';
import Message from './Message.jsx';

// Wraps the pages for people who report bugs. It finds the organization in the link
// and gives its name to the page inside.
export default function PublicLayout() {
  const { slug } = useParams();
  const { data, error, loading } = useLoad(() => getOrganization(slug), slug);

  if (loading) return <p className="text-muted">Loading…</p>;
  if (error) {
    return (
      <Message>
        {error.status === 404
          ? 'No organization has this link. Check the address and try again.'
          : error.message}
      </Message>
    );
  }
  return <Outlet key={slug} context={{ slug, name: data.name }} />;
}
