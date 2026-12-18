import { Link, Navigate, NavLink, Outlet, Route, Routes, useMatch } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import Logo from './components/Logo.jsx';
import PageTitle from './components/PageTitle.jsx';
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

const linkStyle = ({ isActive }) => (isActive ? 'text-accent' : 'hover:text-accent');

// People who report bugs see their organization's links. Visitors see the admin links.
function Menu() {
  const slug = useMatch('/o/:slug/*')?.params.slug;
  const isAdmin = useMatch('/admin/*');
  if (isAdmin) return null; // AdminLayout has its own menu

  return (
    <nav aria-label="Main" className="flex flex-wrap items-center gap-x-6 gap-y-2 font-medium">
      {slug ? (
        <>
          <NavLink to={`/o/${slug}`} end className={linkStyle}>
            Report a bug
          </NavLink>
          <NavLink to={`/o/${slug}/status`} className={linkStyle}>
            Check status
          </NavLink>
        </>
      ) : (
        <>
          <NavLink to="/admin" className={linkStyle}>
            Log in
          </NavLink>
          <Link to="/signup" className="rounded-xl border border-line px-4 py-2 hover:border-faded">
            Sign up
          </Link>
        </>
      )}
    </nav>
  );
}

// Space around every page except the home page, which fills the whole panel.
function PageSpace() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-8 sm:py-14">
      <Outlet />
    </div>
  );
}

// The menu stays on every screen. Routes shows the page that matches the URL.
export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 sm:px-10">
        <Link to="/" className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
          <Logo />
          Heimdall
        </Link>
        <Menu />
      </header>

      <main className="dotted mx-2 mb-2 grow overflow-hidden rounded-3xl border border-line sm:mx-3 sm:mb-3">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route element={<PageSpace />}>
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
            <Route path="*" element={<PageTitle>Page not found</PageTitle>} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}
