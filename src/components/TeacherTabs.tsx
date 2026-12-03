"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/teacher", label: "Stories" },
  { href: "/teacher/students", label: "Students" },
  { href: "/teacher/leaderboard", label: "Leaderboard" },
  { href: "/teacher/settings", label: "Settings" },
];

export function TeacherTabs() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/teacher") {
      return (
        pathname === "/teacher" || pathname.startsWith("/teacher/stories")
      );
    }
    return pathname.startsWith(href);
  }

  return (
    <nav className="border-b border-ink-100/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex items-center gap-1 overflow-x-auto py-2">
          {TABS.map((tab) => {
            const active = isActive(tab.href);
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  active
                    ? "bg-ink-900 text-white shadow-sm"
                    : "text-ink-600 hover:bg-ink-100 hover:text-ink-900"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
