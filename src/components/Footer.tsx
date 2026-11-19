import Link from "next/link";
import { cacheLife } from "next/cache";
import { GitHubIcon } from "./SocialIcons";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}

export async function Footer() {
  const currentYear = await getCurrentYear();

  return (
    <footer className="mt-auto border-t border-[#17211b]/10 bg-[#eeece4]">
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <Link href="/" className="text-xl font-bold tracking-[-0.04em]">
              The DevBlog<span className="text-[#73a22b]">.</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#17211b]/60">
              Independent notes on creativity, craft, technology, and the beautifully ordinary.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Explore</h2>
            <ul className="mt-4 space-y-2">
              <li><Link href="/" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Home</Link></li>
              <li><Link href="/about" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">About</Link></li>
              <li><Link href="/topics" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Topics</Link></li>
              <li><Link href="/contact" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Legal</h2>
            <ul className="mt-4 space-y-2">
              <li><Link href="/privacy" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Terms of Service</Link></li>
              <li><Link href="/cookie-policy" className="text-sm text-[#17211b]/65 hover:text-[#17211b]">Cookie Policy</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Connect</h2>
            <ul className="mt-4 space-y-2">
              <li>
                <a
                  href="https://github.com/justcode1105"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-[#17211b]/65 hover:text-[#17211b]"
                  aria-label="Visit The DevBlog on GitHub"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between border-t border-[#17211b]/10 pt-8 text-sm text-[#17211b]/50 md:flex-row">
          <p>&copy; {currentYear} The DevBlog. All rights reserved.</p>
          <p className="mt-3 md:mt-0">Built with Next.js &amp; Sanity.</p>
        </div>
      </div>
    </footer>
  );
}
