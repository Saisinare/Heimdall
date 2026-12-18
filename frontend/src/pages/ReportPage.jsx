import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { submitReport } from '../api/reports.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
import Message from '../components/Message.jsx';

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
  {
    value: 'end-user',
    label: 'I use the product',
    note: 'Just tell us what you saw',
    icon: 'user',
  },
  {
    value: 'tester',
    label: 'I test the product',
    note: 'Adds steps, results and severity',
    icon: 'search',
  },
];

function Thanks({ slug, reference, onAgain }) {
  return (
    <section className="mx-auto max-w-[560px] px-4 pt-6 pb-12 sm:pt-10" aria-live="polite">
      <div className="overflow-hidden rounded-[24px] border border-line bg-white shadow-[0_26px_65px_-48px_rgba(35,27,18,0.5)]">
        <div className="relative overflow-hidden bg-[#2f49cf] px-6 py-7 text-white sm:px-8">
          <p className="text-[9px] font-bold tracking-[0.18em] text-white/70 uppercase">
            Report received
          </p>
          <h1 className="mt-2.5 max-w-[360px] font-serif text-[36px] leading-[0.98] tracking-[-0.01em]">
            Thank you. We have your report.
          </h1>
          <p className="mt-3 max-w-[330px] text-[13px] leading-relaxed text-white/75">
            A person will look at it soon. Keep this reference safe so you can follow what happens
            next.
          </p>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -bottom-20 size-56 rounded-full border-[24px] border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-6 size-20 rounded-full bg-[#ff66b4]/85"
          />
        </div>
        <div className="px-6 py-7 text-center sm:px-8">
          <p className="text-[10.5px] font-bold tracking-[0.15em] text-muted uppercase">
            Your reference
          </p>
          <p className="mt-2 font-serif text-[52px] leading-none tracking-[-0.02em] text-ink">
            {reference}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Button onClick={onAgain}>Report another bug</Button>
            <Link
              to={`/o/${slug}/status?reference=${reference}`}
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-4 py-2.5
                text-[13.5px] leading-none font-semibold text-ink transition-colors hover:border-ink hover:bg-paper"
            >
              Check its status <Icon name="arrow-right" className="size-4" />
            </Link>
          </div>
        </div>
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
    <div className="mx-auto max-w-[780px] px-4 pt-5 pb-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-bold tracking-[0.15em] text-coral uppercase">
            Bug report
          </p>
          <h1 className="mt-1.5 text-[28px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[33px]">
            Report a bug
            <span className="ml-2 font-serif text-[30px] font-normal tracking-[-0.01em] text-muted italic sm:text-[35px]">
              to {organizationName}
            </span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-[12px] font-medium text-muted">
          <span className="dotted-ring text-coral" /> No account needed
        </div>
      </div>
      <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-muted">
        Tell us what went wrong. We will pass it to the right team and give you a reference to follow
        its progress.
      </p>

      <form
        onSubmit={handleSubmit}
        className="mt-5 space-y-6 rounded-[22px] border border-line bg-white p-5 shadow-[0_24px_60px_-48px_rgba(35,27,18,0.42)] sm:p-7"
      >
        <fieldset>
          <legend className="text-[13px] font-semibold text-ink">Who are you?</legend>
          <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
            {REPORTERS.map(({ value, label, note, icon }) => (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-3 rounded-[14px] border border-line-strong bg-white p-3.5
                  transition-all has-checked:border-accent has-checked:bg-[#f3f5ff] has-checked:ring-2 has-checked:ring-accent/15
                  has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
              >
                <input
                  type="radio"
                  name="reporterType"
                  value={value}
                  checked={form.reporterType === value}
                  onChange={handleChange}
                  className="mt-1 size-4 accent-accent"
                />
                <span className="min-w-0">
                  <span className="flex items-center gap-1.5 text-[13.5px] font-semibold">
                    <Icon name={icon} className="size-4 text-muted" /> {label}
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-muted">{note}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="h-px bg-line" />

        <div className="space-y-5">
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
        </div>

        {isTester && (
          <>
            <div className="h-px bg-line" />
            <div className="space-y-5">
              <div className="flex items-center gap-2">
                <span className="grid size-7 place-items-center rounded-lg bg-[#eef1ff] text-accent">
                  <Icon name="search" className="size-4" />
                </span>
                <h2 className="text-[14px] font-semibold tracking-[-0.01em]">Tester details</h2>
                <span className="text-[11.5px] text-muted">· because you test the product</span>
              </div>
              <Field
                as="textarea"
                label="Steps to reproduce"
                rows={4}
                maxLength={5000}
                {...field('stepsToReproduce')}
              />
              <div className="grid gap-5 sm:grid-cols-2">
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
            </div>
          </>
        )}

        {error && <Message>{error.message}</Message>}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="text-[12px] leading-snug text-muted">
            You will get a reference like <strong className="font-semibold text-ink/75">REP-101</strong>{' '}
            right after sending.
          </p>
          <Button type="submit" disabled={sending} className="px-5 py-3">
            {sending ? 'Sending…' : 'Send report'} <Icon name="arrow-right" className="size-4" />
          </Button>
        </div>
      </form>
    </div>
  );
}
