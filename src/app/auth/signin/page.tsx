import Link from "next/link";
import { signIn, auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SignInPage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "teacher" ? "/teacher" : "/student");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-5 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-brand-100/70 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-64 w-64 translate-x-1/4 translate-y-1/4 rounded-full bg-accent-100/60 blur-3xl" />
      </div>

      <div className="w-full max-w-[26rem]">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-ink-900"
        >
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600 text-white shadow-sm">
            <span className="font-display text-lg leading-none">M</span>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Miss Loh's <span className="text-brand-600">Language Master</span>
          </span>
        </Link>

        <div className="card mt-8 p-7 sm:p-8">
          <h1 className="font-display text-3xl tracking-tight text-ink-900">
            Welcome back.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            Teachers sign in with Google. Students sign in with your assigned
            class code and PIN.
          </p>

          <form
            className="mt-6"
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/" });
            }}
          >
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-3 rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-semibold text-ink-800 shadow-sm transition hover:border-ink-300 hover:bg-ink-50"
            >
              <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden>
                <path
                  fill="#FFC107"
                  d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6.1 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
                />
                <path
                  fill="#FF3D00"
                  d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6.1 29.6 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
                />
                <path
                  fill="#4CAF50"
                  d="M24 44c5.5 0 10.4-2.1 14.1-5.5l-6.5-5.5C29.6 34.7 26.9 36 24 36c-5.3 0-9.7-3.4-11.3-8l-6.6 5C9.5 39.6 16.2 44 24 44z"
                />
                <path
                  fill="#1976D2"
                  d="M43.6 20.5H42V20H24v8h11.3c-.7 2-2 3.7-3.7 5l6.5 5.5C41.2 36 44 30.5 44 24c0-1.2-.1-2.3-.4-3.5z"
                />
              </svg>
              Continue with Google
            </button>
          </form>

          <div className="my-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-500">
            <span className="h-px flex-1 bg-ink-200" />
            or
            <span className="h-px flex-1 bg-ink-200" />
          </div>

          <Link
            href="/auth/signin/student"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-semibold text-ink-800 shadow-sm transition hover:border-ink-300 hover:bg-ink-50"
          >
            I'm a student
            <span className="text-ink-400" aria-hidden>
              →
            </span>
          </Link>

          <p className="mt-6 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">
            Class code + 6-digit PIN
          </p>
        </div>
      </div>
    </main>
  );
}
