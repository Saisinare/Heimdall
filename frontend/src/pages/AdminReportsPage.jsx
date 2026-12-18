import { useState } from 'react';
import { Link } from 'react-router-dom';
import { listReports } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Message from '../components/Message.jsx';
import ReviewBadge from '../components/ReviewBadge.jsx';
import { useLoad } from '../useLoad.js';

const FILTERS = [
  {
    name: 'To review',
    empty: 'Nothing to review. New reports will appear here.',
    test: (report) => report.reviewStatus === 'awaiting-review',
  },
  {
    name: 'Not in Jira yet',
    empty: 'Every approved report has its ticket.',
    test: (report) => report.reviewStatus === 'approved' && report.jiraStatus === 'pending',
  },
  { name: 'All', empty: 'No reports yet.', test: () => true },
];

function ReportRow({ report }) {
  return (
    <li>
      <Link
        to={`/admin/reports/${report.reference}`}
        className="grid gap-x-6 gap-y-1 px-5 py-4 hover:bg-paper focus-visible:outline-2
          focus-visible:-outline-offset-2 focus-visible:outline-accent
          sm:grid-cols-[5.5rem_1fr_auto]"
      >
        <span className="font-mono text-muted">{report.reference}</span>
        <span className="min-w-0">
          <span className="block font-medium wrap-break-word">{report.title}</span>
          <span className="block text-sm text-muted">
            {report.team}
            {' · '}
            {new Date(report.createdAt).toLocaleString()}
            {report.reportCount > 1 && ` · ${report.reportCount} reports`}
          </span>
        </span>
        <span className="sm:text-right">
          <ReviewBadge report={report} />
        </span>
      </Link>
    </li>
  );
}

export default function AdminReportsPage() {
  const { data: reports, error, loading, reload } = useLoad(listReports);
  const [filter, setFilter] = useState(FILTERS[0]);

  if (loading) return <p className="text-muted">Loading reports…</p>;
  if (error) {
    return (
      <div className="space-y-4">
        <Message>{error.message}</Message>
        <Button onClick={reload}>Try again</Button>
      </div>
    );
  }

  const shown = reports.filter(filter.test);

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight">Reports</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.name}
            type="button"
            aria-pressed={option === filter}
            onClick={() => setFilter(option)}
            className={`cursor-pointer rounded-full border px-4 py-1.5 ${
              option === filter
                ? 'border-accent bg-accent text-white'
                : 'border-line bg-white hover:border-muted'
            }`}
          >
            {option.name} ({reports.filter(option.test).length})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-8 text-muted">{filter.empty}</p>
      ) : (
        <ul className="mt-6 divide-y divide-line overflow-hidden rounded-lg border border-line bg-white">
          {shown.map((report) => (
            <ReportRow key={report.reference} report={report} />
          ))}
        </ul>
      )}
    </>
  );
}
