import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  approveReport,
  getReport,
  listTeams,
  markDuplicate,
  rejectReport,
  retryReport,
} from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import ReviewBadge from '../components/ReviewBadge.jsx';
import { useLoad } from '../useLoad.js';

const DETAILS = [
  ['What happened', 'description'],
  ['Page or device', 'pageOrDevice'],
  ['Steps to reproduce', 'stepsToReproduce'],
  ['Expected result', 'expectedResult'],
  ['Actual result', 'actualResult'],
  ['Environment', 'environment'],
  ['Severity', 'severity'],
];

function Details({ report }) {
  return (
    <dl className="min-w-0 space-y-5">
      {DETAILS.filter(([, name]) => report[name]).map(([label, name]) => (
        <div key={name}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="wrap-break-word whitespace-pre-line">{report[name]}</dd>
        </div>
      ))}
    </dl>
  );
}

// What happened to a report that has already been reviewed.
function Outcome({ report, busy, onRetry }) {
  if (report.reviewStatus === 'rejected') return <p>Rejected. No ticket was made.</p>;

  if (report.reviewStatus === 'duplicate') {
    return (
      <p>
        Linked to{' '}
        <Link to={`/admin/reports/${report.duplicateOf}`} className="text-accent underline">
          {report.duplicateOf}
        </Link>
        . No second ticket was made.
      </p>
    );
  }

  if (report.jiraStatus === 'created') {
    return report.jiraUrl ? (
      <a
        href={report.jiraUrl}
        target="_blank"
        rel="noreferrer"
        className="font-medium text-accent underline"
      >
        Open {report.jiraKey} in Jira
      </a>
    ) : (
      <p>
        {report.jiraKey} was created in the <strong>fake Jira</strong>, so there is no page to open.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <Message kind="warning">
        Approved, but Jira did not make a ticket. {report.lastError}
      </Message>
      <Button disabled={busy} onClick={onRetry}>
        {busy ? 'Sending…' : 'Try Jira again'}
      </Button>
    </div>
  );
}

function SimilarReports({ reports, canLink, busy, onLink }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Similar earlier reports</h2>
        <p className="text-sm text-muted">
          These have a similar meaning. Check that it is really the same bug before linking.
        </p>
      </div>

      {reports.length === 0 && <p>No similar reports found.</p>}
      <ul className="space-y-3">
        {reports.map((report) => (
          <li key={report.reference} className="rounded-lg border border-line bg-white p-4">
            <Link
              to={`/admin/reports/${report.reference}`}
              className="font-medium text-accent wrap-break-word underline"
            >
              {report.reference}: {report.title}
            </Link>
            <p className="mt-1 text-sm text-muted">
              {report.team} · {report.lastKnownStatus} · similarity {report.similarity.toFixed(2)}
              {report.reportCount > 1 && ` · ${report.reportCount} reports`}
            </p>
            {report.lastKnownStatus === 'Resolved' && (
              <p className="mt-2 text-sm text-amber-900">
                Already resolved. If the bug has come back, approve this as a new report.
              </p>
            )}
            {canLink && (
              <Button
                look="secondary"
                disabled={busy}
                className="mt-3"
                onClick={() => onLink(report.reference)}
              >
                Same bug, link to {report.reference}
              </Button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Review({ report, teams, reload }) {
  const [team, setTeam] = useState(report.team);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const isWaiting = report.reviewStatus === 'awaiting-review';

  // Run one action, then load the report again to show the result.
  async function run(action) {
    setBusy(true);
    setError('');
    try {
      await action();
      reload();
    } catch (failure) {
      setError(failure.message);
      setBusy(false);
    }
  }

  function handleReject() {
    if (window.confirm(`Reject ${report.reference}? This cannot be undone.`)) {
      run(() => rejectReport(report.reference));
    }
  }

  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="font-mono text-muted">{report.reference}</span>
        <ReviewBadge report={report} />
        {report.reportCount > 1 && <span className="text-muted">{report.reportCount} reports</span>}
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight wrap-break-word">{report.title}</h1>
      <p className="mt-1 text-muted">
        From {report.reporterType === 'tester' ? 'a tester' : 'an end user'},{' '}
        {new Date(report.createdAt).toLocaleString()}
      </p>

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_24rem]">
        <Details report={report} />

        <div className="min-w-0 space-y-8">
          <section className="space-y-5 rounded-lg border border-line bg-white p-5">
            <div>
              <h2 className="text-xl font-semibold">{report.team}</h2>
              <p className="mt-1 text-sm text-muted wrap-break-word">{report.matchReason}</p>
            </div>

            {isWaiting ? (
              <>
                <Field
                  as="select"
                  label="Send to"
                  name="team"
                  value={team}
                  onChange={(event) => setTeam(event.target.value)}
                >
                  {teams.map(({ name }) => (
                    <option key={name}>{name}</option>
                  ))}
                  <option>Needs Triage</option>
                </Field>
                <div className="flex flex-wrap gap-3">
                  <Button
                    disabled={busy}
                    onClick={() => run(() => approveReport(report.reference, team))}
                  >
                    {busy ? 'Working…' : 'Approve and create ticket'}
                  </Button>
                  <Button look="danger" disabled={busy} onClick={handleReject}>
                    Reject
                  </Button>
                </div>
              </>
            ) : (
              <Outcome
                report={report}
                busy={busy}
                onRetry={() => run(() => retryReport(report.reference))}
              />
            )}
            {error && <Message>{error}</Message>}
          </section>

          <SimilarReports
            reports={report.similarReports}
            canLink={isWaiting}
            busy={busy}
            onLink={(original) => run(() => markDuplicate(report.reference, original))}
          />
        </div>
      </div>
    </>
  );
}

export default function AdminReportPage() {
  const { reference } = useParams();
  const { data, error, loading, reload } = useLoad(
    () => Promise.all([getReport(reference), listTeams()]),
    reference,
  );

  return (
    <>
      <Link to="/admin/reports" className="text-accent underline">
        All reports
      </Link>
      {loading && <p className="mt-6 text-muted">Loading {reference}…</p>}
      {error && (
        <div className="mt-6">
          <Message>{error.message}</Message>
        </div>
      )}
      {data && <Review report={data[0]} teams={data[1]} reload={reload} />}
    </>
  );
}
