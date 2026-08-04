"use server";

import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/lib/actions/intake-actions";

export type BriefRecord = {
  id: string;
  project_id: string;
  title: string;
  markdown_content: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export async function getBriefByProject(
  projectId: string
): Promise<ActionResult<BriefRecord>> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("briefs")
      .select("*")
      .eq("project_id", projectId)
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "No brief found for this project.",
      };
    }

    return {
      success: true,
      data: data as unknown as BriefRecord,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load brief.",
    };
  }
}

export async function listProjects(): Promise<
  ActionResult<
    Array<{
      id: string;
      client_name: string;
      client_company: string | null;
      project_type: string;
      status: string;
      created_at: string;
      updated_at: string;
    }>
  >
> {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "You must be signed in." };
  }

  try {
    const { data, error } = await supabase
      .from("projects")
      .select(
        "id, client_name, client_company, project_type, status, created_at, updated_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      data: data as unknown as Array<{
        id: string;
        client_name: string;
        client_company: string | null;
        project_type: string;
        status: string;
        created_at: string;
        updated_at: string;
      }>,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to load projects.",
    };
  }
}