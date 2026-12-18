import type { Metadata } from "next";
import { createPublicPageMetadata } from "@/lib/public-page-metadata";

export const metadata: Metadata = createPublicPageMetadata(
  "Refund and Cancellation Policy",
  "The DevBlog's cancellation and refund policy for paid memberships.",
  "/refund-policy",
);

export default function RefundPolicyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 pb-20 pt-12 md:px-10 md:pt-16">
      <h1 className="text-5xl font-bold leading-[0.98] tracking-[-0.06em] md:text-7xl">
        Refund and Cancellation Policy
      </h1>
      <div className="prose mt-8 max-w-none text-lg text-[#0f172a]/75">
        <p>Last updated: December 18, 2026.</p>
        <p>
          Paid memberships are not available for purchase until the
          cancellation and refund terms below are confirmed. The placeholders
          are not commitments or a final policy.
        </p>
        <h2>Cancellation</h2>
        <p>
          TODO: State how to cancel, whether cancellation can happen at any time,
          and whether any notice period applies.
        </p>
        <h2>Access after cancellation</h2>
        <p>
          TODO: State whether paid membership access continues to the end of the current
          paid billing period or ends at another time.
        </p>
        <h2>Refunds</h2>
        <p>
          TODO: Decide whether refunds are offered, the eligibility window, any
          content-access conditions, and how to request a refund. Do not rely on
          an example refund window until it is expressly confirmed here.
        </p>
        <h2>How to contact us</h2>
        <p>
          For cancellation or refund questions, email{" "}
          <a href="mailto:info@thedevblog.tech">info@thedevblog.tech</a>.
        </p>
      </div>
    </main>
  );
}
