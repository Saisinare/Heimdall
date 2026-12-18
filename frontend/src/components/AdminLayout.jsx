import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getLogin, SIGNED_OUT } from '../api/admin.js';

// Wraps every admin page: asks for a login first. The menu is in Menu.jsx.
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
      <Outlet />
    </>
  );
}
