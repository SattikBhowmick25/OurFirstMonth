import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

export const links = [
  ['/', 'Home'],
  ['/story', 'Our Story'],
  ['/soundtrack', 'Soundtrack'],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `block py-1.5 px-3 text-sm rounded-full transition ${
      isActive
        ? 'bg-crimson text-linen font-medium shadow-sm'
        : 'text-muted hover:text-maroon hover:bg-crimson/10'
    }`;

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-cream/95 backdrop-blur-md border-t-4 border-t-crimson border-b-2 border-dashed border-b-crimson/35 shadow-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-5 h-14">
        <span className="font-display text-xl text-crimson tracking-tight">
          A Month of Us.
        </span>

        <nav className="hidden lg:flex items-center gap-0.5">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={linkClass}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <button
          type="button"
          className="lg:hidden p-2 rounded-full text-maroon hover:bg-crimson/10 transition"
          aria-label="Toggle navigation menu"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {open && (
        <nav className="lg:hidden px-5 pb-4 pt-2 bg-linen/98 border-t border-violet/50 space-y-1 shadow-vintage">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={linkClass}
              onClick={() => setOpen(false)}
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
