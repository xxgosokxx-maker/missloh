"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CURRICULUM_GRADES,
  levelForGrade,
  type AppLevel,
  type Grade,
} from "@/lib/curriculum/levels";

export function RemixStoryButton({
  storyId,
  originalTitle,
}: {
  storyId: string;
  originalTitle: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [language, setLanguage] = useState("French");
  const [level, setLevel] = useState<AppLevel>(1);
  const [grade, setGrade] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      language,
      difficulty: level,
      title: String(form.get("title") ?? "").trim() || undefined,
      voice: String(form.get("voice")),
      grade: grade ? Number(grade) : null,
    };
    try {
      const res = await fetch(`/api/stories/${storyId}/remix`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      setOpen(false);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 transition hover:text-brand-700"
      >
        <span aria-hidden>✦</span> Remix
      </button>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-ink-100 bg-ink-50/70 p-4"
    >
      <div className="grid grid-cols-2 gap-3">
        <label>
          <span className="label">Language</span>
          <select
            name="language"
            value={language}
            onChange={(e) => {
              setLanguage(e.target.value);
              if (e.target.value !== "French") setGrade("");
            }}
            className="input"
          >
            <option value="French">French</option>
            <option value="Mandarin">Mandarin</option>
          </select>
        </label>
        <label>
          <span className="label">Level</span>
          <select
            name="difficulty"
            value={String(level)}
            disabled={!!grade}
            onChange={(e) => setLevel(Number(e.target.value) as AppLevel)}
            className="input disabled:opacity-60"
          >
            <option value="1">1 — Beginner</option>
            <option value="2">2 — Intermediate</option>
            <option value="3">3 — Advanced</option>
          </select>
        </label>
        {language === "French" && (
          <label>
            <span className="label">Grade (French Immersion)</span>
            <select
              name="grade"
              value={grade}
              onChange={(e) => {
                const value = e.target.value;
                setGrade(value);
                if (value) setLevel(levelForGrade(Number(value) as Grade));
              }}
              className="input"
            >
              <option value="">Auto (from level)</option>
              {CURRICULUM_GRADES.map((g) => (
                <option key={g} value={g}>
                  Grade {g}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      <label className="mt-3 block">
        <span className="label">Title (optional)</span>
        <input name="title" placeholder={originalTitle} className="input" />
      </label>
      <div className="mt-3">
        <span className="label">Narrator voice</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <RemixVoicePill value="female" defaultChecked>
            ♀ Female
          </RemixVoicePill>
          <RemixVoicePill value="male">♂ Male</RemixVoicePill>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <button disabled={loading} className="btn-primary flex-1">
          {loading ? "Remixing…" : "Create remix"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          disabled={loading}
          className="btn-secondary"
        >
          Cancel
        </button>
      </div>
      {err && <div className="mt-2 text-xs text-red-600">{err}</div>}
    </form>
  );
}

function RemixVoicePill({
  value,
  defaultChecked,
  children,
}: {
  value: string;
  defaultChecked?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="relative cursor-pointer">
      <input
        type="radio"
        name="voice"
        value={value}
        defaultChecked={defaultChecked}
        className="peer sr-only"
      />
      <div className="flex items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-3 py-2 text-xs font-medium text-ink-700 transition hover:border-ink-300 hover:bg-ink-50 peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-checked:ring-2 peer-checked:ring-brand-500/20">
        {children}
      </div>
    </label>
  );
}
