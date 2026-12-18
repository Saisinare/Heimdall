import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { submitReport } from '../api/reports.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import { LogoTile } from '../components/Logo.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';

const EMPTY_FORM = {
  reporterType: 'end-user',
  title: '',
  description: '',
  pageOrDevice: '',
  stepsToReproduce: '',
  expectedResult: '',
  actualResult: '',
  environment: '',
  severity: '',
};

const REPORTERS = [
  { value: 'end-user', label: 'I use the product', note: 'Just tell us what you saw' },
  { value: 'tester', label: 'I test the product', note: 'Adds steps, results and severity' },
];

function Thanks({ slug, reference, onAgain }) {
  return (
    <section className="mx-auto max-w-xl space-y-8 text-center" aria-live="polite">
      <LogoTile />
      <PageTitle faded="we have your report">Thank you</PageTitle>
      <div className="card p-8">
        <p className="text-muted">Your reference</p>
        <p className="mt-1 text-3xl font-medium tracking-tight">{reference}</p>
        <p className="mt-4">Write this down. You need it to check what happens next.</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
        <Button onClick={onAgain}>Report another bug</Button>
        <Link to={`/o/${slug}/status?reference=${reference}`} className="font-medium text-accent underline">
          Check its status
        </Link>
      </div>
    </section>
  );
}

export default function ReportPage() {
  const { slug, name: organizationName } = useOutletContext(); // from PublicLayout
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);
  const [reference, setReference] = useState('');

  const isTester = form.reporterType === 'tester';
  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  // Everything a field needs: its value, its error and what to do when it changes.
  const field = (name) => ({
    name,
    value: form[name],
    error: error?.fields?.[name],
    required: true,
    onChange: handleChange,
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      const saved = await submitReport(slug, form);
      setReference(saved.reference);
      setForm(EMPTY_FORM);
    } catch (failure) {
      setError(failure); // the form keeps its text, so nothing has to be typed again
    } finally {
      setSending(false);
    }
  }

  if (reference) {
    return <Thanks slug={slug} reference={reference} onAgain={() => setReference('')} />;
  }

  return (
    <form onSubmit={handleSubmit} className="card mx-auto max-w-2xl space-y-7 p-6 sm:p-10">
      <div>
        <PageTitle faded={`to ${organizationName}`}>Report a bug</PageTitle>
        <p className="mt-2 text-muted">
          Tell us what went wrong. We will pass it to the right team and give you a
          reference.
        </p>
      </div>

      <fieldset>
        <legend className="font-medium">Who are you?</legend>
        <div className="mt-2 grid gap-3 sm:grid-cols-2">
          {REPORTERS.map(({ value, label, note }) => (
            <label
              key={value}
              className="flex cursor-pointer gap-3 rounded-xl border border-faded bg-white p-4
                has-checked:border-accent has-checked:ring-1 has-checked:ring-accent
                has-focus-visible:outline-2 has-focus-visible:outline-offset-2
                has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="reporterType"
                value={value}
                checked={form.reporterType === value}
                onChange={handleChange}
                className="mt-1 size-4 accent-accent"
              />
              <span>
                <span className="block font-medium">{label}</span>
                <span className="block text-sm text-muted">{note}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Field
        label="Title"
        hint="One short line, such as “Payment fails at checkout”"
        maxLength={200}
        {...field('title')}
      />
      <Field
        as="textarea"
        label="What happened?"
        rows={5}
        maxLength={5000}
        {...field('description')}
      />
      <Field
        label="Page or device"
        hint="Where you saw it, such as “Checkout page” or “iPhone 14”"
        maxLength={200}
        {...field('pageOrDevice')}
      />

      {isTester && (
        <>
          <Field
            as="textarea"
            label="Steps to reproduce"
            rows={4}
            maxLength={5000}
            {...field('stepsToReproduce')}
          />
          <div className="grid gap-7 sm:grid-cols-2">
            <Field
              as="textarea"
              label="Expected result"
              rows={3}
              maxLength={2000}
              {...field('expectedResult')}
            />
            <Field
              as="textarea"
              label="Actual result"
              rows={3}
              maxLength={2000}
              {...field('actualResult')}
            />
            <Field as="select" label="Environment" {...field('environment')}>
              <option value="">Choose one</option>
              <option value="staging">Staging</option>
              <option value="production">Production</option>
            </Field>
            <Field as="select" label="Severity" {...field('severity')}>
              <option value="">Choose one</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </Field>
          </div>
        </>
      )}

      {error && <Message>{error.message}</Message>}
      <Button type="submit" disabled={sending}>
        {sending ? 'Sending…' : 'Send report'}
      </Button>
    </form>
  );
}
