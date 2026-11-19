"use client";

import { useEffect } from "react";

export function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const storageKey = `post-viewed:${slug}`;
    try {
      if (window.localStorage.getItem(storageKey)) return;
      window.localStorage.setItem(storageKey, "true");
    } catch (error) {
      console.error("Unable to initialize article view tracking", error);
      return;
    }

    fetch("/api/views", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug }),
    })
      .then(async (response) => {
        if (!response.ok) {
          const data = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(data?.error || "The article view could not be recorded");
        }
      })
      .catch((error: unknown) => {
        try {
          window.localStorage.removeItem(storageKey);
        } catch (storageError) {
          console.error("Unable to reset article view tracking", storageError);
        }
        console.error("Unable to record article view", error);
      });
  }, [slug]);

  return null;
}
