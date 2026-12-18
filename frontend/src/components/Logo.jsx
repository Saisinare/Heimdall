// Two arcs, for the bridge that Heimdall guards.
export default function Logo({ className = 'size-7' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M2.5 18.5a9.5 9.5 0 0 1 19 0" className="stroke-ink" />
      <path d="M7.5 18.5a4.5 4.5 0 0 1 9 0" className="stroke-accent" />
    </svg>
  );
}

// The logo on a white tile, like an app icon.
export function LogoTile() {
  return (
    <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-line bg-white shadow-[0_10px_25px_-18px_rgba(35,27,18,0.45)]">
      <Logo className="size-8" />
    </span>
  );
}
