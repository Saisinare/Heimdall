import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

// Heading row above a grid: title on the left, circular search and a grid/list switch
// on the right, matching the calm toolbar in the reference.
export default function CollectionHeader({
  title,
  subtitle,
  searchOpen,
  onToggleSearch,
  search,
  onSearchChange,
  searchPlaceholder = 'Search…',
  viewMode,
  onViewChange,
  children,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[22px] leading-tight font-semibold tracking-[-0.025em] text-ink sm:text-[24px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-muted">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        {children}
        {onToggleSearch && (
          <div
            className={`flex items-center overflow-hidden rounded-full border border-line bg-white transition-[width] duration-200 ${
              searchOpen ? 'w-[190px] sm:w-[230px]' : 'w-9'
            }`}
          >
            <button
              type="button"
              onClick={onToggleSearch}
              aria-label={searchOpen ? 'Close search' : 'Search'}
              aria-expanded={searchOpen}
              title={searchOpen ? 'Close search' : 'Search'}
              className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-full text-ink/75
                transition-colors hover:bg-paper hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
            >
              <Icon name={searchOpen ? 'x' : 'search'} className="size-[17px]" strokeWidth={1.8} />
            </button>
            {searchOpen && (
              <input
                ref={inputRef}
                type="search"
                value={search}
                onChange={(event) => onSearchChange(event.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="h-9 min-w-0 flex-1 bg-transparent pr-3 text-[13px] text-ink outline-none placeholder:text-faded"
              />
            )}
          </div>
        )}

        {viewMode !== undefined && onViewChange && (
          <div
            role="group"
            aria-label="Layout"
            className="flex items-center gap-0.5 rounded-[12px] border border-line bg-card p-1"
          >
            <button
              type="button"
              onClick={() => onViewChange('list')}
              aria-label="List view"
              aria-pressed={viewMode === 'list'}
              title="List view"
              className={`grid size-8 cursor-pointer place-items-center rounded-[9px] transition-all ${
                viewMode === 'list'
                  ? 'bg-white text-ink shadow-[0_2px_7px_rgba(38,30,20,0.12)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Icon name="list" className="size-[17px]" />
            </button>
            <button
              type="button"
              onClick={() => onViewChange('grid')}
              aria-label="Grid view"
              aria-pressed={viewMode === 'grid'}
              title="Grid view"
              className={`grid size-8 cursor-pointer place-items-center rounded-[9px] transition-all ${
                viewMode === 'grid'
                  ? 'bg-white text-ink shadow-[0_2px_7px_rgba(38,30,20,0.12)]'
                  : 'text-muted hover:text-ink'
              }`}
            >
              <Icon name="grid" className="size-[16px]" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
