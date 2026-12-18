import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

// The row of sections at the top of the main workspace. It stays in one place
// while the content below scrolls, and scrolls sideways on narrow screens.
export default function WorkspaceTabs({ tabs }) {
  return (
    <nav
      aria-label="Workspace sections"
      className="no-scrollbar flex shrink-0 items-stretch gap-0.5 overflow-x-auto border-b border-line bg-panel px-3 sm:px-5"
    >
      {tabs.map((tab) => {
        const className = `relative flex h-[54px] shrink-0 items-center gap-2 px-3 text-[14px] font-medium
          whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-t-lg
          ${tab.active ? 'font-semibold text-ink' : 'text-muted hover:text-ink'}`;

        const content = (
          <>
            <Icon name={tab.icon} className="size-[17px]" />
            <span>{tab.label}</span>
            {tab.badge > 0 && (
              <span
                className={`grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[10.5px] leading-none font-semibold ${
                  tab.active ? 'bg-ink text-white' : 'bg-line text-muted'
                }`}
              >
                {tab.badge}
              </span>
            )}
            {tab.active && (
              <span className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-ink" />
            )}
          </>
        );

        if (tab.onClick) {
          return (
            <button
              key={tab.key}
              type="button"
              onClick={tab.onClick}
              aria-pressed={tab.pressed}
              title={tab.title}
              className={`${className} cursor-pointer`}
            >
              {content}
            </button>
          );
        }

        return (
          <Link
            key={tab.key}
            to={tab.to}
            onClick={tab.onLinkClick}
            aria-current={tab.active ? 'page' : undefined}
            className={className}
          >
            {content}
          </Link>
        );
      })}
    </nav>
  );
}
