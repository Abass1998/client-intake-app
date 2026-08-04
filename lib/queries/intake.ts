import { createClient } from "@/lib/supabase/server";
import type { QuestionnaireData } from "@/types/intake";

export async function getQuestionnaireByProject(
  projectId: string
): Promise<{ data: QuestionnaireData | null; error?: string }> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("questionnaire_responses")
      .select("*")
      .eq("project_id", projectId)
      .single();

    if (error || !data) {
      return {
        data: null,
        error: error?.message ?? "No questionnaire found for this project.",
      };
    }

    return {
      data: {
        client_info: data.client_info as QuestionnaireData["client_info"],
        goals_and_target: data.goals_and_target as QuestionnaireData["goals_and_target"],
        scope_deliverables: data.scope_deliverables as QuestionnaireData["scope_deliverables"],
        tech_budget_timeline: data.tech_budget_timeline as QuestionnaireData["tech_budget_timeline"],
      },
    };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : "Failed to load questionnaire.",
    };
  }
}