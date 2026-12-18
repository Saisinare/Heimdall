import { getSettings, updateJira } from '../api/admin.js';
import Button from '../components/Button.jsx';
import Field from '../components/Field.jsx';
import Message from '../components/Message.jsx';
import PageTitle from '../components/PageTitle.jsx';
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

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 card p-6 sm:p-8"
    >
      <h2 className="text-xl font-semibold">Jira</h2>
      {!values.hasToken && (
        <Message kind="warning">
          Not connected yet. Until then, approved reports go to a fake Jira for trying things out.
        </Message>
      )}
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
      {result && <Message kind={result.kind}>{result.text}</Message>}
      <Button type="submit" disabled={sending}>
        {sending ? 'Checking with Jira…' : 'Test and save'}
      </Button>
    </form>
  );
}

export default function AdminSettingsPage() {
  const { data, error, loading, reload } = useLoad(getSettings);

  if (loading) return <p className="text-muted">Loading settings…</p>;
  if (error) {
    return (
      <div className="space-y-4">
        <Message>{error.message}</Message>
        <Button onClick={reload}>Try again</Button>
      </div>
    );
  }

  const link = `${window.location.origin}/o/${data.slug}`;
  return (
    <div className="max-w-2xl space-y-8">
      <PageTitle>Settings</PageTitle>
      <section className="card p-6 sm:p-8">
        <h2 className="text-xl font-semibold">Your report link</h2>
        <p className="mt-1 text-muted">Share this with your users and testers.</p>
        <a href={link} className="mt-3 block wrap-break-word text-accent underline">
          {link}
        </a>
      </section>
      <JiraForm jira={data.jira} />
    </div>
  );
}
