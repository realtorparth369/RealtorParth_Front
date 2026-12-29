import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X } from 'lucide-react';
import { PHONE_E164 } from '../constants/site';

const NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/listings', label: 'Listings' },
  { to: '/communities/coopers-crossing', label: 'Communities' },
  { to: '/gst-on-new-homes-alberta', label: 'GST' },
  { to: '/blog', label: 'Blog' },
  { to: '/faq', label: 'FAQ' },
  { to: '/valuation', label: 'Valuation' },
  { to: '/contact', label: 'Contact' },
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();

  const linkClass = (path: string) =>
    `inline-flex items-center min-h-11 px-2 text-sm font-medium whitespace-nowrap ${
      location.pathname === path ? 'text-[#C9AB72]' : 'text-[#FAF7EF] hover:text-[#C9AB72]'
    }`;

  return (
    <header className="site-header sticky top-0 z-50 bg-[#111827] text-[#FAF7EF] border-b border-[#A98A56]/35">
      <div className="site-header-inner max-w-[1180px] mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 min-w-0">
        <Link to="/" className="site-brand flex items-center gap-2 sm:gap-3 min-w-0 min-h-11" aria-label="Realtor Parth — home">
          <img
            src="/realtor-parth-logo-gold.svg"
            alt="RP logo"
            width="42"
            height="50"
            decoding="async"
            className="h-10 w-auto object-contain"
          />
          <span className="leading-tight min-w-0">
            <span className="block text-[#FAF7EF] text-sm font-bold tracking-wide uppercase truncate">Realtor Parth</span>
            <span className="hidden sm:block text-[#A98A56] text-[10px] tracking-[0.18em] uppercase">The Real Estate Realist</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.to} to={item.to} className={linkClass(item.to)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={`tel:${PHONE_E164}`}
            className="site-call inline-flex items-center justify-center min-h-11 px-4 rounded-full bg-[#A98A56] text-[#111827] font-bold text-sm hover:bg-[#C9AB72]"
          >
            Call
          </a>
          {user && (
            <button
              onClick={() => signOut()}
              className="hidden md:inline-flex items-center min-h-11 px-3 text-sm text-[#FAF7EF]"
            >
              Sign Out
            </button>
          )}
          <button
            id="mobilemenu"
            aria-label="mobilemenu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="lg:hidden min-w-11 min-h-11 p-2 hover:bg-[#A98A56] hover:text-[#111827] focus-visible:bg-[#A98A56] focus-visible:text-[#111827] rounded-full inline-flex items-center justify-center text-[#FAF7EF]"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 text-current" /> : <Menu className="w-6 h-6 text-current" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav className="lg:hidden border-t border-white/10 px-4 py-3 flex flex-col" aria-label="Mobile">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="min-h-11 inline-flex items-center text-[#FAF7EF] font-medium"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
