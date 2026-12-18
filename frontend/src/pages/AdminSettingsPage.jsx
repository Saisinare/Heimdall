import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getSettings, updateJira } from '../api/admin.js';
import Button from '../components/Button.jsx';
import CollectionHeader from '../components/CollectionHeader.jsx';
import Field from '../components/Field.jsx';
import Icon from '../components/Icon.jsx';
import Message from '../components/Message.jsx';
import { useForm } from '../useForm.js';
import { useLoad } from '../useLoad.js';

function JiraForm({ jira }) {
  const { values, setValues, result, sending, field, handleSubmit } = useForm(
    { ...jira, token: '' },
    async (form) => {
      const saved = await updateJira(form);
      setValues({ ...saved.jira, token: '' }); // never keep the token on the page
      return 'Connected. Approved reports now go to your Jira.';
    },
  );

  const connected = Boolean(values.hasToken);

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-[20px] border border-line bg-white p-5 shadow-[0_18px_45px_-38px_rgba(35,27,18,0.4)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-[13px] bg-[#eef1ff] text-accent">
            <Icon name="automations" className="size-[21px]" />
          </span>
          <div>
            <h2 className="text-[19px] leading-tight font-semibold tracking-[-0.025em]">Jira</h2>
            <p className="mt-0.5 text-[12.5px] text-muted">
              Send approved reports to your own Jira Cloud.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] leading-none font-semibold whitespace-nowrap ${
            connected
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-orange-200 bg-orange-50 text-orange-800'
          }`}
        >
          <span className={`size-1.5 rounded-full ${connected ? 'bg-emerald-500' : 'bg-orange-500'}`} />
          {connected ? 'Connected' : 'Practice mode'}
        </span>
      </div>

      {!connected && (
        <div className="mt-4">
          <Message kind="warning">
            Not connected yet. Until then, approved reports go to a fake Jira for trying things out.
          </Message>
        </div>
      )}

      <div className="mt-5 space-y-4">
        <Field
          label="Jira address"
          hint="Such as https://yourname.atlassian.net"
          type="url"
          required
          {...field('baseUrl')}
        />
        <Field label="Jira email" type="email" required {...field('email')} />
        <Field
          label="API token"
          hint={
            values.hasToken
              ? 'A token is saved. Leave this empty to keep it.'
              : 'Make one in your Atlassian account, under Security. We store it encrypted.'
          }
          type="password"
          autoComplete="off"
          required={!values.hasToken}
          {...field('token')}
        />
        <Field
          label="Space key"
          hint="The letters at the start of your ticket names, such as KAN"
          required
          {...field('projectKey')}
        />
      </div>

      {result && (
        <div className="mt-4">
          <Message kind={result.kind}>{result.text}</Message>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Button type="submit" disabled={sending}>
          {sending ? 'Checking with Jira…' : 'Test and save'}
        </Button>
        <p className="text-[11.5px] leading-snug text-muted">
          Tested before saving. The token stays encrypted.
        </p>
      </div>
    </form>
  );
}

function LinkCard({ data }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState('');
  const link = `${window.location.origin}/o/${data.slug}`;

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copyLink() {
    setCopyError('');
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setCopyError('Could not copy automatically. Select the link and copy it.');
    }
  }

  return (
    <section
      id="link"
      className="scroll-mt-5 overflow-hidden rounded-[20px] border border-line bg-white"
    >
      <div className="relative overflow-hidden bg-[#2f49cf] px-5 py-6 text-white sm:px-6">
        <p className="text-[9px] font-bold tracking-[0.18em] text-white/70 uppercase">
          Your report link
        </p>
        <p className="mt-2 max-w-[330px] font-serif text-[30px] leading-[1] tracking-[-0.01em]">
          One link. Every bug, in your users’ own words.
        </p>
        <p className="mt-3 max-w-[330px] text-[12.5px] leading-relaxed text-white/75">
          Share this with your users and testers. They do not need an account, and each report gets
          a reference to follow.
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-16 size-52 rounded-full border-[22px] border-white/10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 right-5 size-20 rounded-full bg-[#ff66b4]/80 blur-[1px]"
        />
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-[10.5px] font-bold tracking-[0.13em] text-muted uppercase">Share this link</p>
        <a
          href={link}
          className="mt-2 block rounded-xl border border-line bg-paper px-3.5 py-3 text-[13.5px] leading-snug font-semibold text-accent underline decoration-accent/35 underline-offset-4 wrap-break-word hover:border-accent/40"
        >
          {link}
        </a>
        {copyError && <p className="mt-2 text-[12px] font-medium text-danger">{copyError}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <Button onClick={copyLink} className="min-w-[122px]">
            <Icon name={copied ? 'check' : 'copy'} className="size-4" />
            {copied ? 'Copied' : 'Copy link'}
          </Button>
          <a
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-white px-4 py-2.5
              text-[13.5px] leading-none font-semibold text-ink transition-colors hover:border-ink hover:bg-paper"
          >
            Open form <Icon name="external" className="size-4" />
          </a>
        </div>
        <div className="mt-5 flex items-start gap-2.5 rounded-[14px] bg-card px-3.5 py-3">
          <Icon name="globe" className="mt-0.5 size-4 shrink-0 text-muted" />
          <p className="text-[12px] leading-relaxed text-muted">
            Anyone with this link can send a report to <strong className="font-semibold text-ink/80">{data.name}</strong>.
            They can also{' '}
            <Link to={`/o/${data.slug}/status`} className="font-semibold text-accent underline underline-offset-2">
              check a report status
            </Link>{' '}
            with their reference.
          </p>
        </div>
      </div>
    </section>
  );
}

function SettingsSkeleton() {
  return (
    <div className="mt-5 grid animate-pulse items-start gap-5 xl:grid-cols-2" aria-label="Loading settings">
      <div className="h-[410px] rounded-[20px] bg-card" />
      <div className="h-[500px] rounded-[20px] bg-card" />
    </div>
  );
}

export default function AdminSettingsPage() {
  const { data, error, loading, reload } = useLoad(getSettings);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash && data) {
      document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash, data]);

  const header = (
    <CollectionHeader
      title="Settings"
      subtitle="Share your report link, and connect Jira when you are ready for real tickets."
    />
  );

  if (loading) {
    return (
      <div className="px-4 pt-5 pb-10 sm:px-6 lg:px-7">
        {header}
        <SettingsSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-4 pt-5 pb-10 sm:px-6 lg:px-7">
        {header}
        <div className="mt-5 max-w-xl space-y-4">
          <Message>{error.message}</Message>
          <Button onClick={reload}>Try again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5 pb-10 sm:px-6 lg:px-7">
      {header}
      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <LinkCard data={data} />
        <div id="jira" className="scroll-mt-5">
          <JiraForm jira={data.jira} />
        </div>
      </div>
    </div>
  );
}
