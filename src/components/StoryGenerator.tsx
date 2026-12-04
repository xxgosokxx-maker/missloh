"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CURRICULUM_GRADES,
  levelForGrade,
  type AppLevel,
  type Grade,
} from "@/lib/curriculum/levels";
import { pageTargetForGrade } from "@/lib/curriculum/pageTargets";
import { ART_STYLES } from "@/lib/artStyles";

export function StoryGenerator() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [language, setLanguage] = useState("Mandarin");
  const [level, setLevel] = useState<AppLevel>(1);
  const [grade, setGrade] = useState<string>("");

  function onLanguageChange(value: string) {
    setLanguage(value);
    if (value !== "French") setGrade("");
  }

  function onGradeChange(value: string) {
    setGrade(value);
    if (value) setLevel(levelForGrade(Number(value) as Grade));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr(null);
    const form = new FormData(e.currentTarget);
    const payload = {
      title: String(form.get("title")),
      description: String(form.get("description")),
      difficulty: level,
      language,
      imageStyle: String(form.get("imageStyle")),
      voice: String(form.get("voice")),
      grade: grade ? Number(grade) : null,
    };
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(await res.text());
      router.refresh();
      (e.target as HTMLFormElement).reset();
    } catch (e: unknown) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">
        <span className="label">Title</span>
        <input
          required
          name="title"
          className="input"
          placeholder="The Cat Who Found A Mushroom"
        />
      </label>
      <label className="sm:col-span-2">
        <span className="label">Description</span>
        <textarea
          required
          name="description"
          rows={3}
          className="input"
          placeholder="A whimsical tale about curiosity…"
        />
      </label>
      <label>
        <span className="label">Language</span>
        <select
          required
          name="language"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          className="input"
        >
          <option value="French">French</option>
          <option value="Mandarin">Mandarin</option>
        </select>
      </label>
      <label>
        <span className="label">Art style</span>
        <select required name="imageStyle" defaultValue="Ghibli" className="input">
          {ART_STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="label">Level</span>
        <select
          required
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
            onChange={(e) => onGradeChange(e.target.value)}
            className="input"
          >
            <option value="">Auto (from level)</option>
            {CURRICULUM_GRADES.map((g) => {
              const pages = pageTargetForGrade(g);
              return (
                <option key={g} value={g}>
                  Grade {g} ({pages.min}–{pages.max} pages)
                </option>
              );
            })}
          </select>
        </label>
      )}
      <label className="sm:col-span-2">
        <span className="label">Narrator voice</span>
        <div className="mt-1 grid grid-cols-2 gap-2">
          <VoicePill value="female" defaultChecked>
            ♀ Female
          </VoicePill>
          <VoicePill value="male">♂ Male</VoicePill>
        </div>
      </label>
      {language === "French" && (
        <p className="text-xs text-ink-500 sm:col-span-2">
          Stories are aligned to the Ontario French Immersion curriculum. Picking
          a grade also sets the level; leave it on Auto to use the level.
        </p>
      )}
      <div className="flex items-end sm:col-span-2">
        <button disabled={loading} className="btn-primary w-full">
          {loading ? "Generating…" : "Generate story"}
        </button>
      </div>
      {err && (
        <div className="sm:col-span-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {err}
        </div>
      )}
    </form>
  );
}

function VoicePill({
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
      <div className="flex items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-2.5 text-sm font-medium text-ink-700 transition hover:border-ink-300 hover:bg-ink-50 peer-checked:border-brand-500 peer-checked:bg-brand-50 peer-checked:text-brand-700 peer-checked:ring-2 peer-checked:ring-brand-500/20">
        {children}
      </div>
    </label>
  );
}
