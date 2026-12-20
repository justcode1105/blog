import { createPublicPageMetadata } from "@/lib/public-page-metadata";

export const metadata = createPublicPageMetadata(
  "Privacy Policy",
  "How The DevBlog handles account, newsletter, analytics, cookie, and payment information.",
  "/privacy",
);

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">Privacy Policy</h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: December 18, 2026.</p>
        <p>This Privacy Policy explains how The DevBlog handles information when you visit this website. The DevBlog is operated by the site maintainer and can be reached at <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.</p>
        <h2>Information we collect</h2>
        <p>We may receive technical information such as your IP address, browser type, device information, referring URL, and pages viewed. If you send feedback, comments, or other messages, we receive the information you choose to provide. We do not sell personal information.</p>
        <h2>Accounts and sign-in</h2>
        <p>
          Clerk provides account creation, sign-in, and session functionality.
          Information you submit to Clerk, such as your email address and any
          profile details you provide, is processed by Clerk to operate those
          features. TODO: Add a verified link to Clerk&apos;s current privacy
          information.
        </p>
        <h2>Newsletter</h2>
        <p>
          If you sign up for the newsletter, we collect your email address and
          use Brevo to send a confirmation email and manage the subscription.
          Newsletter subscription requires email confirmation. TODO: Confirm the
          newsletter retention and unsubscribe process and link the applicable
          Brevo privacy information.
        </p>
        <h2>Cookies and similar technologies</h2>
        <p>
          Clerk and other site features may use cookies for authentication and
          site operation. The site also uses browser local storage for poll and
          article-view functionality. Vercel Analytics, Google Tag Manager, and
          advertising partners may use cookies or similar technologies for
          analytics and advertising. You can manage or delete cookies through
          your browser settings; blocking them may affect some features. TODO:
          Confirm the cookies and similar technologies actually set in production,
          their durations, and whether consent controls are required.
        </p>
        <h2>Analytics</h2>
        <p>
          The site uses Vercel Analytics and Google Tag Manager to understand
          site usage and support site measurement. These services may process
          technical information about visits and interactions. TODO: Confirm
          which Google Analytics or other tags are active through Tag Manager
          and link their applicable privacy information.
        </p>
        <h2>Google AdSense</h2>
        <p>
          We may use Google AdSense to display advertisements. Google and its partners may use cookies or similar technologies to serve and measure ads, including ads based on a user&apos;s prior visits to this website or other websites. Google may use information collected from this site for advertising and personalization as described in its policies.
          AdSense and Google Tag Manager scripts are not loaded for signed-in Supporter or Premium members with an active paid period.
          Learn more in{" "}
          <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer">Google&apos;s advertising policies</a>
          {" "}and manage personalized advertising through{" "}
          <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">Google Ads Settings</a>.
        </p>
        <h2>Sanity</h2>
        <p>We use Sanity to store and deliver published content. Content delivery may involve processing limited technical information necessary to serve the site.</p>
        <h2>Feedback and polls</h2>
        <p>Article feedback and poll votes are submitted to Sanity for aggregation. A poll vote may also be remembered in your browser&apos;s local storage so the same browser cannot submit a repeated vote through this interface.</p>
        <h2>Payments</h2>
        <p>
          Dodo Payments processes payment and checkout information when a
          paid membership purchase is available. The checkout integration sends the
          account&apos;s primary email address and name, when available, to Dodo,
          along with an account reference used to associate the subscription
          with access on this site. Payment details are handled through Dodo&apos;s
          checkout. TODO: Add a verified link to Dodo Payments&apos; current
          privacy information and confirm the precise information exchanged in
          production.
        </p>
        <h2>Data retention and your choices</h2>
        <p>
          TODO: Specify retention periods or criteria for account, newsletter,
          analytics, and billing records; describe applicable access, correction,
          deletion, and objection rights; and identify the process for making
          requests. Contact us with questions about information submitted through
          the site.
        </p>
        <h2>Policy details to confirm</h2>
        <p>
          TODO: Add the operator&apos;s legal name and address, applicable
          jurisdiction-specific disclosures, and the date this policy takes
          effect.
        </p>
        <h2>Contact</h2>
        <p>
          For privacy questions, email{" "}
          <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.
        </p>
      </div>
    </main>
  );
}
