import Link from "next/link";

export function SubscribeButton({ planName }: { planName: string }) {
  return (
    <Link
      href="/sign-up?redirect_url=%2Fpricing"
      className="mt-8 flex min-h-12 w-full items-center justify-center rounded-full bg-[#2563eb] px-5 py-3 text-center text-sm font-bold text-white transition hover:bg-[#1d4ed8]"
    >
      Join {planName}
    </Link>
  );
}
