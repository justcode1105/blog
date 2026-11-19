"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function SiteHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Stories", href: "/#stories" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#17211b]/10 bg-[#f7f5ef]/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 md:px-10">
        <Link
          href="/"
          className="text-xl font-bold tracking-[-0.04em]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          The DevBlog<span className="text-[#73a22b]">.</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const isActive = link.href === "/" ? pathname === "/" : pathname.startsWith("/blog");
            return (
              <Link
                key={link.name}
                href={link.href}
                className={isActive ? "text-[#648c2d]" : "text-[#17211b]/65 transition-colors hover:text-[#17211b]"}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          className="p-2 text-[#17211b] md:hidden"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {isMobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18 18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-[#17211b]/10 bg-[#f7f5ef] px-6 py-4 md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className="text-sm font-semibold"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
