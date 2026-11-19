import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-7 md:px-10">
      <Link href="/" className="text-xl font-bold tracking-[-0.04em]">
        The DevBlog<span className="text-[#73a22b]">.</span>
      </Link>
      <nav className="flex items-center gap-6 text-sm font-semibold">
        <Link href="/#stories" className="hidden sm:block">Stories</Link>
      </nav>
    </header>
  );
}
