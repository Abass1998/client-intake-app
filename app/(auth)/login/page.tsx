import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { loginUser, signInWithGoogle, type AuthActionResult } from "@/lib/actions/auth-actions";
import { AuthForm } from "./login-form";
import { AuthShell } from "@/components/auth/auth-shell";

const initialState: AuthActionResult = { success: false };

export default async function LoginPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <AuthShell
      title="Sign in"
      subtitle="Sign in to continue to your dashboard."
      switchHref="/signup"
      switchPrompt="Don't have an account?"
      switchLabel="Sign up"
    >
      <AuthForm
        initialState={initialState}
        serverAction={loginUser}
        googleAction={signInWithGoogle}
      />
    </AuthShell>
  );
}