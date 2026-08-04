import Link from "next/link";
import { LayoutDashboard, ArrowRight } from "lucide-react";

interface AuthShellProps {
  title: string;
  subtitle: string;
  switchHref: string;
  switchPrompt: string;
  switchLabel: string;
  children: React.ReactNode;
}

export function AuthShell({
  title,
  subtitle,
  switchHref,
  switchPrompt,
  switchLabel,
  children,
}: AuthShellProps) {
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
            Transform Client Briefs into{" "}
            <span className="text-emerald-500 dark:text-emerald-400">
              Actionable Specifications.
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Capture structured intake responses, generate professional briefs,
            and keep your team aligned from kickoff to delivery.
          </p>
        </div>

        <Link
          href={switchHref}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          {switchPrompt}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-8 text-center text-sm text-muted-foreground">
            {switchPrompt}{" "}
            <Link
              href={switchHref}
              className="font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300"
            >
              {switchLabel}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}