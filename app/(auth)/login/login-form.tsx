"use client";

import { useEffect, useState } from "react";
import { useFormState, useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils/utils";
import { type AuthActionResult } from "@/lib/actions/auth-actions";

type LoginFormProps = {
  initialState: AuthActionResult;
  serverAction: (
    prevState: AuthActionResult,
    formData: FormData
  ) => Promise<AuthActionResult>;
  googleAction: () => Promise<AuthActionResult>;
  isSignup?: boolean;
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? "Please wait..." : label}
    </button>
  );
}

export function AuthForm({
  initialState,
  serverAction,
  googleAction,
  isSignup = false,
}: LoginFormProps) {
  const [state, formAction] = useFormState(serverAction, initialState);
  const [googlePending, setGooglePending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (state?.error) {
      toast.error(state.error);
    }
  }, [state?.error]);

  async function handleGoogle() {
    setGooglePending(true);
    try {
      const res = await googleAction();
      if (!res.success && res.error) {
        toast.error(res.error);
      }
    } catch {
      toast.error("Failed to sign in with Google.");
    } finally {
      setGooglePending(false);
    }
  }

  const inputClass = cn(
    "w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground",
    "focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
  );

  return (
    <div className="space-y-6">
      {/* Google OAuth button — prominent */}
      <button
        type="button"
        onClick={() => void handleGoogle()}
        disabled={googlePending}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted focus:outline-none focus:ring-2 focus:ring-emerald-500/40 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googlePending && <Loader2 className="h-4 w-4 animate-spin" />}
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 5.04c1.6 0 3.03.55 4.16 1.63l3.1-3.1C17.36 1.72 14.88.7 12 .7 7.32.7 3.3 3.36 1.4 7.2l3.61 2.8C6.1 7.14 8.83 5.04 12 5.04z"
          />
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.28 1.48-1.12 2.73-2.39 3.58l3.44 2.67c2.01-1.85 3.97-4.6 3.97-8.49z"
          />
          <path
            fill="#FBBC05"
            d="M5.01 14.29a7.1 7.1 0 0 1 0-4.58L1.4 6.9a12.1 12.1 0 0 0 0 10.2l3.61-2.81z"
          />
          <path
            fill="#34A853"
            d="M12 23.3c3.24 0 5.95-1.07 7.94-2.9l-3.44-2.67c-.96.64-2.2 1.02-4.5 1.02-3.17 0-5.9-2.1-6.87-4.92L1.99 16.6C3.3 20.64 7.32 23.3 12 23.3z"
          />
        </svg>
        Continue with Google
      </button>

      {/* Email divider */}
      <div className="flex items-center gap-3 py-1">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          or with email
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <form action={formAction} className="space-y-4">
        {isSignup && (
          <div>
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-medium text-foreground"
            >
              Full name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              required
              className={inputClass}
              placeholder="Jane Doe"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className={inputClass}
            placeholder="you@company.com"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block text-sm font-medium text-foreground"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              required
              minLength={6}
              className={cn(inputClass, "pr-10")}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground focus:outline-none"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {state?.error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-600 dark:text-red-400"
          >
            {state.error}
          </p>
        )}

        <SubmitButton label={isSignup ? "Create account" : "Sign in"} />
      </form>
    </div>
  );
}
