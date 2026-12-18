import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { getLogin, SIGNED_OUT, signOut } from '../api/admin.js';

const TABS = [
  ['/admin/reports', 'Reports'],
  ['/admin/teams', 'Teams'],
  ['/admin/settings', 'Settings'],
];

const tabStyle = ({ isActive }) =>
  `border-b-2 py-2 font-medium ${
    isActive ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'
  }`;

// Wraps every admin page: asks for a login first, then shows the admin menu.
// The backend checks the login again on every call, so this is not the real protection.
export default function AdminLayout() {
  const [login, setLogin] = useState(getLogin);

  useEffect(() => {
    const handleSignedOut = () => setLogin(null);
    window.addEventListener(SIGNED_OUT, handleSignedOut);
    return () => window.removeEventListener(SIGNED_OUT, handleSignedOut);
  }, []);

  if (!login) return <Navigate to="/login" replace />;

  return (
    <>
      <p className="mb-2 font-medium wrap-break-word">{login.organization.name}</p>
      <nav
        aria-label="Admin"
        className="mb-8 flex flex-wrap items-center gap-x-6 border-b border-line"
      >
        {TABS.map(([to, text]) => (
          <NavLink key={to} to={to} className={tabStyle}>
            {text}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={signOut}
          className="ml-auto cursor-pointer py-2 text-muted hover:text-ink"
        >
          Sign out
        </button>
      </nav>
      <Outlet />
    </>
  );
}
