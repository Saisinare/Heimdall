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
import { CARD_BACKGROUNDS } from '../components/DeliverableCard.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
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

function coverColour(reference = '') {
  const total = [...reference].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return CARD_BACKGROUNDS[total % CARD_BACKGROUNDS.length];
}

function Details({ report }) {
  const fields = DETAILS.filter(([, name]) => report[name]);
  return (
    <article className="overflow-hidden rounded-[20px] border border-line bg-white">
      <div
        className="relative overflow-hidden px-5 py-5 text-white sm:px-6 sm:py-6"
        style={{ backgroundColor: coverColour(report.reference) }}
      >
        <p className="text-[9px] font-bold tracking-[0.18em] text-white/75 uppercase">
          Bug report · {report.reference} · {report.team}
        </p>
        <p className="mt-2.5 max-w-2xl font-serif text-[27px] leading-[1.04] tracking-[-0.01em] text-balance sm:text-[31px]">
          {report.title}
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 -right-8 size-36 rounded-full border-[18px] border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -bottom-14 size-28 rounded-full bg-white/10"
        />
      </div>

      <dl className="grid gap-x-8 gap-y-5 p-5 sm:grid-cols-2 sm:p-6">
        {fields.map(([label, name], index) => (
          <div
            key={name}
            className={index === 0 || name === 'stepsToReproduce' ? 'sm:col-span-2' : undefined}
          >
            <dt className="text-[10.5px] font-bold tracking-[0.13em] text-muted uppercase">{label}</dt>
            <dd className="mt-1.5 text-[14px] leading-relaxed whitespace-pre-line text-ink/90 wrap-break-word">
              {report[name]}
            </dd>
          </div>
        ))}
      </dl>
    </article>
  );
}

// What happened to a report that has already been reviewed.
function Outcome({ report, busy, onRetry }) {
  if (report.reviewStatus === 'rejected') {
    return (
      <div className="rounded-xl bg-card px-4 py-3 text-[13.5px] text-ink/80">
        Rejected. No ticket was made.
      </div>
    );
  }

  if (report.reviewStatus === 'duplicate') {
    return (
      <div className="rounded-xl bg-card px-4 py-3 text-[13.5px] leading-relaxed text-ink/80">
        Linked to{' '}
        <Link
          to={`/admin/reports/${report.duplicateOf}`}
          className="font-semibold text-accent underline underline-offset-4"
        >
          {report.duplicateOf}
        </Link>
        . No second ticket was made.
      </div>
    );
  }

  if (report.jiraStatus === 'created') {
    return report.jiraUrl ? (
      <a
        href={report.jiraUrl}
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-[13.5px] font-semibold text-emerald-900
          transition-colors hover:bg-emerald-100"
      >
        <span className="flex items-center gap-2">
          <Icon name="check" className="size-4" /> Open {report.jiraKey} in Jira
        </span>
        <Icon name="external" className="size-4 shrink-0" />
      </a>
    ) : (
      <div className="rounded-xl bg-emerald-50 px-4 py-3 text-[13.5px] leading-relaxed text-emerald-900">
        <span className="font-semibold">{report.jiraKey}</span> was created in the{' '}
        <strong>fake Jira</strong>, so there is no page to open.
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <Message kind="warning">
        Approved, but Jira did not make a ticket. {report.lastError}
      </Message>
      <Button disabled={busy} onClick={onRetry} className="w-full">
        {busy ? 'Sending…' : 'Try Jira again'}
      </Button>
    </div>
  );
}

function SimilarReports({ reports, canLink, busy, onLink }) {
  return (
    <section className="space-y-3.5">
      <div>
        <h2 className="text-[17px] font-semibold tracking-[-0.02em]">Similar earlier reports</h2>
        <p className="mt-1 text-[12.5px] leading-relaxed text-muted">
          These have a similar meaning. Check that it is really the same bug before linking.
        </p>
      </div>

      {reports.length === 0 && (
        <p className="rounded-[16px] border border-dashed border-line-strong px-4 py-4 text-[13px] text-muted">
          No similar reports found.
        </p>
      )}
      <ul className="space-y-2.5">
        {reports.map((report) => (
          <li key={report.reference} className="rounded-[16px] border border-line bg-white p-4">
            <Link
              to={`/admin/reports/${report.reference}`}
              className="text-[13.5px] leading-snug font-semibold text-ink wrap-break-word hover:text-accent"
            >
              <span className="text-accent">{report.reference}</span> · {report.title}
            </Link>
            <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
              {report.team} · {report.lastKnownStatus} · similarity {report.similarity.toFixed(2)}
              {report.reportCount > 1 && ` · ${report.reportCount} reports`}
            </p>
            {report.lastKnownStatus === 'Resolved' && (
              <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-2 text-[12px] leading-snug text-amber-900">
                Already resolved. If the bug has come back, approve this as a new report.
              </p>
            )}
            {canLink && (
              <Button
                look="secondary"
                disabled={busy}
                className="mt-3 px-3 py-2 text-[12.5px]"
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
      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <span className="rounded-full bg-card px-2.5 py-1 text-[11.5px] leading-none font-bold tracking-[0.04em] text-ink/75">
          {report.reference}
        </span>
        <ReviewBadge report={report} />
        {report.reportCount > 1 && (
          <span className="text-[12px] font-medium text-muted">{report.reportCount} reports</span>
        )}
      </div>
      <h1 className="mt-2.5 max-w-4xl text-[27px] leading-[1.08] font-semibold tracking-[-0.035em] text-balance wrap-break-word sm:text-[33px]">
        {report.title}
      </h1>
      <p className="mt-2 text-[13px] text-muted">
        From {report.reporterType === 'tester' ? 'a tester' : 'an end user'},{' '}
        {new Date(report.createdAt).toLocaleString()}
      </p>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Details report={report} />

        <div className="min-w-0 space-y-7">
          <section className="rounded-[20px] border border-line bg-white p-5 shadow-[0_18px_45px_-35px_rgba(35,27,18,0.35)]">
            <div>
              <p className="text-[10.5px] font-bold tracking-[0.13em] text-muted uppercase">
                {isWaiting ? 'Suggested team' : 'Routed to'}
              </p>
              <h2 className="mt-1 text-[22px] leading-tight font-semibold tracking-[-0.03em]">
                {report.team}
              </h2>
              <p className="mt-2 text-[13px] leading-relaxed text-ink/70 wrap-break-word">
                {report.matchReason}
              </p>
            </div>

            <div className="my-4 h-px bg-line" />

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
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    disabled={busy}
                    className="flex-1"
                    onClick={() => run(() => approveReport(report.reference, team))}
                  >
                    {busy ? 'Working…' : 'Approve & create ticket'}
                  </Button>
                  <Button look="danger" disabled={busy} onClick={handleReject}>
                    Reject
                  </Button>
                </div>
                <p className="mt-3 text-[11.5px] leading-snug text-muted">
                  Nothing is sent to Jira until you approve. If Jira fails, the report stays here so
                  you can retry.
                </p>
              </>
            ) : (
              <Outcome
                report={report}
                busy={busy}
                onRetry={() => run(() => retryReport(report.reference))}
              />
            )}
            {error && (
              <div className="mt-3.5">
                <Message>{error}</Message>
              </div>
            )}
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

function ReviewSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-4 w-24 rounded-full bg-line" />
      <div className="mt-5 h-8 w-3/4 rounded-full bg-line" />
      <div className="mt-3 h-3.5 w-44 rounded-full bg-line" />
      <div className="mt-7 grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="h-[420px] rounded-[20px] bg-card" />
        <div className="h-[320px] rounded-[20px] bg-card" />
      </div>
    </div>
  );
}

export default function AdminReportPage() {
  const { reference } = useParams();
  const { data, error, loading, reload } = useLoad(
    () => Promise.all([getReport(reference), listTeams()]),
    reference,
  );

  return (
    <div className="px-4 pt-5 pb-10 sm:px-6 lg:px-7">
      <Link
        to="/admin/reports"
        className="inline-flex items-center gap-1.5 rounded-full py-1 text-[13px] font-semibold text-muted
          transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Icon name="arrow-left" className="size-4" /> All reports
      </Link>

      {loading && (
        <div className="mt-5">
          <ReviewSkeleton />
        </div>
      )}
      {error && (
        <div className="mt-5 max-w-xl space-y-4">
          <Message>{error.message}</Message>
          <Button onClick={reload}>Try again</Button>
        </div>
      )}
      {data && <Review report={data[0]} teams={data[1]} reload={reload} />}
    </div>
  );
}
