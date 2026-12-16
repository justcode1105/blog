"use client";

import { SignUp } from "@clerk/nextjs";
import { Suspense, useState } from "react";

export default function SignUpPage() {
  const [newsletter, setNewsletter] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="flex w-full max-w-md flex-col items-center gap-4">
        <label className="flex w-full cursor-pointer items-start gap-3 rounded-xl border border-[#0f172a]/15 bg-white p-4 text-sm text-[#0f172a] shadow-sm">
          <input
            type="checkbox"
            checked={newsletter}
            onChange={(event) => setNewsletter(event.target.checked)}
            className="mt-0.5 size-4 accent-[#2563eb]"
          />
          <span className="font-semibold">Email me the newsletter</span>
        </label>
        <Suspense>
          <SignUp unsafeMetadata={{ newsletter }} />
        </Suspense>
      </div>
    </main>
  );
}
