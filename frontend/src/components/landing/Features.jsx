import Icon from '../Icon.jsx';
import Reveal from './Reveal.jsx';
import Words from './Words.jsx';

// "picture" is a small example of what the feature looks like.
const FEATURES = [
  {
    title: 'It says why',
    text: 'Each suggestion shows the sentence it matched, so you never have to guess.',
    look: 'bg-white',
    picture: (
      <div className="card rotate-2 p-5 text-left">
        <p className="text-xl font-medium">Backend</p>
        <p className="mt-1 text-muted">
          Closest to “A payment failed”. Shared words: payment, charged
        </p>
      </div>
    ),
  },
  {
    title: 'It notices repeats',
    text: 'Reports that sound alike are shown together, so one bug gets one ticket.',
    look: 'bg-accent text-white',
    picture: (
      <div className="relative h-32 w-64 text-ink">
        <p className="card absolute top-0 left-0 -rotate-6 p-4">I was charged twice</p>
        <p className="card absolute right-0 bottom-0 rotate-3 p-4">Paid, but no order</p>
      </div>
    ),
  },
  {
    title: 'You decide',
    text: 'Approve it, change the team, link it to an earlier report or reject it.',
    look: 'bg-note',
    picture: (
      <div className="flex -rotate-2 gap-3 font-medium">
        <span className="rounded-xl bg-ink px-5 py-3 text-white">Approve</span>
        <span className="rounded-xl bg-white px-5 py-3 text-danger">Reject</span>
      </div>
    ),
  },
  {
    title: 'The ticket lands in your Jira',
    text: 'Connect your own Jira Cloud. Approved reports become tickets with a team label.',
    look: 'bg-ink text-white',
    picture: (
      <div className="flex rotate-1 items-center gap-3 rounded-2xl bg-white/10 p-5">
        <Icon name="check" className="size-8 text-note" />
        <span>Ticket created · team-backend</span>
      </div>
    ),
  },
];

export default function Features() {
  return (
    <section id="features" className="mx-auto max-w-5xl px-5 py-24 sm:px-10">
      <Reveal className="text-center">
        <h2 className="text-4xl leading-[1.1] font-medium tracking-tight sm:text-5xl">
          <Words text="Suggested by Heimdall," />
          <span className="block text-faded">
            <Words text="decided by you" start={3} />
          </span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-5 md:grid-cols-2">
        {FEATURES.map(({ title, text, look, picture }, index) => (
          // Every second card sits lower, like bricks.
          <Reveal key={title} className={index % 2 ? 'md:translate-y-16' : ''}>
            <article className={`rise overflow-hidden rounded-3xl border border-line ${look}`}
              style={{ '--wait': '0s' }}>
              <div aria-hidden="true" className="grid h-64 place-items-center p-6">
                {picture}
              </div>
              <div className="p-7 pt-0">
                <h3 className="text-2xl font-medium">{title}</h3>
                <p className="mt-2 text-pretty opacity-85">{text}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
