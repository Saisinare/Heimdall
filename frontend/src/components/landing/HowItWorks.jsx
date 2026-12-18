import ReportCard, { EXAMPLES } from './ReportCard.jsx';
import Reveal from './Reveal.jsx';
import Words from './Words.jsx';

export default function HowItWorks() {
  return (
    <section id="how" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 sm:px-10">
      <Reveal className="grid items-center gap-12 lg:grid-cols-[2fr_3fr]">
        <div>
          <h2 className="text-4xl leading-[1.1] font-medium tracking-tight sm:text-5xl">
            <Words text="One link, every bug," />
            <span className="text-accent">
              <Words text="in your users’ own words." start={4} />
            </span>
          </h2>
          <p className="rise mt-6 max-w-sm text-lg text-muted">
            Users just say what went wrong. Testers can add steps, results and severity. Everyone
            gets a reference to follow the progress.
          </p>
        </div>
        <div aria-hidden="true" className="pile stairs select-none">
          {EXAMPLES.slice(0, 5).map((example, index) => (
            <ReportCard key={example.title} example={example} number={index} />
          ))}
        </div>
      </Reveal>

      <Reveal className="mx-auto max-w-4xl py-28 text-center sm:py-40">
        <p className="text-3xl leading-snug font-medium tracking-tight text-balance sm:text-5xl sm:leading-tight">
          <Words text="Whether it is a tester with every step written down," />
          <span className="text-faded">
            <Words text="or a user who only knows that it broke," start={10} />
          </span>
          <Words text="Heimdall looks for the right team." start={19} />
        </p>
      </Reveal>
    </section>
  );
}
