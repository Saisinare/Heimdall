import { NavLink, Route, Routes } from 'react-router-dom';
import AdminReportsPage from './pages/AdminReportsPage.jsx';
import AdminTeamsPage from './pages/AdminTeamsPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import StatusPage from './pages/StatusPage.jsx';

// The menu stays on every screen. Routes shows the page that matches the URL.
export default function App() {
  return (
    <>
      <header>
        <strong>Heimdall</strong>
        <nav>
          <NavLink to="/">Report a bug</NavLink>
          <NavLink to="/status">Check status</NavLink>
          <NavLink to="/admin/reports">Admin reports</NavLink>
          <NavLink to="/admin/teams">Admin teams</NavLink>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<ReportPage />} />
          <Route path="/status" element={<StatusPage />} />
          <Route path="/admin/reports" element={<AdminReportsPage />} />
          <Route path="/admin/teams" element={<AdminTeamsPage />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
