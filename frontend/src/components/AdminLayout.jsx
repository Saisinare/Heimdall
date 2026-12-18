import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { isSignedIn, SIGNED_OUT, signIn, signOut } from '../api/admin.js';
import Button from './Button.jsx';
import Field from './Field.jsx';

function SignIn({ onSignedIn }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    setError('');
    try {
      await signIn(password);
      onSignedIn();
    } catch (failure) {
      setError(failure.message);
      setSending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-sm space-y-5">
      <h1 className="text-3xl font-semibold tracking-tight">Admin</h1>
      <Field
        label="Admin password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        value={password}
        error={error}
        onChange={(event) => setPassword(event.target.value)}
      />
      <Button type="submit" disabled={sending} className="w-full">
        {sending ? 'Checking…' : 'Open admin'}
      </Button>
    </form>
  );
}

const tabStyle = ({ isActive }) =>
  `border-b-2 py-2 font-medium ${
    isActive ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-ink'
  }`;

// Wraps every admin page: asks for the password first, then shows the admin menu.
// The backend checks the password again on every call, so this is not the real protection.
export default function AdminLayout() {
  const [signedIn, setSignedIn] = useState(isSignedIn);

  useEffect(() => {
    const handleSignedOut = () => setSignedIn(false);
    window.addEventListener(SIGNED_OUT, handleSignedOut);
    return () => window.removeEventListener(SIGNED_OUT, handleSignedOut);
  }, []);

  if (!signedIn) return <SignIn onSignedIn={() => setSignedIn(true)} />;

  return (
    <>
      <nav
        aria-label="Admin"
        className="mb-8 flex flex-wrap items-center gap-x-6 border-b border-line"
      >
        <NavLink to="/admin/reports" className={tabStyle}>
          Reports
        </NavLink>
        <NavLink to="/admin/teams" className={tabStyle}>
          Teams
        </NavLink>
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
