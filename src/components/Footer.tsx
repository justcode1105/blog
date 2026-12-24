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
    <footer id="site-footer" className="mt-auto border-t border-[#0f172a]/10 bg-white/75 backdrop-blur">
      <div className="mx-auto w-full max-w-6xl px-6 py-12 md:px-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          <div>
            <Link href="/" className="text-xl font-bold tracking-[-0.04em]">
              The DevBlog<span className="text-[#1d4ed8]">.</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#0f172a]/60">
              Security, cloud, AI, and developer-tool reporting for developers, with practical steps to put the news to work.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Explore</h2>
            <ul className="mt-4 space-y-2">
              <li><Link href="/" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Home</Link></li>
              <li><Link href="/pricing" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Pricing</Link></li>
              <li><Link href="/faq" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">FAQ</Link></li>
              <li><Link href="/about" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">About</Link></li>
              <li><Link href="/author/methembe-nyoni" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Author</Link></li>
              <li><Link href="/topics" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Topics</Link></li>
              <li><Link href="/contact" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-[0.16em]">Legal</h2>
            <ul className="mt-4 space-y-2">
              <li><Link href="/privacy" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Terms of Service</Link></li>
              <li><Link href="/refund-policy" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Refund Policy</Link></li>
              <li><Link href="/cookie-policy" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Cookie Policy</Link></li>
              <li><Link href="/editorial-policy" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Editorial Policy</Link></li>
              <li><Link href="/corrections-policy" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Corrections Policy</Link></li>
              <li><Link href="/copyright" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">Copyright</Link></li>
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
                  className="inline-flex items-center gap-2 text-sm text-[#0f172a]/65 hover:text-[#0f172a]"
                  aria-label="Visit The DevBlog on GitHub"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
              </li>
              <li><Link href="/feed.xml" className="text-sm text-[#0f172a]/65 hover:text-[#0f172a]">RSS feed</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between border-t border-[#0f172a]/10 pt-8 text-sm text-[#0f172a]/50 md:flex-row">
          <p>&copy; {currentYear} The DevBlog. All rights reserved.</p>
          <p className="mt-4 md:mt-0">Published and maintained by Methembe Nyoni.</p>
        </div>
      </div>
    </footer>
  );
}
