import { Link } from 'react-router-dom';
import ReportCard, { EXAMPLES } from './ReportCard.jsx';
import Reveal from './Reveal.jsx';
import Words from './Words.jsx';

export default function Hero() {
  return (
    <Reveal className="px-4 pt-14 pb-24 text-center sm:pt-20">
      <h1 className="text-5xl leading-[1.06] font-medium tracking-tight text-balance sm:text-6xl lg:text-7xl">
        <Words text="Read, sort, and route" />
        <span className="block text-faded">
          <Words text="every bug report" start={4} />
        </span>
      </h1>

      <div aria-hidden="true" className="relative mx-auto mt-12 max-w-4xl select-none">
        <span className="tag absolute -top-5 left-[12%] z-10 -rotate-6 rounded-xl rounded-br-none bg-accent px-3 py-1 text-white">
          @tester
        </span>
        <span className="tag absolute -top-4 right-[10%] z-10 rotate-6 rounded-xl rounded-bl-none bg-[#0f7a4b] px-3 py-1 text-white [animation-delay:-1.5s]">
          @user
        </span>
        <div className="pile fan">
          {EXAMPLES.map((example, index) => (
            <ReportCard key={example.title} example={example} number={index} />
          ))}
        </div>
      </div>

      <div className="rise">
        <p className="mx-auto mt-8 max-w-md text-lg text-pretty">
          Share one link with your users. Heimdall suggests the right team, and you approve the Jira
          ticket.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-medium">
          <Link
            to="/signup"
            className="rounded-xl bg-accent px-6 py-3 text-lg text-white transition-colors hover:bg-accent-dark"
          >
            Add your organization
          </Link>
          <a href="#how" className="hover:text-accent">
            See how it works
          </a>
        </div>
      </div>
    </Reveal>
  );
}
