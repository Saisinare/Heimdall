import { Link, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import AdminReportPage from './pages/AdminReportPage.jsx';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminTeamsPage from './pages/AdminTeamsPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import StatusPage from './pages/StatusPage.jsx';

const linkStyle = ({ isActive }) =>
  isActive ? 'font-medium text-accent' : 'text-muted hover:text-ink';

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
          <nav aria-label="Main" className="flex flex-wrap gap-x-6 gap-y-2">
            <NavLink to="/" end className={linkStyle}>
              Report a bug
            </NavLink>
            <NavLink to="/status" className={linkStyle}>
              Check status
            </NavLink>
            <NavLink to="/admin" className={linkStyle}>
              Admin
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <Routes>
          <Route path="/" element={<ReportPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="/admin/reports" replace />} />
            <Route path="reports" element={<AdminReportsPage />} />
            <Route path="reports/:reference" element={<AdminReportPage />} />
            <Route path="teams" element={<AdminTeamsPage />} />
          </Route>
          <Route path="*" element={<h1 className="text-3xl font-semibold">Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
