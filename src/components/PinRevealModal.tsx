"use client";

import { useEffect, useRef, useState } from "react";

export function PinRevealModal({
  pin,
  title,
  subtitle,
  onClose,
}: {
  pin: string;
  title: string;
  subtitle?: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Lock body scroll and handle Escape key
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(pin);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-ink-900/40 backdrop-blur-sm"
      onClick={onClose}
      aria-modal="true"
      role="dialog"
    >
      {/* Centring wrapper — never overflows, always visible */}
      <div className="flex h-full w-full items-center justify-center p-4">
        {/* Dialog box — intrinsic height, capped so it can never exceed the screen */}
        <div
          ref={dialogRef}
          className="flex w-full max-w-sm flex-col rounded-2xl border border-ink-100 bg-white shadow-2xl"
          style={{ maxHeight: "calc(100dvh - 2rem)" }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-ink-100 px-5 py-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                {subtitle ?? "New PIN"}
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-ink-900">{title}</h2>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="ml-4 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-500 transition hover:bg-ink-200 hover:text-ink-700"
            >
              <svg className="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>

          {/* PIN digits */}
          <div className="flex justify-center gap-2 px-5 py-6">
            {pin.split("").map((d, i) => (
              <div
                key={i}
                className="flex h-14 w-10 items-center justify-center rounded-xl border border-ink-200 bg-ink-50 font-mono text-2xl font-bold text-ink-900"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="border-t border-ink-100 px-5 py-4">
            <p className="mb-4 text-xs text-ink-500">
              This PIN won&apos;t be shown again — copy it and share with the student.
            </p>
            <div className="flex gap-2">
              <button
                onClick={copy}
                className="flex-1 rounded-xl border border-ink-200 bg-white py-2.5 text-sm font-semibold text-ink-700 transition hover:bg-ink-50 active:scale-95"
              >
                {copied ? "✓ Copied" : "Copy PIN"}
              </button>
              <button
                onClick={onClose}
                className="flex-1 rounded-xl bg-ink-900 py-2.5 text-sm font-semibold text-white transition hover:bg-ink-800 active:scale-95"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
