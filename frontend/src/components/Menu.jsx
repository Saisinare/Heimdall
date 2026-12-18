import { Link, NavLink, useMatch } from 'react-router-dom';
import { signOut } from '../api/admin.js';
import Icon from './Icon.jsx';

const VISITOR_LINKS = [
  ['/#how', 'How it works'],
  ['/#teams', 'Teams'],
  ['/#features', 'Features'],
  ['/signup', 'Sign up'],
];

const ADMIN_LINKS = [
  ['/admin/reports', 'Reports'],
  ['/admin/teams', 'Teams'],
  ['/admin/settings', 'Settings'],
];

const reporterLinks = (slug) => [
  [`/o/${slug}`, 'Report a bug'],
  [`/o/${slug}/status`, 'Check status'],
];

const roundStyle =
  'grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-white shadow-md shadow-ink/10 hover:text-accent';

// A link to a part of the home page is never "active", because the page has many parts.
function MenuLink({ to, children }) {
  if (to.startsWith('/#')) {
    return (
      <Link to={to} className="hover:text-accent max-md:hidden">
        {children}
      </Link>
    );
  }
  return (
    <NavLink
      to={to}
      end={to.startsWith('/o/')}
      className={({ isActive }) => (isActive ? 'text-accent' : 'hover:text-accent')}
    >
      {children}
    </NavLink>
  );
}

// The same menu on every page. Only the links change: for admins, for people who report bugs,
// and for everyone else.
export default function Menu() {
  const slug = useMatch('/o/:slug/*')?.params.slug;
  const isAdmin = useMatch('/admin/*');

  let links = VISITOR_LINKS;
  if (slug) links = reporterLinks(slug);
  if (isAdmin) links = ADMIN_LINKS;

  return (
    <nav
      aria-label="Main"
      className="menu flex items-center gap-x-5 text-sm font-medium whitespace-nowrap sm:gap-x-7"
    >
      {links.map(([to, text]) => (
        <MenuLink key={to} to={to}>
          {text}
        </MenuLink>
      ))}
      {isAdmin ? (
        <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className={roundStyle}>
          <Icon name="exit" className="size-5" />
        </button>
      ) : (
        <Link to="/admin" aria-label="Log in" title="Log in" className={roundStyle}>
          <Icon name="person" className="size-5" />
        </Link>
      )}
    </nav>
  );
}
