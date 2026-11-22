"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export function SiteHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Stories", href: "/latest" },
    { name: "Categories", href: "/topics" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#0f172a]/10 bg-[#f8fafc]/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6 md:px-10">
        <Link
          href="/"
          className="text-xl font-bold tracking-[-0.04em]"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          The DevBlog<span className="text-[#1d4ed8]">.</span>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-semibold md:flex" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : link.href === "/topics"
                  ? pathname.startsWith("/topics")
                  : link.href === "/latest"
                    ? pathname === "/latest" || pathname.startsWith("/blog")
                    : pathname.startsWith(link.href);
            return (
              <Link
                key={link.name}
                href={link.href}
                className={isActive ? "text-[#2563eb]" : "text-[#0f172a]/65 transition-colors hover:text-[#0f172a]"}
              >
                {link.name}
              </Link>
            );
          })}
          <form action="/search" method="get" role="search" className="relative">
            <label htmlFor="desktop-article-search" className="sr-only">Search articles</label>
            <input
              id="desktop-article-search"
              name="q"
              type="search"
              placeholder="Search articles"
              className="h-10 w-44 rounded-full border border-[#0f172a]/15 bg-white px-4 pr-10 text-sm font-normal outline-none transition placeholder:text-[#0f172a]/40 focus:w-52 focus:border-[#2563eb]"
            />
            <button
              type="submit"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#0f172a]/55 transition hover:text-[#2563eb]"
              aria-label="Submit article search"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
              </svg>
            </button>
          </form>
        </nav>

        <button
          type="button"
          className="p-2 text-[#0f172a] md:hidden"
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
          className="border-t border-[#0f172a]/10 bg-[#f8fafc] px-6 py-4 md:hidden"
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
            <form action="/search" method="get" role="search" className="relative mt-1">
              <label htmlFor="mobile-article-search" className="sr-only">Search articles</label>
              <input
                id="mobile-article-search"
                name="q"
                type="search"
                placeholder="Search articles"
                className="h-11 w-full rounded-full border border-[#0f172a]/15 bg-white px-4 pr-12 text-sm outline-none focus:border-[#2563eb]"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#0f172a]/55"
                aria-label="Submit article search"
              >
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
                </svg>
              </button>
            </form>
          </div>
        </nav>
      )}
    </header>
  );
}
