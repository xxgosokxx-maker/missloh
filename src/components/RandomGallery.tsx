"use client";

import { useEffect, useState } from "react";

type GalleryItem = { url: string; subtitle: string };

export function RandomGallery({ compact = false }: { compact?: boolean }) {
  const [items, setItems] = useState<GalleryItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/gallery?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: GalleryItem[]) => {
        if (!cancelled) setItems(data);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const gridClass = compact
    ? "grid w-full grid-cols-2 gap-3"
    : "grid w-full grid-cols-2 gap-3 sm:grid-cols-4";

  if (items === null) {
    return (
      <div className={gridClass}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square animate-pulse rounded-2xl bg-ink-100 ring-1 ring-ink-100"
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    const tiles = [
      { label: "Aa", className: "from-brand-300 to-brand-500" },
      { label: "é", className: "from-accent-300 to-accent-500" },
      { label: "你", className: "from-ink-300 to-ink-500" },
      { label: "好", className: "from-brand-200 to-accent-400" },
    ];
    return (
      <div className={gridClass}>
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className={`flex aspect-square items-center justify-center rounded-2xl bg-gradient-to-br ${tile.className} font-display text-4xl text-white/90`}
            aria-hidden
          >
            {tile.label}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={gridClass}>
      {items.map((img, i) => (
        <div
          key={i}
          className="group relative aspect-square overflow-hidden rounded-2xl bg-ink-100 ring-1 ring-ink-100"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={img.url}
            alt={img.subtitle}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      ))}
    </div>
  );
}
