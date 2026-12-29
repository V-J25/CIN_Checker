import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, Menu, X, ArrowRight, Sun, Moon, Contrast } from 'lucide-react';
import { useTheme, type ThemeMode } from '../../hooks/useTheme';

const NAV_LINKS = [
  { id: 'checker', label: 'CIN Checker', href: '#checker' },
  { id: 'how-it-works', label: 'How it works', href: '#how-it-works' },
  { id: 'cin-guide', label: 'CIN Guide', href: '#cin-guide' },
  { id: 'faq', label: 'FAQ', href: '#faq' },
];

const THEME_OPTIONS: Array<{ mode: ThemeMode; label: string; title: string; icon: typeof Sun }> = [
  { mode: 'white', label: 'White', title: 'White (Light) theme', icon: Sun },
  { mode: 'black', label: 'Black', title: 'Black (Dark) theme', icon: Moon },
  { mode: 'polarised', label: 'Polarised', title: 'Black Polarised (High-contrast OLED) theme', icon: Contrast },
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('checker');
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = NAV_LINKS[0].id;
      for (const sec of sections) {
        if (sec.offsetTop <= scrollPos) {
          current = sec.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setActiveId(id);
    setMobileOpen(false);
  };

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          onClick={() => setActiveId('checker')}
          className="group flex shrink-0 items-center gap-2.5 text-slate-900 focus-visible:rounded-lg"
          aria-label="FileSure CIN Checker Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm transition group-hover:bg-indigo-600">
            <ShieldCheck className="h-5 w-5" strokeWidth={2.2} />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-[17px] font-bold tracking-tight text-slate-900">
              File<span className="text-indigo-600">Sure</span>
            </span>
            <span className="mt-0.5 text-[10px] font-medium tracking-wider text-slate-500 uppercase">
              CIN &amp; LLPIN Checker
            </span>
          </div>
        </a>

        {/* Highlighted Desktop Navigation Rail */}
        <nav
          className="nav-rail hidden items-center gap-1 rounded-full border border-indigo-200/80 bg-slate-100/90 p-1 shadow-xs md:flex"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setActiveId(link.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'nav-link-active text-indigo-700'
                    : 'nav-link text-slate-700 hover:text-indigo-600'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navbar-active-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="nav-active-bg absolute inset-0 rounded-full bg-white shadow-sm ring-1 ring-indigo-200/80"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Desktop Theme Toggle + CTA */}
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <div
            className="theme-switcher inline-flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-0.5"
            role="group"
            aria-label="Color theme"
          >
            {THEME_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.mode;
              return (
                <button
                  key={opt.mode}
                  type="button"
                  onClick={() => setTheme(opt.mode)}
                  title={opt.title}
                  aria-label={opt.title}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    active
                      ? 'theme-btn-active bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden lg:inline">{opt.label}</span>
                </button>
              );
            })}
          </div>

          <a
            href="#checker"
            onClick={() => setActiveId('checker')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-600 active:scale-[0.98]"
          >
            Check CIN
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Animated mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="overflow-hidden border-t border-slate-200/80 bg-white md:hidden"
            aria-label="Mobile navigation"
          >
            <div className="flex flex-col gap-1 px-4 py-3">
              {NAV_LINKS.map((link) => {
                const isActive = activeId === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => handleNavClick(link.id)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200/70'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {link.label}
                  </a>
                );
              })}

              {/* Mobile Theme Switcher */}
              <div className="mt-2 border-t border-slate-100 pt-3">
                <p className="mb-1.5 px-1 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                  Theme
                </p>
                <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-200 bg-slate-100/80 p-1">
                  {THEME_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    const active = theme === opt.mode;
                    return (
                      <button
                        key={opt.mode}
                        type="button"
                        onClick={() => setTheme(opt.mode)}
                        aria-pressed={active}
                        className={`inline-flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold transition ${
                          active
                            ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <a
                href="#checker"
                onClick={() => handleNavClick('checker')}
                className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-600"
              >
                Check CIN
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
