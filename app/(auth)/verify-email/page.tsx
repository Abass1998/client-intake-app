import Link from "next/link";
import { Suspense } from "react";
import { LayoutDashboard } from "lucide-react";
import { VerifyEmailCard } from "./verify-email-form";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: { email?: string };
}) {
  const email = searchParams.email ?? "";

  return (
    <div className="grid min-h-screen grid-cols-1 bg-background lg:grid-cols-2">
      {/* Value proposition panel (desktop only) */}
      <div className="hidden flex-col justify-between border-r border-border p-12 lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15">
            <LayoutDashboard className="h-5 w-5 text-emerald-500 dark:text-emerald-400" />
          </div>
          <span className="text-base font-semibold text-foreground">
            Client Intake
          </span>
        </Link>

        <div className="max-w-md">
          <h2 className="text-4xl font-bold leading-tight tracking-tight text-foreground">
            You&apos;re one step away from seamless{" "}
            <span className="text-emerald-500 dark:text-emerald-400">
              client onboarding.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Transform client briefs into actionable specifications effortlessly
            — capture structured intake responses and keep your team aligned
            from kickoff to delivery.
          </p>
        </div>

        <Link
          href="/login"
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          Back to Sign In
        </Link>
      </div>

      {/* Verification card panel */}
      <div className="flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Check your inbox
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            We&apos;ve sent a verification link to your email.
          </p>

          <div className="mt-8">
            <Suspense>
              <VerifyEmailCard email={email} />
            </Suspense>
          </div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            Already verified?{" "}
            <Link
              href="/login"
              className="font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}