import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { loginUser, signInWithGoogle, type AuthActionResult } from "@/lib/actions/auth-actions";
import { AuthForm } from "./login-form";
import { AuthShell } from "@/components/auth/auth-shell";

const initialState: AuthActionResult = { success: false };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { verified?: string };
}) {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  const justVerified = searchParams.verified === "true";

  return (
    <AuthShell
      title="Sign in"
      subtitle="Sign in to continue to your dashboard."
      switchHref="/signup"
      switchPrompt="Don't have an account?"
      switchLabel="Sign up"
    >
      {justVerified && (
        <div
          role="status"
          className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Email verified — you can now sign in.{" "}
            <Link href="/signup" className="underline underline-offset-2">
              New to Client Intake?
            </Link>
          </span>
        </div>
      )}

      <Suspense>
        <AuthForm
          initialState={initialState}
          serverAction={loginUser}
          googleAction={signInWithGoogle}
        />
      </Suspense>
    </AuthShell>
  );
}