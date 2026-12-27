import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, X, ChevronDown, Calendar } from 'lucide-react';
import CalendlyWidget from './CalendlyWidget';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resourcesOpen, setResourcesOpen] = useState(false);
  const [calendlyOpen, setCalendlyOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    setMobileMenuOpen(false);
  };


  // Scroll Hide Logic
  const [hidden, setHidden] = useState(false);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100 && currentScrollY > lastScrollY) {
        setHidden(true); // Scrolling down & past 100px
      } else {
        setHidden(false); // Scrolling up
      }

      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  const isActive = (path: string) => location.pathname === path;
  const isResourceActive = () => ['/blog', '/resources/calculators', '/resources/guides'].some(p => location.pathname.startsWith(p));

  const linkClass = (path: string) => `px-4 py-2 rounded-full font-medium transition-all text-sm whitespace-nowrap ${isActive(path)
    ? 'bg-[#A98A56] text-[#111827] shadow-md'
    : 'text-[#FAF7EF] hover:text-[#C9AB72]'
    }`;

  const mobileLinkClass = (path: string) => `w-full text-center px-4 py-3 rounded-xl font-medium text-sm transition-colors ${isActive(path)
    ? 'bg-[#A98A56] text-[#111827]'
    : 'text-[#111827] hover:bg-black/5 hover:text-[#A98A56]'
    }`;

  return (
    <>
      <header className={`fixed left-1/2 -translate-x-1/2 w-[95%] max-w-[1100px] z-50 transition-all duration-300 ${hidden ? '-top-24' : 'top-4'}`}>
        <nav className="bg-[#111827]/95 backdrop-blur-xl border border-[#A98A56]/40 shadow-2xl rounded-full px-6 py-3 flex items-center justify-between gap-4">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <img
              src="/realtor-parth-logo-gold.svg"
              alt="RP Logo"
              width="42"
              height="50"
              decoding="async"
              // @ts-expect-error fetchpriority is valid on img
              fetchpriority="high"
              className="h-10 w-auto object-contain"
            />
            <span className="hidden sm:block leading-tight">
              <span className="block text-[#FAF7EF] text-sm font-bold tracking-wide uppercase">Realtor Parth</span>
              <span className="block text-[#A98A56] text-[10px] tracking-[0.22em] uppercase">The Real Estate Realist</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            <Link to="/" className={linkClass('/')}>Home</Link>
            <Link to="/about" className={linkClass('/about')}>About Me</Link>
            <Link to="/listings" className={linkClass('/listings')}>Listings</Link>

            {/* Resources Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setResourcesOpen(true)}
              onMouseLeave={() => setResourcesOpen(false)}
            >
              <button name='resources' className={`flex items-center gap-1 px-4 py-2 rounded-full font-medium transition-all text-sm ${isResourceActive() ? 'bg-[#A98A56] text-[#111827] shadow-md' : 'text-[#FAF7EF] hover:text-[#C9AB72]'}`}>
                Resources <ChevronDown className="w-4 h-4" />
              </button>

              {/* Dropdown Menu */}
              <div className={`absolute top-full left-1/2 -translate-x-1/2 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden transition-all duration-200 ${resourcesOpen ? 'opacity-100 visible translate-y-0' : 'opacity-0 invisible -translate-y-2'}`}>
                <Link to="/blog" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">Blogs</Link>
                <Link to="/resources/community-quiz" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">Community Match Quiz</Link>
                <Link to="/resources/calculators" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">Calculators</Link>
                <Link to="/resources/guides" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">Guides</Link>
                <Link to="/userresources" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">PDFs</Link>
                <Link to="/faq" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze">FAQ</Link>
                <Link to="/valuation" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze border-t border-gray-50">Free Home Valuation</Link>
                {/* <Link to="/investmentanalysis" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze border-t border-gray-50">Investment Analysis</Link> */}
                <Link to="/investanalysisform" className="block px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 hover:text-bronze border-t border-gray-50">Investment Analysis Form</Link>
              </div>
            </div>

            <Link to="/contact" className={linkClass('/contact')}>Contact</Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {/* Book a Time Button */}
            <button
              onClick={() => setCalendlyOpen(true)}
              className="hidden sm:flex items-center gap-2 px-5 py-2.5 bg-bronze text-white rounded-full font-bold text-sm hover:bg-bronze-dark transition-all shadow-lg hover:shadow-bronze/30 hover:-translate-y-0.5"
            >
              <Calendar className="w-4 h-4" />
              <span>Book a Time</span>
            </button>

            {user && (
              <div className="hidden md:flex items-center gap-2">
                <Link to="/admin" className={linkClass('/admin')}>Admin</Link>
                <button onClick={handleSignOut} className={linkClass('') + ' hover:bg-gray-100'}>Sign Out</button>
              </div>
            )}

            <button
              id='mobilemenu'
              aria-label='mobilemenu'
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden min-w-11 min-h-11 p-2 hover:bg-white/10 rounded-full transition-colors inline-flex items-center justify-center"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-[#FAF7EF]" /> : <Menu className="w-6 h-6 text-[#FAF7EF]" />}
            </button>
          </div>
        </nav>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 w-full mt-2 p-2">
            <div className="bg-white/95 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-4 space-y-2 flex flex-col items-center max-h-[80vh] overflow-y-auto">
              <Link to="/" className={mobileLinkClass('/')} onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link to="/about" className={mobileLinkClass('/about')} onClick={() => setMobileMenuOpen(false)}>About Me</Link>
              <Link to="/listings" className={mobileLinkClass('/listings')} onClick={() => setMobileMenuOpen(false)}>Listings</Link>

              <div className="w-full">
                <button
                  onClick={() => setResourcesOpen(!resourcesOpen)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider hover:text-bronze transition-colors"
                >
                  Resources <ChevronDown className={`w-3 h-3 transition-transform ${resourcesOpen ? 'rotate-180' : ''}`} />
                </button>

                {resourcesOpen && (
                  // <div className="space-y-1 bg-gray-50/50 rounded-xl p-2 mt-1 animate-in fade-in slide-in-from-top-2">
                  <div className="flex flex-col space-y-1 bg-gray-50/50 rounded-xl p-2 mt-1 animate-in fade-in slide-in-from-top-2 w-full">
                    <Link to="/blog" className={mobileLinkClass('/blog')} onClick={() => setMobileMenuOpen(false)}>Blogs</Link>
                    <Link to="/resources/community-quiz" className={mobileLinkClass('/resources/community-quiz')} onClick={() => setMobileMenuOpen(false)}>Community Quiz</Link>
                    <Link to="/resources/calculators" className={mobileLinkClass('/resources/calculators')} onClick={() => setMobileMenuOpen(false)}>Calculators</Link>
                    <Link to="/resources/guides" className={mobileLinkClass('/resources/guides')} onClick={() => setMobileMenuOpen(false)}>Guides</Link>
                    <Link to="/userresources" className={mobileLinkClass('/userresources')} onClick={() => setMobileMenuOpen(false)}>PDFs</Link>
                    <Link to="/faq" className={mobileLinkClass('/faq')} onClick={() => setMobileMenuOpen(false)}>FAQ</Link>
                    <Link to="/valuation" className={mobileLinkClass('/valuation')} onClick={() => setMobileMenuOpen(false)}>Free Home Valuation</Link>
                    {/* <Link to="/investmentanalysis" className={mobileLinkClass('/investmentanalysis')} onClick={() => setMobileMenuOpen(false)}>Investment Analysis</Link> */}
                    <Link to="/investanalysisform" className={mobileLinkClass('/investanalysisform')} onClick={() => setMobileMenuOpen(false)}>Investment Analysis Form</Link>

                  </div>
                )}
              </div>

              <Link to="/contact" className={mobileLinkClass('/contact')} onClick={() => setMobileMenuOpen(false)}>Contact</Link>

              <button
                onClick={() => { setCalendlyOpen(true); setMobileMenuOpen(false); }}
                className="w-full px-4 py-3 rounded-xl bg-bronze text-white font-bold transition-colors shadow-md flex items-center justify-center gap-2"
              >
                <Calendar className="w-5 h-5" /> Book a Time
              </button>

              {user && (
                <button onClick={handleSignOut} className="w-full px-4 py-3 rounded-xl bg-gray-100 text-charcoal-dark font-medium mt-2">Sign Out</button>
              )}
            </div>
          </div>
        )}
      </header>

      <CalendlyWidget isOpen={calendlyOpen} onClose={() => setCalendlyOpen(false)} />
    </>
  );
}
