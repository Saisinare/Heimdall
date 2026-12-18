import { Link, Navigate, NavLink, Route, Routes, useMatch } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import PublicLayout from './components/PublicLayout.jsx';
import AdminReportPage from './pages/AdminReportPage.jsx';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminSettingsPage from './pages/AdminSettingsPage.jsx';
import AdminTeamsPage from './pages/AdminTeamsPage.jsx';
import HomePage from './pages/HomePage.jsx';
import LogInPage from './pages/LogInPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import SignUpPage from './pages/SignUpPage.jsx';
import StatusPage from './pages/StatusPage.jsx';

const linkStyle = ({ isActive }) =>
  isActive ? 'font-medium text-accent' : 'text-muted hover:text-ink';

// People who report bugs see their organization's links. Everyone else sees the admin links.
function Menu() {
  const slug = useMatch('/o/:slug/*')?.params.slug;
  const links = slug
    ? [
        [`/o/${slug}`, 'Report a bug'],
        [`/o/${slug}/status`, 'Check status'],
      ]
    : [
        ['/signup', 'Sign up'],
        ['/admin', 'Admin'],
      ];

  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-6 gap-y-2">
      {links.map(([to, text]) => (
        <NavLink key={to} to={to} end={to === `/o/${slug}`} className={linkStyle}>
          {text}
        </NavLink>
      ))}
    </nav>
  );
}

// The menu stays on every screen. Routes shows the page that matches the URL.
export default function App() {
  return (
    <>
      {/* In Norse myth, Heimdall guards the rainbow bridge. */}
      <div className="h-1 bg-linear-to-r from-rose-500 via-amber-400 via-40% to-accent" />

      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
          <Link to="/" className="mr-auto text-xl font-semibold tracking-tight">
            Heimdall
          </Link>
          <Menu />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/login" element={<LogInPage />} />
          <Route path="/o/:slug" element={<PublicLayout />}>
            <Route index element={<ReportPage />} />
            <Route path="status" element={<StatusPage />} />
          </Route>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/reports" replace />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="reports/:reference" element={<AdminReportPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
          <Route path="*" element={<h1 className="text-3xl font-semibold">Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
