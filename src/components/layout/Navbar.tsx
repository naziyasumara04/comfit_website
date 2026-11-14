'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Phone } from 'lucide-react';
import { ComfitLogo } from './ComfitLogo';
import { NAV_LINKS, COMPANY_INFO } from '@/lib/constants';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // Close mobile menu on path change (React 19 pattern without cascading effect)
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMobileMenuOpen(false);
  }

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Manage body scroll lock when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-[#1A1A1A]/95 backdrop-blur-md shadow-md py-3 sm:py-3.5'
            : 'bg-[#1A1A1A] py-3.5 sm:py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo aligned to the left */}
            <div className="flex-shrink-0 flex items-center">
              <ComfitLogo variant="dark" />
            </div>

            {/* Desktop & Tablet: Navigation + Call Us Button aligned on the right */}
            <div className="hidden md:flex items-center space-x-4 lg:space-x-6 xl:space-x-8">
              <nav className="flex items-center space-x-3.5 lg:space-x-5 xl:space-x-7">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      className={`relative text-[11px] lg:text-[13px] tracking-[0.05em] uppercase font-medium transition-colors duration-200 py-1 whitespace-nowrap ${
                        active ? 'text-white font-semibold' : 'text-stone-300 hover:text-white'
                      }`}
                    >
                      {link.name}
                      {active && (
                        <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#C9184A] rounded-full" />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Call Us Button */}
              <a
                href={`tel:${COMPANY_INFO.phone}`}
                className="inline-flex items-center space-x-1.5 lg:space-x-2 text-[11px] lg:text-[12px] uppercase tracking-wider font-semibold text-white bg-[#C9184A] hover:bg-[#a5133c] rounded-full px-3.5 lg:px-5 py-1.5 lg:py-2 transition-all duration-200 shadow-sm hover:shadow-md group flex-shrink-0 whitespace-nowrap"
                aria-label={`Call us at ${COMPANY_INFO.phoneFormatted}`}
              >
                <Phone className="w-3.5 h-3.5 transition-transform group-hover:scale-110 flex-shrink-0" />
                <span>Call Us</span>
              </a>
            </div>

            {/* Mobile Header: Call Us Action + Hamburger Menu on the right */}
            <div className="flex md:hidden items-center space-x-2 sm:space-x-3">
              <a
                href={`tel:${COMPANY_INFO.phone}`}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold text-white bg-[#C9184A] hover:bg-[#a5133c] rounded-full shadow-sm transition-colors"
                aria-label="Call Us"
              >
                <Phone className="w-3 h-3" />
                <span>Call Us</span>
              </a>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-stone-300 hover:text-white p-2 rounded-lg hover:bg-stone-800/60 transition-colors min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-0 bottom-0 top-[56px] sm:top-[64px] z-40 bg-[#1A1A1A] border-t border-stone-800 md:hidden flex flex-col justify-between px-5 sm:px-8 py-6 sm:py-8 overflow-y-auto">
          <nav className="flex flex-col space-y-4 sm:space-y-5">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-base sm:text-lg tracking-wider uppercase font-medium flex items-center justify-between border-b border-stone-800/80 pb-3 min-h-[44px] ${
                    active ? 'text-[#C9184A] font-semibold' : 'text-stone-200'
                  }`}
                >
                  <span>{link.name}</span>
                  {active && <span className="w-2 h-2 rounded-full bg-[#C9184A]" />}
                </Link>
              );
            })}
          </nav>

          <div className="mt-8 pt-6 border-t border-stone-800 flex flex-col space-y-4">
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              onClick={() => setMobileMenuOpen(false)}
              className="w-full inline-flex items-center justify-center space-x-2 py-3.5 bg-[#C9184A] hover:bg-[#a5133c] text-white uppercase text-xs tracking-widest font-semibold rounded-full shadow-md transition-colors min-h-[44px]"
            >
              <Phone className="w-4 h-4" />
              <span>Call Us: {COMPANY_INFO.phoneFormatted}</span>
            </a>
            <div className="text-center text-xs text-stone-400">
              <a href={`tel:${COMPANY_INFO.phone}`} className="hover:text-stone-200 block py-1">
                {COMPANY_INFO.phoneFormatted}
              </a>
              <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-stone-200 block py-1">
                {COMPANY_INFO.email}
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
