import Icon, { ICONS } from '../Icon.jsx';
import { EXAMPLES } from './ReportCard.jsx';
import Reveal from './Reveal.jsx';

// A bright band with sliding text. Icons fall in and land at the bottom.
export default function BugBand() {
  return (
    <div aria-hidden="true" className="mx-auto max-w-6xl px-5 py-24 select-none sm:px-10">
      <Reveal className="relative h-96 overflow-hidden rounded-3xl bg-[#d9ff4a]">
        <div className="slide pt-10 text-4xl font-medium tracking-tight sm:text-6xl">
          {[...EXAMPLES, ...EXAMPLES].map(({ title, icon, colours }, index) => (
            <span key={index} className="flex shrink-0 items-center gap-5 pr-5 whitespace-nowrap">
              {title}
              <span className={`grid size-12 place-items-center rounded-xl sm:size-16 ${colours}`}>
                <Icon name={icon} className="size-2/3" />
              </span>
            </span>
          ))}
        </div>
        <div className="absolute inset-x-6 bottom-5 flex flex-wrap-reverse gap-3 sm:flex-nowrap sm:justify-between">
          {ICONS.map((name, index) => (
            <span
              key={name}
              style={{ '--i': (index * 3) % ICONS.length }}
              className="drop grid size-14 place-items-center rounded-full bg-white lg:size-20 sm:odd:mb-12"
            >
              <Icon name={name} className="size-1/2" />
            </span>
          ))}
        </div>
      </Reveal>
    </div>
  );
}
