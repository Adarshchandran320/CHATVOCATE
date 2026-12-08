import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import PrimaryButton from './PrimaryButton';

const NAV_ITEMS = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [openPath, setOpenPath] = useState(null);
  const { isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuOpen = openPath === location.pathname;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenPath(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    setOpenPath(null);
    navigate('/');
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-background border-b border-primary/15">
        {/* Desktop Header */}
        <div className="hidden md:flex max-w-[1280px] mx-auto px-page-margin h-16 items-center justify-between gap-4">
          <Link
            to="/"
            className="font-headline italic text-headline-sm text-primary tracking-tight shrink-0"
          >
            CHATVOCATE
          </Link>

          <nav aria-label="Primary Navigation" className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-label text-label-md uppercase transition-colors duration-state-change ${
                    isActive
                      ? 'text-primary border-b border-primary pb-0.5'
                      : 'text-secondary hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="font-label text-label-md uppercase text-secondary hover:text-primary transition-colors duration-state-change"
              >
                Log Out
              </button>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) =>
                  `font-label text-label-md uppercase transition-colors duration-state-change ${
                    isActive
                      ? 'text-primary border-b border-primary pb-0.5'
                      : 'text-secondary hover:text-primary'
                  }`
                }
              >
                Login
              </NavLink>
            )}
          </nav>

          <PrimaryButton to="/chat" size="sm">
            Get Started
          </PrimaryButton>
        </div>

        {/* Mobile Header */}
        <div className="flex md:hidden px-5 h-14 items-center justify-between">
          <Link to="/" className="font-headline italic text-headline-sm text-primary">
            CHATVOCATE
          </Link>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu-overlay"
            onClick={() => setOpenPath(location.pathname)}
            className="p-2 -mr-2 text-primary"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>

      {/* Full-Screen Black Mobile Overlay Menu */}
      {menuOpen && (
        <div
          id="mobile-menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="fixed inset-0 z-50 bg-background film-grain flex flex-col justify-between p-6 md:hidden"
        >
          <div className="flex items-center justify-between border-b border-primary/15 pb-4">
            <span className="font-headline italic text-headline-sm text-primary">
              CHATVOCATE
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpenPath(null)}
              className="p-2 -mr-2 text-primary"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <nav aria-label="Mobile Navigation" className="flex flex-col gap-6 my-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpenPath(null)}
                className={({ isActive }) =>
                  `font-display italic uppercase text-display-md-mobile transition-colors duration-state-change ${
                    isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            {isAuthenticated ? (
              <button
                type="button"
                onClick={handleLogout}
                className="text-left font-display italic uppercase text-display-md-mobile text-secondary hover:text-primary transition-colors duration-state-change"
              >
                LOG OUT
              </button>
            ) : (
              <NavLink
                to="/login"
                onClick={() => setOpenPath(null)}
                className={({ isActive }) =>
                  `font-display italic uppercase text-display-md-mobile transition-colors duration-state-change ${
                    isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                  }`
                }
              >
                LOGIN
              </NavLink>
            )}
          </nav>

          <PrimaryButton to="/chat" fullWidth className="py-3.5">
            GET STARTED
          </PrimaryButton>
        </div>
      )}
    </>
  );
}
