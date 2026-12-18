// The paper cards around the home page headline. They are only decoration, with example
// text, so screen readers skip them. Small screens show only the reports folder.

const REPORTS = [
  { title: 'Payment fails at checkout', team: 'Backend', status: 'In Progress', width: 'w-2/3' },
  { title: 'Menu covers the logo', team: 'Frontend', status: 'Open', width: 'w-1/3' },
];

const TEAMS = [
  { name: 'Backend', tilt: '-rotate-6', icon: 'M4 5h16v5H4zM4 14h16v5H4zM8 7.5h.01M8 16.5h.01' },
  { name: 'Frontend', tilt: 'rotate-3 -translate-y-2', icon: 'M3 5h18v14H3zM3 9.5h18M6 7.2h.01' },
  { name: 'Mobile', tilt: 'rotate-6 translate-y-1', icon: 'M7 3h10v18H7zM11 18h2' },
];

function Icon({ path, className }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
      strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={path} />
    </svg>
  );
}

// A card with a small tab on top, like a paper folder.
function Folder({ title, className, children }) {
  return (
    <div className={`absolute ${className}`}>
      <div className="ml-5 h-4 w-28 rounded-t-xl border border-b-0 border-line bg-white" />
      <div className="card -mt-px rounded-b-none p-5 pb-8">
        <p className="mb-4 text-lg font-medium">{title}</p>
        {children}
      </div>
    </div>
  );
}

export default function HeroCards() {
  return (
    <div aria-hidden="true" className="pointer-events-none text-left select-none">
      <div className="absolute top-14 left-[4%] hidden xl:block">
        <p className="w-52 -rotate-3 bg-note p-5 pt-8 pb-14 font-note text-lg leading-snug shadow-xl shadow-ink/10">
          I was charged twice, but my order never went through!
        </p>
        <span className="absolute -top-1.5 left-1/2 size-4 rounded-full bg-red-600 shadow-md" />
        <span className="card absolute -bottom-9 -left-3 grid size-18 rotate-3 place-items-center">
          <span className="grid size-9 place-items-center rounded-lg bg-accent text-white">
            <Icon path="M5 12.5l4.5 4.5L19 7.5" className="size-6" />
          </span>
        </span>
      </div>

      <div className="absolute top-16 right-[4%] hidden w-64 rotate-6 xl:block">
        <div className="card p-5">
          <p className="pl-4 text-lg font-medium">To review</p>
          <div className="mt-4 rounded-xl border border-line p-3 text-sm">
            <p className="font-medium">App closes by itself</p>
            <p className="mt-1 text-muted">Suggested team</p>
            <p className="mt-2 inline-block rounded-md bg-accent/10 px-2 py-0.5 font-medium text-accent">
              Mobile
            </p>
          </div>
        </div>
        <span className="card absolute top-6 -left-12 grid size-18 -rotate-12 place-items-center">
          <Icon path="M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18" className="size-9" />
        </span>
      </div>

      <Folder
        title="Today’s reports"
        className="inset-x-0 -bottom-6 mx-auto w-80 rotate-2 xl:right-auto xl:left-[4%] xl:mx-0"
      >
        <div className="space-y-3">
          {REPORTS.map(({ title, team, status, width }) => (
            <div key={title} className="rounded-xl border border-line p-3 text-sm">
              <p className="font-medium">{title}</p>
              <div className="mt-2 flex items-center gap-3 text-muted">
                {team}
                <span className="h-1 grow rounded-full bg-line">
                  <span className={`block h-full rounded-full bg-accent ${width}`} />
                </span>
                {status}
              </div>
            </div>
          ))}
        </div>
      </Folder>

      <Folder title="Your teams" className="right-[4%] -bottom-6 hidden w-80 -rotate-3 xl:block">
        <div className="flex justify-between">
          {TEAMS.map(({ name, tilt, icon }) => (
            <div key={name} className={`card grid size-22 place-items-center p-3 ${tilt}`}>
              <Icon path={icon} className="size-8 text-accent" />
              <span className="text-xs font-medium">{name}</span>
            </div>
          ))}
        </div>
      </Folder>
    </div>
  );
}
