// Faint grid lines and small paper slips at the top of a team card. Decoration only.
const SLIPS = [
  { place: 'top-3 right-16 rotate-2', look: 'bg-white', line: 'bg-line' },
  { place: 'top-12 right-4 -rotate-3', look: 'bg-emerald-50 border-emerald-200', line: 'bg-emerald-200' },
  { place: 'top-22 -right-8 rotate-2', look: 'bg-white', line: 'bg-line' },
];

// "number" moves the coloured slip, so that cards next to each other look different.
export default function CardArt({ number }) {
  return (
    <div aria-hidden="true" className="grid-lines absolute inset-0">
      {SLIPS.map(({ place }, index) => {
        const { look, line } = SLIPS[(index + number) % SLIPS.length];
        return (
          <div
            key={place}
            className={`absolute flex w-36 items-center gap-2 rounded-lg border border-line p-2.5 shadow-md shadow-ink/5 ${place} ${look}`}
          >
            <span className={`size-3 rounded-sm ${line}`} />
            <span className={`h-1.5 w-5 rounded-full ${line}`} />
            <span className={`h-1.5 grow rounded-full ${line}`} />
          </div>
        );
      })}
    </div>
  );
}
