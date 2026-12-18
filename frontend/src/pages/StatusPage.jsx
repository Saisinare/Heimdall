import { useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { getReportStatus } from '../api/reports.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
import Message from '../components/Message.jsx';
import { useLoad } from '../useLoad.js';

const STEPS = ['Received', 'Open', 'In Progress', 'Resolved'];

const MEANING = {
  Received: 'We have your report. Someone will look at it soon.',
  Open: 'Your report has been passed to a team.',
  'In Progress': 'The team is working on it.',
  Resolved: 'The team has finished working on it.',
  Closed: 'We looked at this report and are not taking it further.',
};

const STEP_NOTES = [
  ['Received', 'The report is saved and waiting for an admin to review it.'],
  ['Open', 'A ticket exists and the team has it.'],
  ['In Progress', 'The team is actively working on a fix.'],
  ['Resolved', 'The fix is done.'],
];

function Progress({ status }) {
  const current = STEPS.indexOf(status);
  if (current === -1) return null; // a closed report has no next step

  return (
    <ol className="grid grid-cols-4 gap-2">
      {STEPS.map((step, index) => (
        <li key={step} aria-current={index === current ? 'step' : undefined}>
          <span
            className={`mb-2.5 block h-2 rounded-full transition-colors ${
              index <= current ? 'bg-accent' : 'bg-line'
            }`}
          />
          <span
            className={`block text-[11.5px] leading-tight ${
              index === current
                ? 'font-semibold text-ink'
                : index < current
                  ? 'font-medium text-ink/65'
                  : 'text-muted'
            }`}
          >
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}

function StatusResult({ slug, reference }) {
  const { data, error, loading } = useLoad(() => getReportStatus(slug, reference), reference);

  if (loading) {
    return (
      <section className="flex items-center gap-3 rounded-[22px] border border-line bg-white p-6 text-[13.5px] text-muted">
        <span className="dotted-ring text-coral" /> Checking {reference}…
      </section>
    );
  }
  if (error) {
    return (
      <Message>
        {error.status === 404
          ? `We have no report called ${reference}. Check the number and try again.`
          : error.message}
      </Message>
    );
  }

  return (
    <section
      aria-live="polite"
      className="overflow-hidden rounded-[22px] border border-line bg-white shadow-[0_24px_60px_-48px_rgba(35,27,18,0.42)]"
    >
      <div className="relative overflow-hidden bg-[#2f49cf] px-5 py-6 text-white sm:px-6">
        <p className="text-[9px] font-bold tracking-[0.18em] text-white/70 uppercase">
          {data.reference}
        </p>
        <h2 className="mt-2 font-serif text-[44px] leading-none tracking-[-0.015em]">
          {data.status}
        </h2>
        <p className="mt-3 max-w-[300px] text-[13px] leading-relaxed text-white/80">
          {MEANING[data.status]}
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-16 size-44 rounded-full border-[20px] border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 right-5 size-14 rounded-full bg-[#ffd400]"
        />
      </div>
      <div className="p-5 sm:p-6">
        <Progress status={data.status} />
        {!data.upToDate && (
          <div className="mt-5">
            <Message kind="warning">
              We could not get the newest status just now. This is the last one we know.
            </Message>
          </div>
        )}
        <p className="mt-5 flex items-center gap-2 text-[12px] leading-snug text-muted">
          <Icon name="clock" className="size-4 shrink-0" />
          This page asks your team’s Jira for the latest known status each time you check.
        </p>
      </div>
    </section>
  );
}

function JourneyCard() {
  return (
    <section className="rounded-[22px] border border-line bg-card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-[10px] bg-white text-accent">
          <Icon name="history" className="size-[17px]" />
        </span>
        <h2 className="text-[16px] font-semibold tracking-[-0.02em]">How a report moves</h2>
      </div>
      <ol className="mt-5 space-y-4">
        {STEP_NOTES.map(([step, note], index) => (
          <li key={step} className="flex gap-3">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-white text-[10.5px] font-bold text-ink/70">
              {index + 1}
            </span>
            <div>
              <p className="text-[13px] leading-tight font-semibold">{step}</p>
              <p className="mt-0.5 text-[12px] leading-snug text-muted">{note}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-5 rounded-xl bg-white/80 px-3.5 py-3 text-[12px] leading-relaxed text-muted">
        A rejected report shows <strong className="font-semibold text-ink/75">Closed</strong>. A
        duplicate shows the original report’s progress. You never see Jira keys or internal errors.
      </p>
    </section>
  );
}

export default function StatusPage() {
  const { slug } = useOutletContext(); // from PublicLayout

  // The reference is kept in the address, so the page can be refreshed or bookmarked.
  const [searchParams, setSearchParams] = useSearchParams();
  const reference = (searchParams.get('reference') ?? '').trim().toUpperCase();
  const [typed, setTyped] = useState(reference);

  function handleSubmit(event) {
    event.preventDefault();
    setSearchParams({ reference: typed.trim().toUpperCase() });
  }

  return (
    <div className="mx-auto max-w-[820px] px-4 pt-5 pb-12 sm:px-6">
      <div>
        <p className="text-[10.5px] font-bold tracking-[0.15em] text-coral uppercase">Status portal</p>
        <h1 className="mt-1.5 text-[28px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[33px]">
          Check status
          <span className="ml-2 font-serif text-[30px] font-normal tracking-[-0.01em] text-muted italic sm:text-[35px]">
            of your report
          </span>
        </h1>
        <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
          Enter the reference you got when you sent the report. No account is needed.
        </p>
      </div>

      <div className="mt-5 grid items-start gap-5 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <form
          onSubmit={handleSubmit}
          className="rounded-[22px] border border-line bg-white p-5 shadow-[0_24px_60px_-48px_rgba(35,27,18,0.42)] sm:p-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-[11px] bg-[#eef1ff] text-accent">
              <Icon name="file-text" className="size-[18px]" />
            </span>
            <div>
              <h2 className="text-[16px] leading-tight font-semibold tracking-[-0.02em]">
                Your reference
              </h2>
              <p className="text-[11.5px] text-muted">For example, REP-101</p>
            </div>
          </div>
          <div className="mt-5">
            <Field
              label="Reference"
              hint="You got it when you sent the report"
              name="reference"
              required
              autoComplete="off"
              placeholder="REP-101"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              className="[&_input]:font-semibold [&_input]:tracking-[0.04em] [&_input]:uppercase"
            />
          </div>
          <Button type="submit" className="mt-4 w-full py-3">
            Check status <Icon name="arrow-right" className="size-4" />
          </Button>
          <p className="mt-3 text-[11.5px] leading-snug text-muted">
            If Jira cannot be reached, you will still see the last known status with a note.
          </p>
        </form>

        {reference ? <StatusResult slug={slug} reference={reference} /> : <JourneyCard />}
      </div>
    </div>
  );
}
