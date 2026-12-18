import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <section className="max-w-2xl space-y-6">
      <h1 className="text-4xl font-semibold tracking-tight">Send every bug to the right team</h1>
      <p className="text-lg text-muted">
        Give your users and testers one link. Heimdall reads each report and suggests a team. You
        approve it, and the ticket appears in your Jira.
      </p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          to="/signup"
          className="rounded-md bg-accent px-4 py-2.5 font-medium text-white hover:bg-accent-dark"
        >
          Add your organization
        </Link>
        <Link to="/admin" className="font-medium text-accent underline">
          Log in
        </Link>
      </div>
      <p className="text-muted">
        Want to report a bug? Use the link your organization gave you.
      </p>
    </section>
  );
}
