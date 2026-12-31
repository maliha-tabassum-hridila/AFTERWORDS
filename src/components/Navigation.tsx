import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { AppRoute } from '../types/afterwords';

interface NavigationProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  /** Keep header subtle over deep sky views */
  scrolled?: boolean;
}

export function Navigation({ currentRoute, onNavigate, scrolled = false }: NavigationProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (route: AppRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  const navLinks: Array<{ label: string; route: AppRoute; sectionId?: string; active: boolean }> = [
    { label: 'Explore', route: 'explore', active: currentRoute === 'explore' },
    { label: 'About', route: 'home', sectionId: 'about', active: false },
    { label: 'How It Works', route: 'home', sectionId: 'how-it-works', active: false },
    { label: 'My Letters', route: 'my-letters', active: currentRoute === 'my-letters' },
  ];

  const surfaceClass =
    scrolled || currentRoute === 'my-letters' || currentRoute === 'write'
      ? 'bg-[#F8FAFC]/88 backdrop-blur-md border-b border-[#253B56]/10'
      : 'bg-transparent border-b border-transparent';

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${surfaceClass}`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => handleLink('home')}
          className="cursor-pointer font-serif text-xl tracking-[0.14em] text-[#253B56] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          AFTERWORDS
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#253B56]/85"
        >
          {navLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleLink(item.route, item.sectionId)}
              className={`relative cursor-pointer py-1 whitespace-nowrap shrink-0 transition-colors hover:text-[#253B56] ${
                item.active ? 'text-[#253B56] font-semibold' : ''
              }`}
            >
              {item.label}
              {item.active && (
                <span
                  className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#253B56]"
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="hidden md:flex items-center shrink-0">
          <button
            type="button"
            onClick={() => handleLink('write')}
            className="cursor-pointer rounded-sm bg-[#253B56] px-4 py-2 text-xs font-medium tracking-[0.06em] text-[#F8FAFC] whitespace-nowrap shrink-0 transition-all hover:bg-[#1B2C41] active:scale-[0.98]"
          >
            Send a Plane
          </button>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="md:hidden cursor-pointer flex h-10 w-10 items-center justify-center rounded-sm text-[#253B56] hover:bg-[#253B56]/8 shrink-0"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="md:hidden border-b border-[#253B56]/12 bg-[#FCF6E8]/98 backdrop-blur-md px-5 py-4 shadow-lg">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleLink(item.route, item.sectionId)}
                className={`cursor-pointer w-full rounded-sm px-3 py-2.5 text-left text-base font-medium transition-colors ${
                  item.active
                    ? 'bg-[#253B56]/8 text-[#253B56]'
                    : 'text-[#253B56]/85 hover:bg-[#253B56]/5'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="mt-3 pt-3 border-t border-[#253B56]/10 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => handleLink('write')}
                className="cursor-pointer rounded-sm bg-[#253B56] px-4 py-2.5 text-sm font-medium text-[#F8FAFC] text-center"
              >
                Send a Plane
              </button>
              <button
                type="button"
                onClick={() => handleLink('explore')}
                className="cursor-pointer rounded-sm border border-[#253B56]/25 bg-transparent px-4 py-2.5 text-sm font-medium text-[#253B56] text-center"
              >
                Catch a Plane
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
