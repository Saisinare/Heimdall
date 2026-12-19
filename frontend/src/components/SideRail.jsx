import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getLogin, signOut } from '../api/admin.js';
import Icon from './Icon.jsx';
import Logo from './Logo.jsx';
import { PortraitAvatar } from './Avatar.jsx';

// The narrow navigation rail on the left. The sub-pages of each section live in the
// workspace tabs at the top.
export default function SideRail({
  expanded = false,
  onToggleExpand,
  assistantOpen = false,
  onToggleAssistant,
  mobile = false,
  onNavigate,
  onCloseMobile,
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);
  const login = getLogin();
  const slug = location.pathname.match(/^\/o\/([^/]+)/)?.[1] ?? login?.organization?.slug;
  const hasSlug = Boolean(slug);
  const reportLink = hasSlug ? `/o/${slug}` : '/login';

  // An admin's own report form, even while looking at another organization's page.
  const ownForm = login && `/o/${login.organization?.slug}`;

  const params = new URLSearchParams(location.search);
  const reportView = params.get('view') || 'all';
  const { pathname } = location;
  const isReportList = pathname === '/admin/reports';
  const isReportDetail = pathname.startsWith('/admin/reports/');
  const wide = expanded || mobile;

  let activeSection = '';
  if (isReportDetail) {
    activeSection = 'reports';
  } else if (isReportList) {
    if (reportView === 'pending' || reportView === 'ticket') activeSection = 'jira';
    else activeSection = 'reports';
  } else if (pathname.startsWith('/admin/teams')) {
    activeSection = 'teams';
  } else if (pathname.startsWith('/admin/settings')) {
    activeSection = location.hash === '#jira' ? 'jira' : 'reports';
  } else if (pathname === ownForm || pathname === `${ownForm}/status`) {
    activeSection = 'report-bug';
  } else if (/^\/o\/[^/]+/.test(pathname) && !login) {
    activeSection = 'reports';
  }

  const items = [
    { key: 'reports', icon: 'megaphone', label: 'Reports', to: '/admin/reports' },
    login && { key: 'report-bug', icon: 'file-text', label: 'Report a bug', to: ownForm },
    { key: 'jira', icon: 'share', label: 'Jira', to: '/admin/reports?view=ticket' },
    { key: 'teams', icon: 'users', label: 'Teams', to: '/admin/teams' },
  ].filter(Boolean);

  useEffect(() => {
    if (!accountOpen) return;
    const close = (event) => {
      if (!accountRef.current?.contains(event.target)) setAccountOpen(false);
    };
    const onKey = (event) => event.key === 'Escape' && setAccountOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', onKey);
    };
  }, [accountOpen]);

  function handleNavigate() {
    setAccountOpen(false);
    onNavigate?.();
  }

  function handleSignOut() {
    setAccountOpen(false);
    signOut();
    navigate('/login');
    onCloseMobile?.();
  }

  function handleChat() {
    onToggleAssistant?.();
    if (mobile) onCloseMobile?.();
  }

  return (
    <aside
      aria-label="Primary navigation"
      className={`relative z-30 flex h-full shrink-0 flex-col border-r border-line/70 bg-paper transition-[width] duration-200 ${
        wide ? 'w-[218px]' : 'w-[60px]'
      }`}
    >
      <div className={`flex h-[60px] shrink-0 items-center ${wide ? 'gap-2 px-3' : 'justify-center'}`}>
        <button
          type="button"
          onClick={mobile ? onCloseMobile : onToggleExpand}
          aria-label={mobile ? 'Close navigation' : expanded ? 'Collapse navigation' : 'Expand navigation'}
          title={mobile ? 'Close navigation' : expanded ? 'Collapse navigation' : 'Expand navigation'}
          className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-[12px] text-[#8a837a]
            transition-colors hover:bg-white/80 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <Icon name={mobile ? 'x' : 'panel'} className="size-[21px]" />
        </button>
        {wide && (
          <Link to="/" onClick={handleNavigate} className="flex min-w-0 items-center gap-2 text-ink">
            <Logo className="size-[22px]" />
            <span className="truncate text-[15px] font-semibold tracking-[-0.02em]">Heimdall</span>
          </Link>
        )}
      </div>

      <nav className="no-scrollbar flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-2.5 pt-4">
        {items.map((item) => {
          const active = activeSection === item.key;
          return (
            <Link
              key={item.key}
              to={item.to}
              onClick={handleNavigate}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
              title={wide ? undefined : item.label}
              className={`group relative flex h-10 shrink-0 items-center rounded-[12px] outline-none transition-colors
                focus-visible:ring-2 focus-visible:ring-accent
                ${
                  active
                    ? 'bg-white text-ink'
                    : 'text-[#8b847b] hover:bg-white/70 hover:text-ink'
                }`}
            >
              <span className="grid size-10 shrink-0 place-items-center">
                <Icon name={item.icon} className="size-[21px]" strokeWidth={active ? 1.85 : 1.65} />
              </span>
              {wide && (
                <span className={`truncate pr-2 text-[13.5px] ${active ? 'font-semibold' : 'font-medium'}`}>
                  {item.label}
                </span>
              )}
              {!wide && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-[52px] z-50 hidden rounded-lg bg-ink px-2.5 py-1.5
                    text-[12px] font-medium whitespace-nowrap text-white shadow-lg group-hover:block"
                >
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={handleChat}
          aria-label={assistantOpen ? 'Close assistant' : 'Open assistant'}
          aria-pressed={assistantOpen}
          title={wide ? undefined : assistantOpen ? 'Close assistant' : 'Assistant'}
          className={`group relative flex h-10 w-full shrink-0 cursor-pointer items-center rounded-[12px] outline-none
            transition-colors focus-visible:ring-2 focus-visible:ring-accent
            ${
              assistantOpen
                ? 'bg-ink text-white'
                : 'text-[#8b847b] hover:bg-white/70 hover:text-ink'
            }`}
        >
          <span className="grid size-10 shrink-0 place-items-center">
            <Icon name="chats" className="size-[21px]" strokeWidth={assistantOpen ? 1.85 : 1.65} />
          </span>
          {wide && (
            <span
              className={`truncate pr-2 text-[13.5px] ${assistantOpen ? 'font-semibold' : 'font-medium'}`}
            >
              Assistant
            </span>
          )}
          {!wide && (
            <span
              role="tooltip"
              className="pointer-events-none absolute left-[52px] z-50 hidden rounded-lg bg-ink px-2.5 py-1.5
                text-[12px] font-medium whitespace-nowrap text-white shadow-lg group-hover:block"
            >
              {assistantOpen ? 'Close assistant' : 'Assistant'}
            </span>
          )}
        </button>
      </nav>

      <div ref={accountRef} className="relative mt-2 shrink-0 px-2.5 pt-2 pb-3">
        {accountOpen && (
          <div
            role="menu"
            className={`absolute bottom-[62px] z-50 w-[236px] rounded-2xl border border-line bg-white p-2
              shadow-[0_22px_50px_-18px_rgba(32,25,18,0.35)] ${wide ? 'left-2.5' : 'left-[52px]'}`}
          >
            {login ? (
              <>
                <div className="px-2.5 pt-2 pb-2">
                  <p className="truncate text-[13.5px] font-semibold">{login.organization?.name}</p>
                  <p className="truncate text-[12px] text-muted">/{login.organization?.slug} · Admin</p>
                </div>
                <div className="my-1 h-px bg-line" />
                <Link
                  to="/admin/settings"
                  onClick={handleNavigate}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium hover:bg-paper"
                >
                  <Icon name="settings" className="size-4 text-muted" /> Settings
                </Link>
                <Link
                  to="/admin/teams"
                  onClick={handleNavigate}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium hover:bg-paper"
                >
                  <Icon name="users" className="size-4 text-muted" /> Teams
                </Link>
                {hasSlug && (
                  <Link
                    to={reportLink}
                    onClick={handleNavigate}
                    role="menuitem"
                    className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium hover:bg-paper"
                  >
                    <Icon name="file-text" className="size-4 text-muted" /> Report link
                  </Link>
                )}
                <div className="my-1 h-px bg-line" />
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium text-danger hover:bg-red-50"
                >
                  <Icon name="logout" className="size-4" /> Sign out
                </button>
              </>
            ) : (
              <>
                <div className="px-2.5 pt-2 pb-2">
                  <p className="text-[13.5px] font-semibold">Welcome to Heimdall</p>
                  <p className="text-[12px] text-muted">Sign in to manage reports and teams.</p>
                </div>
                <div className="my-1 h-px bg-line" />
                <Link
                  to="/login"
                  onClick={handleNavigate}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium hover:bg-paper"
                >
                  <Icon name="user" className="size-4 text-muted" /> Log in
                </Link>
                <Link
                  to="/signup"
                  onClick={handleNavigate}
                  role="menuitem"
                  className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium hover:bg-paper"
                >
                  <Icon name="plus" className="size-4 text-muted" /> Add your organization
                </Link>
              </>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => setAccountOpen((open) => !open)}
          aria-label={login ? `Account menu for ${login.organization?.name}` : 'Account menu'}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          title={wide ? undefined : login ? login.organization?.name : 'Account'}
          className={`flex h-10 items-center rounded-[12px] outline-none transition
            focus-visible:ring-2 focus-visible:ring-accent ${wide ? 'w-full gap-2.5' : 'w-10 justify-center'}`}
        >
          <PortraitAvatar className="size-9 rounded-[10px] ring-2 ring-white shadow-[0_2px_8px_rgba(30,22,15,0.18)]" />
          {wide && (
            <span className="min-w-0 text-left">
              <span className="block truncate text-[13px] leading-tight font-semibold">
                {login ? login.organization?.name : 'Account'}
              </span>
              <span className="block truncate text-[11.5px] leading-tight text-muted">
                {login ? 'Admin' : 'Sign in'}
              </span>
            </span>
          )}
        </button>
      </div>
    </aside>
  );
}
