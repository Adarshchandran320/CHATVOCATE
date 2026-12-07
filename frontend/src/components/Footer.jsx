import { Link, NavLink } from 'react-router-dom';

export default function Footer({ withFloatingChat = true }) {
  return (
    <footer className="bg-background border-t border-primary/15">
      <div
        className={`max-w-[1280px] mx-auto px-5 md:px-page-margin pt-8 md:py-12 flex flex-col gap-6 md:gap-8 ${
          withFloatingChat ? 'pb-24 md:pb-12' : 'pb-8 md:pb-12'
        }`}
      >
        <div className="flex flex-col md:flex-row justify-between gap-6 md:gap-8 border-b border-primary/15 pb-6 md:pb-8">
          <div className="flex flex-col gap-2 max-w-sm">
            <span className="font-headline italic text-headline-sm text-primary">
              CHATVOCATE
            </span>
            <p className="font-body text-body-sm text-secondary">
              An AI-powered legal reference assistant for the Indian Penal Code.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 md:gap-8">
            <NavLink
              to="/about"
              className={({ isActive }) =>
                `font-label text-label-sm uppercase transition-colors duration-state-change ${
                  isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                }`
              }
            >
              About
            </NavLink>
            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `font-label text-label-sm uppercase transition-colors duration-state-change ${
                  isActive ? 'text-primary' : 'text-secondary hover:text-primary'
                }`
              }
            >
              Contact
            </NavLink>
            <Link
              to="/about#legal-disclaimer"
              className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
            >
              Privacy Policy
            </Link>
            <Link
              to="/about#legal-disclaimer"
              className="font-label text-label-sm uppercase text-secondary hover:text-primary transition-colors duration-state-change"
            >
              Terms of Use
            </Link>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <p className="font-body text-body-sm text-secondary">
            Chatvocate is an educational legal information assistant, not a lawyer.
          </p>
          <span className="font-label text-label-sm uppercase text-secondary">
            © 2026 CHATVOCATE
          </span>
        </div>
      </div>
    </footer>
  );
}
