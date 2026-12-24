"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Show,
  SignInButton,
  UserButton,
} from "@clerk/nextjs";
import { POST_CATEGORIES } from "@/lib/categories";

export function SiteHeader() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const mobileMenuRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Latest", href: "/latest" },
    { name: "Pricing", href: "/pricing" },
  ];
  const categoryPriority = [
    "cybersecurity",
    "cloud-devops",
    "software-developer-tools",
    "ai-machine-learning",
    "tech-business",
    "mobile-gadgets",
  ];
  const categoryLinks = POST_CATEGORIES.map((category) => ({
    name: category.name,
    href: `/topics/${category.slug}`,
    priority: categoryPriority.indexOf(category.slug),
  })).sort((a, b) => a.priority - b.priority);
  const isLinkActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : href === "/latest"
        ? pathname === "/latest" || pathname.startsWith("/blog/")
        : pathname === href;

  useEffect(() => {
    if (!isMobileMenuOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!(event.target instanceof Node)) return;
      if (
        mobileMenuRef.current?.contains(event.target) ||
        menuButtonRef.current?.contains(event.target)
      ) {
        return;
      }

      setIsMobileMenuOpen(false);
    };

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isMobileMenuOpen]);

  return (
    <header id="site-header" className="sticky top-0 z-50 w-full border-b border-[#0f172a]/10 bg-white/75 backdrop-blur">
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
            return (
              <Link
                key={link.name}
                href={link.href}
                className={isLinkActive(link.href) ? "text-[#2563eb]" : "text-[#0f172a]/65 transition-colors hover:text-[#0f172a]"}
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
          <div className="flex items-center gap-2">
            <Show when="signed-out">
              <SignInButton mode="modal">
                <button className="rounded-full px-3 py-2 text-sm font-semibold text-[#0f172a]/65 transition hover:text-[#2563eb]">
                  Sign in
                </button>
              </SignInButton>
              <Link
                href="/sign-up"
                className="rounded-full bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
              >
                Sign up
              </Link>
            </Show>
            <Show when="signed-in">
              <UserButton />
            </Show>
          </div>
        </nav>

        <button
          ref={menuButtonRef}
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

      <nav className="hidden border-t border-[#0f172a]/10 md:block" aria-label="Technology categories">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-3 overflow-x-auto px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] md:px-10">
          {categoryLinks.map((link, index) => {
            return (
              <span key={link.href} className="flex shrink-0 items-center gap-3">
                {index > 0 && (
                  <span className="select-none text-black" aria-hidden="true">|</span>
                )}
                <Link
                  href={link.href}
                  aria-current={isLinkActive(link.href) ? "page" : undefined}
                  className={`transition-colors hover:text-[#2563eb] ${
                    isLinkActive(link.href) ? "text-[#2563eb]" : "text-[#0f172a]/65"
                  }`}
                >
                  {link.name}
                </Link>
              </span>
            );
          })}
        </div>
      </nav>

      <nav
        ref={mobileMenuRef}
        id="mobile-navigation"
        aria-hidden={!isMobileMenuOpen}
        inert={!isMobileMenuOpen}
        className={`absolute inset-x-0 top-full z-50 overflow-y-auto border-t border-[#0f172a]/10 bg-white/90 px-6 py-4 backdrop-blur transition-[max-height,opacity,transform] duration-300 ease-out md:hidden ${
          isMobileMenuOpen
            ? "max-h-[calc(100dvh-4rem)] translate-y-0 opacity-100 shadow-lg"
            : "pointer-events-none max-h-0 -translate-y-2 opacity-0 shadow-none"
        }`}
        aria-label="Mobile navigation"
      >
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isLinkActive(link.href) ? "page" : undefined}
                className={`text-sm font-semibold ${
                  isLinkActive(link.href) ? "text-[#2563eb]" : "text-[#0f172a]"
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <div className="border-t border-[#0f172a]/15 pt-4">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0f172a]/55">
                Categories
              </p>
              <div className="mt-3 flex flex-col gap-4">
                {categoryLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isLinkActive(link.href) ? "page" : undefined}
                    className={`text-sm font-semibold transition-colors hover:text-[#2563eb] ${
                      isLinkActive(link.href) ? "text-[#2563eb]" : "text-[#0f172a]"
                    }`}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
            </div>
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
            <div className="flex items-center gap-3 border-t border-[#0f172a]/15 pt-4">
              <Show when="signed-out">
                <SignInButton mode="modal">
                  <button className="rounded-full border border-[#0f172a]/15 px-4 py-2 text-sm font-semibold text-[#0f172a]">
                    Sign in
                  </button>
                </SignInButton>
                <Link
                  href="/sign-up"
                  className="rounded-full bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white"
                >
                  Sign up
                </Link>
              </Show>
              <Show when="signed-in">
                <UserButton />
              </Show>
            </div>
          </div>
      </nav>
    </header>
  );
}
