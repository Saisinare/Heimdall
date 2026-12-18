import { Link } from 'react-router-dom';
import HeroCards from '../components/HeroCards.jsx';
import { LogoTile } from '../components/Logo.jsx';

export default function HomePage() {
  return (
    <section className="relative min-h-235 px-4 pt-16 text-center xl:min-h-[max(45rem,calc(100vh-5.5rem))] xl:pt-24">
      <HeroCards />
      <div className="relative mx-auto max-w-2xl">
        <LogoTile />
        <h1 className="mt-8 text-5xl leading-[1.08] font-medium tracking-tight text-balance lg:text-6xl min-[1400px]:text-7xl">
          Read, sort, and route
          <span className="block text-faded">every bug report</span>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-pretty">
          Share one link with your users. Heimdall suggests the right team, and you approve the Jira
          ticket.
        </p>
        <Link
          to="/signup"
          className="mt-8 inline-block rounded-xl bg-accent px-6 py-3 text-lg font-medium text-white
            shadow-lg shadow-accent/25 transition-colors hover:bg-accent-dark
            focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Add your organization
        </Link>
        <p className="mx-auto mt-6 max-w-xs text-sm text-muted">
          Reporting a bug? Use the link your organization gave you.
        </p>
      </div>
    </section>
  );
}
