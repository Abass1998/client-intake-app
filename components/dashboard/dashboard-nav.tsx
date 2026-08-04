import Link from "next/link";
import { LayoutDashboard, LogOut, Plus } from "lucide-react";
import { signOutFromForm } from "@/lib/actions/auth-actions";
import { ThemeToggle } from "@/components/theme-toggle";

export function DashboardNav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="flex items-center gap-2" prefetch={true}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15">
              <LayoutDashboard className="h-4 w-4 text-emerald-400" />
            </div>
            <span className="text-sm font-semibold text-foreground">
              Client Intake
            </span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dashboard"
              prefetch={true}
              className="rounded-md px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              Dashboard
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/intake/new"
            prefetch={true}
            className="hidden items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:inline-flex"
          >
            <Plus className="h-4 w-4" />
            New Brief
          </Link>

          <form action={signOutFromForm}>
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-2 text-sm text-muted-foreground transition hover:bg-muted hover:text-foreground"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}