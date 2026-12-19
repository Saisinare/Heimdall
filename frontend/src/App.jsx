import { useEffect, useState } from 'react';
import { Link, Navigate, Outlet, Route, Routes, useLocation, useMatch } from 'react-router-dom';
import { getLogin } from './api/admin.js';
import AdminLayout from './components/AdminLayout.jsx';
import AssistantPanel from './components/AssistantPanel.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import SideRail from './components/SideRail.jsx';
import TopBar from './components/TopBar.jsx';
import WorkspaceTabs from './components/WorkspaceTabs.jsx';
import AdminReportPage from './pages/AdminReportPage.jsx';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminSettingsPage from './pages/AdminSettingsPage.jsx';
import AdminTeamsPage from './pages/AdminTeamsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LogInPage from './pages/LogInPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import StatusPage from './pages/StatusPage.jsx';

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = (event) => setMatches(event.matches);
    setMatches(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [query]);

  return matches;
}

function NotFound() {
  return (
    <div className="px-5 py-10 sm:px-7">
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-muted">That address does not belong to a page in this workspace.</p>
      <Link
        to="/"
        className="mt-6 inline-flex rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-accent"
      >
        Back to overview
      </Link>
    </div>
  );
}

// The whole app sits in one calm workspace: left icon rail, top breadcrumb, a tabbed
// sheet in the middle, and the assistant panel on the right.
export default function App() {
  const location = useLocation();
  const isWide = useMediaQuery('(min-width: 1280px)');
  const [railExpanded, setRailExpanded] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(() => window.innerWidth >= 1280);
  const slugMatch = useMatch('/o/:slug/*');
  const login = getLogin();

  useEffect(() => {
    setAssistantOpen(isWide);
  }, [isWide]);

  useEffect(() => {
    setMobileRailOpen(false);
    if (!isWide) setAssistantOpen(false);
  }, [location.pathname, location.search, isWide]);

  const { pathname, hash } = location;

  // The public landing page is its own full page: no rail, tabs or assistant.
  if (pathname === '/') return <HomePage />;

  const params = new URLSearchParams(location.search);
  const view = params.get('view') || 'all';
  const slug = slugMatch?.params.slug ?? login?.organization?.slug;
  const isAdmin = pathname.startsWith('/admin');
  const isOrgPage = Boolean(slugMatch?.params.slug);
  const isReportList = pathname === '/admin/reports';
  const detailMatch = pathname.match(/^\/admin\/reports\/([^/]+)/);

  const toggleAssistant = () => setAssistantOpen((open) => !open);

  const inJiraSection =
    (isReportList && ['pending', 'ticket'].includes(view)) ||
    (pathname.startsWith('/admin/settings') && hash === '#jira');
  const inTeamsSection = pathname.startsWith('/admin/teams');

  let tabs;
  if (isAdmin) {
    if (inJiraSection) {
      tabs = [
        {
          key: 'ticket',
          label: 'In Jira',
          icon: 'thumb',
          to: '/admin/reports?view=ticket',
          active: isReportList && view === 'ticket',
        },
        {
          key: 'pending',
          label: 'Pending in Jira',
          icon: 'calendar',
          to: '/admin/reports?view=pending',
          active: isReportList && view === 'pending',
        },
        {
          key: 'jira',
          label: 'Jira connection',
          icon: 'settings',
          to: '/admin/settings#jira',
          active: pathname.startsWith('/admin/settings') && hash === '#jira',
        },
      ];
    } else if (inTeamsSection) {
      tabs = [
        {
          key: 'teams',
          label: 'Teams',
          icon: 'automations',
          to: '/admin/teams',
          active: true,
        },
      ];
    } else {
      tabs = [
        {
          key: 'reports',
          label: 'All reports',
          icon: 'deliverables',
          to: '/admin/reports',
          active: (isReportList && view === 'all') || Boolean(detailMatch),
        },
        {
          key: 'awaiting',
          label: 'To review',
          icon: 'tasks',
          to: '/admin/reports?view=awaiting',
          active: isReportList && view === 'awaiting',
        },
        {
          key: 'share',
          label: 'Share link',
          icon: 'media',
          to: '/admin/settings#link',
          active: pathname.startsWith('/admin/settings'),
        },
      ];
    }
  } else if (isOrgPage) {
    tabs = [
      {
        key: 'report',
        label: 'Report a bug',
        icon: 'file-text',
        to: `/o/${slug}`,
        active: pathname === `/o/${slug}`,
      },
      {
        key: 'status',
        label: 'Check status',
        icon: 'search',
        to: `/o/${slug}/status`,
        active: pathname.endsWith('/status'),
      },
      {
        key: 'admin',
        label: login ? 'Reports' : 'Admin',
        icon: 'lock',
        to: login ? '/admin/reports' : '/login',
      },
    ];
  } else {
    tabs = [
      {
        key: 'login',
        label: 'Log in',
        icon: 'lock',
        to: '/login',
        active: pathname === '/login',
      },
      {
        key: 'signup',
        label: 'Add organization',
        icon: 'plus',
        to: '/signup',
        active: pathname === '/signup',
      },
      login && {
        key: 'reports',
        label: 'Reports',
        icon: 'deliverables',
        to: '/admin/reports',
      },
    ].filter(Boolean);
  }

  let crumbs;
  if (detailMatch) {
    crumbs = ['Reports', decodeURIComponent(detailMatch[1])];
  } else if (pathname.startsWith('/admin/reports')) {
    const titles = {
      all: 'All reports',
      awaiting: 'Review queue',
      pending: 'Pending Jira',
      ticket: 'In Jira',
    };
    const section = ['pending', 'ticket'].includes(view) ? 'Jira' : 'Reports';
    crumbs = [section, titles[view] || titles.all];
  } else if (pathname.startsWith('/admin/teams')) {
    crumbs = ['Workspace', 'Teams'];
  } else if (pathname.startsWith('/admin/settings')) {
    crumbs = hash === '#jira' ? ['Jira', 'Connection'] : ['Reports', 'Share link'];
  } else if (pathname === '/login') {
    crumbs = ['Workspace', 'Log in'];
  } else if (pathname === '/signup') {
    crumbs = ['Workspace', 'Sign up'];
  } else if (isOrgPage) {
    crumbs = ['Bug report', pathname.endsWith('/status') ? 'Check status' : 'Report a bug'];
  } else {
    crumbs = ['Heimdall', 'Bug triage workspace'];
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-paper text-ink">
      <div className="hidden h-full shrink-0 lg:flex">
        <SideRail
          expanded={railExpanded}
          onToggleExpand={() => setRailExpanded((open) => !open)}
          assistantOpen={assistantOpen}
          onToggleAssistant={toggleAssistant}
        />
      </div>

      {mobileRailOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileRailOpen(false)}
            className="absolute inset-0 cursor-default bg-ink/25 backdrop-blur-[2px]"
          />
          <div className="relative h-full w-[218px] shadow-[18px_0_50px_-25px_rgba(30,22,15,0.45)]">
            <SideRail
              mobile
              assistantOpen={assistantOpen}
              onToggleAssistant={toggleAssistant}
              onCloseMobile={() => setMobileRailOpen(false)}
              onNavigate={() => setMobileRailOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar crumbs={crumbs} onOpenMenu={() => setMobileRailOpen(true)} />
        <main className="min-h-0 flex-1 px-2.5 pt-1.5 sm:px-4 lg:pr-3 lg:pl-5">
          <section
            className="flex h-full min-h-0 flex-col overflow-hidden rounded-t-[18px] border border-b-0
              border-line/85 bg-panel shadow-[0_18px_50px_-35px_rgba(35,27,18,0.32)]"
          >
            <WorkspaceTabs tabs={tabs} />
            <div key={pathname} className="workspace-enter soft-scroll min-h-0 flex-1 overflow-y-auto">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/signup" element={<SignUpPage />} />
                <Route path="/login" element={<LogInPage />} />
                <Route path="/o/:slug" element={<PublicLayout />}>
                  <Route index element={<ReportPage />} />
                  <Route path="status" element={<StatusPage />} />
                </Route>
                <Route
                  path="/admin"
                  element={<AdminLayout assistantDocked={assistantOpen && isWide} />}
                >
                  <Route index element={<Navigate to="/admin/reports" replace />} />
                  <Route path="reports" element={<AdminReportsPage />} />
                  <Route path="reports/:reference" element={<AdminReportPage />} />
                  <Route path="teams" element={<AdminTeamsPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </section>
        </main>
      </div>

      <AssistantPanel
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        isDesktop={isWide}
      />
    </div>
  );
}
