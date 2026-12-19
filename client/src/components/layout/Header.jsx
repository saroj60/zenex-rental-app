import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import NepalLogo from '../common/NepalLogo';
import WhatsAppIcon from '../common/WhatsAppIcon';
import {
  Smartphone,
  Monitor,
  Menu,
  X,
  Phone,
  ArrowRight
} from 'lucide-react';

const WHATSAPP_URL =
  'https://wa.me/9779815769007?text=Hello%20Nepal%20On%20Wheel%2C%20I%20would%20like%20to%20inquire%20about%20renting%20a%20car.';

const NAV_LINKS = [
  { to: '/', label: 'Home', match: (path) => path === '/' || path === '/home' },
  { to: '/cars', label: 'Explore Cars', match: (path) => path.startsWith('/cars') },
  { to: '/how-it-works', label: 'How It Works', match: (path) => path === '/how-it-works' },
  { to: '/about', label: 'About Us', match: (path) => path === '/about' },
  { to: '/contact', label: 'Contact', mobileLabel: 'Contact & Support', match: (path) => path === '/contact' },
];

const Header = ({ isMobileView, setIsMobileView }) => {
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isAdminRoute = location.pathname.startsWith('/admin');
  const isEmbedded = typeof window !== 'undefined' && window.self !== window.top;

  // Elevate header on scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Lock body scroll when mobile drawer is open
  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/90 backdrop-blur-xl border-slate-200/90 shadow-soft'
            : 'bg-white/95 backdrop-blur-md border-slate-200/70'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 sm:h-[72px]">

            {/* 1. LEFT: Nepal On Wheel Logo */}
            <div className="flex items-center shrink-0">
              <Link
                to="/"
                className="flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0755C9]"
              >
                <NepalLogo size="md" />
              </Link>
            </div>

            {/* 2. CENTER: Main Navigation Pill Bar */}
            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-2xl border border-slate-200/70"
            >
              {NAV_LINKS.map((item) => {
                const active = item.match(location.pathname);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`px-3.5 py-1.5 rounded-xl text-xs xl:text-[13px] font-bold whitespace-nowrap transition-all duration-150 ${
                      active
                        ? 'bg-white text-[#0755C9] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* 3. RIGHT: Actions (WhatsApp Contact, View Toggle) */}
            <div className="flex items-center gap-2 shrink-0">

              {/* Direct WhatsApp Contact Button */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                title="Chat on WhatsApp"
                className="w-10 h-10 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center shadow-sm shadow-emerald-600/20 transition-all active:scale-95 shrink-0"
              >
                <WhatsAppIcon className="w-5 h-5" />
              </a>

              {/* Mobile View Toggle */}
              {setIsMobileView && !isAdminRoute && !isEmbedded && (
                <button
                  type="button"
                  onClick={() => setIsMobileView(!isMobileView)}
                  className={`hidden sm:flex items-center justify-center p-2 rounded-xl border transition-colors cursor-pointer ${
                    isMobileView
                      ? 'bg-blue-50 text-[#0755C9] border-blue-200'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                  title={isMobileView ? 'Switch to Full Web View' : 'Switch to Phone Simulator Frame'}
                >
                  {isMobileView ? <Monitor className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                </button>
              )}

              {/* Mobile Menu Hamburger */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl border border-slate-200/80 text-slate-700 hover:bg-slate-100 active:bg-slate-200 transition-colors cursor-pointer select-none"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 stroke-[2.2]" />}
              </button>

            </div>

          </div>
        </div>

        {/* 4. MOBILE SLIDE-DOWN DRAWER & BACKDROP */}
        {mobileMenuOpen && (
          <>
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-16 sm:top-[72px] bg-slate-950/50 backdrop-blur-xs z-30 lg:hidden transition-opacity"
              aria-hidden="true"
            />
            <div className="lg:hidden relative z-40 bg-white border-b border-slate-200 px-5 pt-3 pb-7 space-y-4 shadow-2xl max-h-[calc(100vh-4.5rem)] overflow-y-auto no-scrollbar">
              <nav aria-label="Mobile" className="flex flex-col space-y-1 text-sm font-bold text-slate-700">
                {NAV_LINKS.map((item) => {
                  const active = item.match(location.pathname);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`py-2.5 px-3 rounded-xl flex items-center justify-between transition-colors ${
                        active
                          ? 'bg-blue-50 text-[#0755C9]'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{item.mobileLabel || item.label}</span>
                      <ArrowRight className={`w-4 h-4 ${active ? 'text-[#0755C9]' : 'text-slate-400'}`} />
                    </Link>
                  );
                })}
                <Link
                  to="/faq"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`py-2.5 px-3 rounded-xl flex items-center justify-between transition-colors ${
                    location.pathname === '/faq'
                      ? 'bg-blue-50 text-[#0755C9]'
                      : 'hover:bg-slate-50 text-slate-600'
                  }`}
                >
                  <span>FAQs &amp; Help</span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </Link>
              </nav>

              {/* Direct WhatsApp Contact CTA */}
              <div className="pt-2">
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black text-center shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Chat Directly on WhatsApp</span>
                </a>
              </div>

              {/* Quick 24/7 Helpline */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="font-semibold flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#0755C9]" />
                  24/7 Roadside Hotline
                </span>
                <a href="tel:+9779815769007" className="font-mono font-bold text-[#0755C9] hover:underline">
                  +977 9815769007
                </a>
              </div>
            </div>
          </>
        )}
      </header>
    </>
  );
};

export default Header;
