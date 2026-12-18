import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import Words from './Words.jsx';

export default function Ending() {
  return (
    <section className="mx-auto grid max-w-6xl gap-5 px-5 pb-16 sm:px-10 md:grid-cols-2">
      <Reveal className="flex min-h-96 flex-col items-start justify-end rounded-3xl bg-accent p-8 text-white sm:p-10">
        <h2 className="text-4xl leading-[1.1] font-medium tracking-tight text-balance sm:text-5xl">
          <Words text="Give your bugs a way in" />
        </h2>
        <p className="rise mt-4 max-w-sm text-lg">
          Sign up, share your link, and try it with the built-in practice Jira.
        </p>
        <Link
          to="/signup"
          className="mt-7 rounded-xl bg-white px-6 py-3 text-lg font-medium text-ink hover:bg-paper
            focus-visible:outline-white"
        >
          Add your organization
        </Link>
      </Reveal>

      <Reveal className="card flex min-h-96 flex-col items-start justify-end rounded-3xl p-8 sm:p-10">
        <h2 className="text-4xl leading-[1.1] font-medium tracking-tight text-balance sm:text-5xl">
          <Words text="Found a bug yourself?" />
        </h2>
        <p className="rise mt-4 max-w-sm text-lg text-muted">
          Use the link that the organization gave you. It opens a short form, and you do not need an
          account.
        </p>
      </Reveal>
    </section>
  );
}
