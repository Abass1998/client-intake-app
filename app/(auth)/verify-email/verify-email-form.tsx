"use client";

import { useState } from "react";
import { Mail, Loader2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { resendVerificationEmail } from "@/lib/actions/auth-actions";

interface VerifyEmailCardProps {
  email: string;
}

export function VerifyEmailCard({ email }: VerifyEmailCardProps) {
  const [pending, setPending] = useState(false);
  const [resent, setResent] = useState(false);

  async function handleResend() {
    setPending(true);
    try {
      const res = await resendVerificationEmail(email);
      if (res.success) {
        setResent(true);
        toast.success("Verification email sent. Check your inbox.");
      } else {
        toast.error(res.error ?? "Failed to resend verification email.");
      }
    } catch {
      toast.error("Failed to resend verification email.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15">
        <Mail className="h-7 w-7 text-emerald-500 dark:text-emerald-400" />
      </div>

      <h2 className="mt-5 text-lg font-semibold text-card-foreground">
        Confirm your email address
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        We&apos;ve sent a verification link to{" "}
        <span className="font-medium text-card-foreground">{email || "your inbox"}</span>
        . Click the link to activate your account — then sign in to get started.
      </p>

      <button
        type="button"
        onClick={() => void handleResend()}
        disabled={pending}
        className="mt-6 w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : resent ? (
          <>
            <CheckCircle2 className="h-4 w-4" />
            Email Sent
          </>
        ) : (
          "Resend Verification Email"
        )}
      </button>

      <p className="mt-4 text-xs text-muted-foreground">
        Haven&apos;t received anything? Check your spam or promotions folder.
      </p>
    </div>
  );
}