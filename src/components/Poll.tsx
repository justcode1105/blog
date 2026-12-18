"use client";

import { useEffect, useState } from "react";

type PollOption = {
  _key: string;
  label: string;
  votes?: number;
};

type PollDocument = {
  _id: string;
  question: string;
  options: PollOption[];
};

export function Poll({ pollId }: { pollId: string }) {
  const [poll, setPoll] = useState<PollDocument | null>(null);
  const [hasVoted, setHasVoted] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.localStorage.getItem(`poll-voted:${pollId}`) === "true";
    } catch {
      return false;
    }
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/poll?pollId=${encodeURIComponent(pollId)}`)
      .then(async (response) => {
        const data = (await response.json()) as {
          success?: boolean;
          poll?: PollDocument | null;
        };
        if (!response.ok || !data.success) {
          throw new Error("This poll could not be loaded.");
        }
        if (active) setPoll(data.poll ?? null);
      })
      .catch(() => {
        if (active) setError("This poll could not be loaded.");
      });

    return () => {
      active = false;
    };
  }, [pollId]);

  async function handleVote(optionKey: string) {
    if (isSubmitting || hasVoted) return;

    setIsSubmitting(true);
    setError("");
    try {
      const response = await fetch("/api/poll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pollId, optionKey }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        options?: PollOption[];
        error?: string;
      };
      if (!response.ok || !data.success || !data.options) {
        throw new Error(data.error || "Your vote could not be submitted.");
      }

      setPoll((current) => (current ? { ...current, options: data.options ?? [] } : current));
      setHasVoted(true);
      try {
        window.localStorage.setItem(`poll-voted:${pollId}`, "true");
      } catch {
        // Voting still succeeds if browser storage is unavailable.
      }
    } catch (voteError) {
      setError(voteError instanceof Error ? voteError.message : "Your vote could not be submitted.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (!poll && !error) {
    return <div className="h-32 animate-pulse rounded-[1.25rem] bg-[#dbeafe]" />;
  }

  if (!poll) {
    return <p className="text-sm text-red-700">{error}</p>;
  }

  const totalVotes = poll.options.reduce(
    (total, option) => total + (Number.isFinite(option.votes) ? option.votes || 0 : 0),
    0,
  );

  return (
    <div className="my-8 rounded-[1.25rem] border border-[#0f172a]/10 bg-white/50 p-6">
      <h3 className="mb-4 text-lg font-bold">{poll.question}</h3>
      <div className="space-y-3">
        {poll.options.map((option) => {
          const percentage =
            totalVotes === 0 ? 0 : Math.round(((option.votes || 0) / totalVotes) * 100);

          return (
            <div key={option._key}>
              {hasVoted ? (
                <div>
                  <div className="mb-1 flex items-center justify-between text-sm font-semibold">
                    <span>{option.label}</span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-[#0f172a]/10">
                    <div
                      className="h-full rounded-full bg-[#2563eb]"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleVote(option._key)}
                  disabled={isSubmitting}
                  className="w-full rounded-xl border border-[#0f172a]/15 px-4 py-3 text-left font-semibold transition hover:border-[#2563eb] hover:bg-[#bfdbfe]/30 disabled:opacity-50"
                >
                  {option.label}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {hasVoted && (
        <p className="mt-4 text-center text-xs font-semibold text-[#0f172a]/55">
          Total votes: {totalVotes}
        </p>
      )}
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
    </div>
  );
}
