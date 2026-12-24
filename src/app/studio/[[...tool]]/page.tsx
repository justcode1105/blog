"use client";

import dynamic from "next/dynamic";
import config from "../../../../sanity.config";

const NextStudio = dynamic(
  () => import("next-sanity/studio").then((module) => module.NextStudio),
  { ssr: false },
);

export default function StudioPage() {
  return (
    <main className="studio-shell min-h-screen">
      <NextStudio config={config} />
    </main>
  );
}
