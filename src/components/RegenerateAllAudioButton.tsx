"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

export function RegenerateAllAudioButton({
  storyId,
  sceneCount,
  missingCount = 0,
}: {
  storyId: string;
  sceneCount: number;
  missingCount?: number;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [err, setErr] = useState<string | null>(null);

  const needsBackfill = missingCount > 0;

  function onClick() {
    const message = needsBackfill
      ? `Generate audio for ${missingCount} page${missingCount === 1 ? "" : "s"} that ${missingCount === 1 ? "is" : "are"} still pending?`
      : `Regenerate audio for all ${sceneCount} scene${sceneCount === 1 ? "" : "s"}? This will overwrite the current narration.`;
    if (!confirm(message)) return;

    start(async () => {
      setErr(null);
      try {
        const query = needsBackfill ? "?missing=1" : "";
        const res = await fetch(
          `/api/stories/${storyId}/regenerate-audio${query}`,
          { method: "POST" }
        );
        if (!res.ok) throw new Error(await res.text());
        const data = (await res.json()) as { failed: number };
        if (data.failed > 0) {
          setErr(
            `${data.failed} page${data.failed === 1 ? "" : "s"} still failed — try again.`
          );
        }
        router.refresh();
      } catch (e) {
        setErr((e as Error).message);
      }
    });
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={onClick}
        disabled={pending || sceneCount === 0 || (needsBackfill && missingCount === 0)}
        className={
          needsBackfill
            ? "inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm transition hover:border-amber-400 hover:bg-amber-100 disabled:opacity-50"
            : "inline-flex items-center gap-1.5 rounded-full border border-ink-200 bg-white px-3 py-1.5 text-xs font-medium text-ink-700 shadow-sm transition hover:border-ink-300 hover:bg-ink-50 hover:text-ink-900 disabled:opacity-50"
        }
        title={
          needsBackfill
            ? "Generate audio for pages that are still pending"
            : "Regenerate audio for every scene in this story"
        }
      >
        <span aria-hidden>🔊</span>{" "}
        {pending
          ? needsBackfill
            ? "Generating…"
            : "Regenerating…"
          : needsBackfill
            ? `Generate ${missingCount} pending audio`
            : "Regenerate all audio"}
      </button>
      {err && <span className="text-xs text-red-600">{err}</span>}
    </div>
  );
}
