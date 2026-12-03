import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { StudentSignInForm } from "./StudentSignInForm";

export default async function StudentSignInPage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "teacher" ? "/teacher" : "/student");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center px-5 py-12">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-brand-100/70 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-64 w-64 -translate-x-1/4 translate-y-1/4 rounded-full bg-accent-100/60 blur-3xl" />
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
            Student sign in
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-600">
            Enter your class code and 6-digit PIN to open your stories.
          </p>

          <StudentSignInForm />

          <div className="mt-6 text-center">
            <Link
              href="/auth/signin"
              className="text-xs font-medium text-ink-500 transition hover:text-ink-900"
            >
              ← Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
