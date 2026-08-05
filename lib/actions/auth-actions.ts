"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const LoginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

const SignupSchema = LoginSchema.extend({
  fullName: z.string().min(1, "Full name is required."),
});

export type AuthActionResult = {
  success: boolean;
  error?: string;
};

/**
 * Resolves the app origin for verification redirects. Prefers an explicit
 * `NEXT_PUBLIC_SITE_URL`, falls back to the browser origin when available,
 * and otherwise defaults to the production Vercel deployment URL.
 */
function getSiteOrigin(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://client-intake-app-gilt.vercel.app")
  );
}

export async function loginUser(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid form data.",
    };
  }

  const supabase = createClient();

  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to sign in.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signupUser(
  _prevState: AuthActionResult,
  formData: FormData
): Promise<AuthActionResult> {
  const parsed = SignupSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid form data.",
    };
  }

  const supabase = createClient();

  const origin = getSiteOrigin();

  let session: Awaited<
    ReturnType<typeof supabase.auth.signUp>
  >["data"]["session"];

  try {
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
        },
        emailRedirectTo: `${origin}/login?verified=true`,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    session = data.session;
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to sign up.",
    };
  }

  revalidatePath("/", "layout");

  // When email confirmation is disabled, Supabase returns a session and the
  // user is already signed in — send them straight to the dashboard.
  if (session) {
    redirect("/dashboard");
  }

  // Otherwise the user must verify their email before signing in.
  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function resendVerificationEmail(
  email: string
): Promise<AuthActionResult> {
  const parsed = z.string().email("Please enter a valid email address.").safeParse(email);

  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = createClient();

  const origin = getSiteOrigin();

  try {
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: parsed.data,
      options: {
        emailRedirectTo: `${origin}/login?verified=true`,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to resend email.",
    };
  }
}

export async function signInWithGoogle(): Promise<AuthActionResult> {
  const supabase = createClient();

  const origin = getSiteOrigin();

  try {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${origin}/api/auth/callback`,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to sign in with Google.",
    };
  }

  redirect("/dashboard");
}

export async function signOut(): Promise<AuthActionResult> {
  const supabase = createClient();

  try {
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { success: false, error: error.message };
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to sign out.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/login");
}

export async function signOutFromForm(): Promise<void> {
  await signOut();
}
