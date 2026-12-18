import { useEffect, useState } from 'react';
import { Navigate, NavLink, Outlet } from 'react-router-dom';
import { getLogin, SIGNED_OUT, signOut } from '../api/admin.js';

const TABS = [
  ['/admin/reports', 'Reports'],
  ['/admin/teams', 'Teams'],
  ['/admin/settings', 'Settings'],
];

const tabStyle = ({ isActive }) =>
  `rounded-xl px-4 py-2 ${isActive ? 'bg-accent text-white' : 'hover:bg-paper'}`;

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
      <p className="mb-3 text-muted wrap-break-word">{login.organization.name}</p>
      <nav
        aria-label="Admin"
        className="card mb-10 flex flex-wrap items-center gap-1 p-1.5 font-medium"
      >
        {TABS.map(([to, text]) => (
          <NavLink key={to} to={to} className={tabStyle}>
            {text}
          </NavLink>
        ))}
        <button
          type="button"
          onClick={signOut}
          className="ml-auto cursor-pointer rounded-xl px-4 py-2 text-muted hover:text-ink"
        >
          Sign out
        </button>
      </nav>
      <Outlet />
    </>
  );
}
