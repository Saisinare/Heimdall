import { Link, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import Logo from './components/Logo.jsx';
import Menu from './components/Menu.jsx';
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
    <div className="flex min-h-screen p-2 sm:p-5">
      {/* overflow-clip keeps the corners round and still lets the header stick */}
      <div className="silk w-full overflow-clip rounded-3xl">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-linear-to-b from-paper/80 to-transparent px-5 py-4 backdrop-blur-md sm:px-10">
          <Link to="/" className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
            <Logo />
            {/* Phones show only the logo, to leave room for the menu */}
            <span className="max-sm:sr-only">Heimdall</span>
          </Link>
          <Menu />
        </header>

        <main>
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
    </div>
  );
}
