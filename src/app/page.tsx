import Link from "next/link";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { RandomGallery } from "@/components/RandomGallery";

const HIGHLIGHTS = [
  "Native-voice narration",
  "AI pronunciation coaching",
  "Built for the classroom",
];

export default async function HomePage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "teacher" ? "/teacher" : "/student");
  }

  return (
    <main className="relative min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-6 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
            <span className="font-display text-lg leading-none">M</span>
          </span>
          <span className="truncate font-display text-[15px] font-semibold tracking-tight text-ink-900 sm:text-[17px]">
            Miss Loh's{" "}
            <span className="text-brand-600">Language Master</span>
          </span>
        </Link>
        <Link href="/auth/signin" className="btn-secondary flex-none">
          Sign in
        </Link>
      </header>

      <section className="mx-auto grid max-w-6xl items-center gap-14 px-6 pb-24 pt-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pt-16">
        <div>
          <span className="eyebrow">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
            AI picture-book language learning
          </span>
          <h1 className="mt-6 font-display text-5xl leading-[1.02] tracking-tight text-ink-900 sm:text-6xl lg:text-7xl">
            Read. Listen.
            <br />
            <span className="text-brand-600">Find your voice.</span>
          </h1>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-ink-600 sm:text-lg">
            Open your next picture book, hear each page read in a native voice,
            then record yourself reading it back — with a friendly coach to
            guide you.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/auth/signin"
              className="btn-primary px-6 py-3 text-base"
            >
              Begin your journey
              <span aria-hidden>→</span>
            </Link>
            <Link
              href="/auth/signin/student"
              className="btn-secondary px-5 py-3 text-base"
            >
              I'm a student
            </Link>
          </div>
          <ul className="mt-10 flex max-w-lg flex-wrap gap-x-5 gap-y-2 text-sm text-ink-600">
            {HIGHLIGHTS.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span
                  className="grid h-4 w-4 place-items-center rounded-full bg-brand-100 text-[9px] font-bold text-brand-700"
                  aria-hidden
                >
                  ✓
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute -inset-8 -z-10 rounded-[3rem] bg-gradient-to-br from-brand-100/70 via-accent-100/50 to-transparent blur-2xl" />
          <div className="rounded-3xl border border-ink-100 bg-white p-3 shadow-lift">
            <RandomGallery compact />
          </div>
          <div className="mt-4 flex items-center justify-between px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
            <span>From Miss Loh's library</span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live scenes
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
