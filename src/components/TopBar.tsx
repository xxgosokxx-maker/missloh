import Link from "next/link";
import { signOut, auth } from "@/lib/auth";

export async function TopBar() {
  const session = await auth();
  const initial = session?.user?.name?.[0]?.toUpperCase() ?? "·";
  return (
    <header className="sticky top-0 z-30 border-b border-ink-100/80 bg-white/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
            <span className="font-display text-lg leading-none">M</span>
          </span>
          <span className="truncate font-display text-[17px] font-semibold tracking-tight text-ink-900">
            Miss Loh's{" "}
            <span className="text-brand-600">Language Master</span>
          </span>
        </Link>
        <div className="flex flex-none items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-ink-900 text-[11px] font-semibold text-white">
              {initial}
            </span>
            <div className="leading-tight">
              <div className="text-sm font-medium text-ink-900">
                {session?.user?.name}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
                {session?.user?.role}
              </div>
            </div>
          </div>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/" });
            }}
          >
            <button className="btn-ghost text-xs sm:text-sm">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
