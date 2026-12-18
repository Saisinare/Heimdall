import Icon from './Icon.jsx';

// The slim bar above the workspace with the breadcrumb for the current screen.
export default function TopBar({ crumbs, onOpenMenu }) {
  return (
    <header className="flex h-[60px] shrink-0 items-center justify-between gap-3 px-3 sm:px-5 lg:pr-6 lg:pl-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation"
          title="Open navigation"
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[11px] text-[#8a837a]
            hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-accent lg:hidden"
        >
          <Icon name="panel" className="size-[21px]" />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[15px] leading-none">
          {crumbs.map((crumb, index) => (
            <span key={`${crumb}-${index}`} className="flex min-w-0 items-center gap-2">
              {index > 0 && (
                <Icon
                  name="chevron-right"
                  className="size-3.5 shrink-0 text-[#b1aaa1]"
                  strokeWidth={2}
                />
              )}
              <span
                className={`truncate ${
                  index === crumbs.length - 1
                    ? 'font-semibold tracking-[-0.01em] text-ink'
                    : 'font-medium text-[#989188]'
                }`}
              >
                {crumb}
              </span>
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
