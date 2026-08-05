import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { signupUser, signInWithGoogle, type AuthActionResult } from "@/lib/actions/auth-actions";
import { AuthForm } from "../login/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

const initialState: AuthActionResult = { success: false };

export default async function SignupPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      title="Sign up"
      subtitle="Start generating client briefs in minutes."
      switchHref="/login"
      switchPrompt="Already have an account?"
      switchLabel="Sign in"
    >
      <Suspense>
        <AuthForm
          initialState={initialState}
          serverAction={signupUser}
          googleAction={signInWithGoogle}
          isSignup
        />
      </Suspense>
    </AuthShell>
  );
}