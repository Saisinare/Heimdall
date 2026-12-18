import Icon, { ICONS } from '../Icon.jsx';
import { EXAMPLES } from './ReportCard.jsx';
import Reveal from './Reveal.jsx';
import Words from './Words.jsx';

// The same tiles twice, so the row can slide for ever without a gap.
const TILES = [...ICONS, ...ICONS];

function Row({ back = false }) {
  return (
    <div aria-hidden="true" className="overflow-hidden py-10">
      <div className={`slide wave ${back ? 'back' : ''}`}>
        {TILES.map((name, index) => (
          <span
            key={index}
            style={{ '--i': index % ICONS.length }}
            className={`mx-3 grid size-20 shrink-0 place-items-center rounded-2xl shadow-lg shadow-ink/10
              sm:mx-5 sm:size-24 ${EXAMPLES[(index % ICONS.length) % EXAMPLES.length].colours}`}
          >
            <Icon name={name} className="size-10 sm:size-12" />
          </span>
        ))}
      </div>
    </div>
  );
}

export default function TeamWave() {
  return (
    <section id="teams" className="scroll-mt-16 py-12">
      <Row />
      <Reveal className="px-5 py-8 text-center">
        <h2 className="text-4xl leading-[1.1] font-medium tracking-tight text-balance sm:text-6xl">
          <Words text="Every bug has a team" />
        </h2>
        <p className="rise mx-auto mt-5 max-w-md text-lg text-muted">
          Describe what each team fixes in plain sentences. There are no keyword lists to look after.
        </p>
      </Reveal>
      <Row back />
    </section>
  );
}
