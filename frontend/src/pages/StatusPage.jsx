import { useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { getReportStatus } from '../api/reports.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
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

function Progress({ status }) {
  const current = STEPS.indexOf(status);
  if (current === -1) return null; // a closed report has no next step

  return (
    <ol className="mt-6 grid grid-cols-4 gap-2 text-sm">
      {STEPS.map((step, index) => (
        <li key={step} aria-current={index === current ? 'step' : undefined}>
          <span
            className={`mb-2 block h-1.5 rounded-full ${index <= current ? 'bg-accent' : 'bg-line'}`}
          />
          <span className={index === current ? 'font-medium' : 'text-muted'}>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function StatusResult({ slug, reference }) {
  const { data, error, loading } = useLoad(() => getReportStatus(slug, reference), reference);

  if (loading) return <p className="text-muted">Checking {reference}…</p>;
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
    <section aria-live="polite" className="rounded-lg border border-line bg-white p-6">
      <p className="font-mono text-muted">{data.reference}</p>
      <h2 className="mt-1 text-2xl font-semibold">{data.status}</h2>
      <p className="mt-1">{MEANING[data.status]}</p>
      <Progress status={data.status} />
      {!data.upToDate && (
        <div className="mt-6">
          <Message kind="warning">
            We could not get the newest status just now. This is the last one we know.
          </Message>
        </div>
      )}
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
    <div className="max-w-xl space-y-8">
      <form onSubmit={handleSubmit} className="space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight">Check status</h1>
        <Field
          label="Your reference"
          hint="You got it when you sent the report, such as REP-101"
          name="reference"
          required
          autoComplete="off"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
        />
        <Button type="submit">Check status</Button>
      </form>

      {reference && <StatusResult slug={slug} reference={reference} />}
    </div>
  );
}
