"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { generateMarkdown } from "@/lib/utils/generate-markdown";
import {
  Step1ClientInfoSchema,
  Step2GoalsSchema,
  Step3DeliverablesSchema,
  Step4TechBudgetSchema,
  type QuestionnaireData,
  type IntakeStepKey,
  type Step1ClientInfo,
  type Step2Goals,
  type Step3Deliverables,
  type Step4TechBudget,
} from "@/types/intake";

export type ActionResult<T = undefined> = {
  success: boolean;
  data?: T;
  error?: string;
};

const stepSchemaMap: Record<
  IntakeStepKey,
  | typeof Step1ClientInfoSchema
  | typeof Step2GoalsSchema
  | typeof Step3DeliverablesSchema
  | typeof Step4TechBudgetSchema
> = {
  client_info: Step1ClientInfoSchema,
  goals_and_target: Step2GoalsSchema,
  scope_deliverables: Step3DeliverablesSchema,
  tech_budget_timeline: Step4TechBudgetSchema,
};

const CreateProjectSchema = z.object({
  clientName: z.string().min(1, "Client name is required."),
  clientEmail: z.string().email("Please enter a valid email address."),
  clientCompany: z.string().optional().default(""),
  projectName: z.string().min(1, "Project name is required."),
  projectType: z.enum(["web_design", "branding", "software_dev"]),
});

export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;

/**
 * Initializes a record in `projects` and an empty row in
 * `questionnaire_responses` for the authenticated user.
 */
export async function createProject(
  input: CreateProjectInput
): Promise<ActionResult<{ projectId: string }>> {
  const parsed = CreateProjectSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid project data.",
    };
  }

  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, error: "You must be signed in to create a project." };
  }

  try {
    const { data: project, error: projectError } = await supabase
      .from("projects")
      .insert({
        user_id: user.id,
        client_name: parsed.data.clientName,
        client_company: parsed.data.clientCompany || null,
        client_email: parsed.data.clientEmail,
        project_type: parsed.data.projectType,
        status: "in_progress",
      })
      .select("id")
      .single();

    if (projectError) {
      return { success: false, error: projectError.message };
    }

    const { error: responseError } = await supabase
      .from("questionnaire_responses")
      .insert({
        project_id: project.id,
        current_step: 1,
        client_info: {
          projectName: parsed.data.projectName,
          clientName: parsed.data.clientName,
          clientEmail: parsed.data.clientEmail,
          clientCompany: parsed.data.clientCompany,
          projectType: parsed.data.projectType,
        },
        is_completed: false,
      });

    if (responseError) {
      return { success: false, error: responseError.message };
    }

    return { success: true, data: { projectId: project.id } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to create project.",
    };
  }
}

type StepPayload =
  | { client_info: Step1ClientInfo }
  | { goals_and_target: Step2Goals }
  | { scope_deliverables: Step3Deliverables }
  | { tech_budget_timeline: Step4TechBudget };

function buildStep(
  stepKey: IntakeStepKey,
  parsedData: Step1ClientInfo | Step2Goals | Step3Deliverables | Step4TechBudget
): StepPayload {
  switch (stepKey) {
    case "client_info":
      return { client_info: parsedData as Step1ClientInfo };
    case "goals_and_target":
      return { goals_and_target: parsedData as Step2Goals };
    case "scope_deliverables":
      return { scope_deliverables: parsedData as Step3Deliverables };
    case "tech_budget_timeline":
      return { tech_budget_timeline: parsedData as Step4TechBudget };
  }
}

/**
 * Persists a single intake step's data into the matching JSONB column.
 */
export async function autoSaveProgress(
  projectId: string,
  stepKey: IntakeStepKey,
  stepData: Record<string, unknown>,
  currentStep: number
): Promise<ActionResult> {
  const schema = stepSchemaMap[stepKey];
  const parsed = schema.safeParse(stepData);

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid step data.",
    };
  }

  const stepPayload = buildStep(stepKey, parsed.data);

  const supabase = createClient();

  try {
    const { error } = await supabase
      .from("questionnaire_responses")
      .update({
        ...stepPayload,
        current_step: currentStep,
      })
      .eq("project_id", projectId);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save progress.",
    };
  }
}

/**
 * Fetches the full questionnaire, compiles the markdown brief, stores it in
 * `briefs` and marks the project as completed.
 */
export async function completeBrief(
  projectId: string
): Promise<ActionResult<{ briefId: string }>> {
  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from("questionnaire_responses")
      .select("*")
      .eq("project_id", projectId)
      .single();

    if (error || !data) {
      return {
        success: false,
        error: error?.message ?? "No questionnaire responses found.",
      };
    }

    const questionnaire: QuestionnaireData = {
      client_info: data.client_info as QuestionnaireData["client_info"],
      goals_and_target: data.goals_and_target as QuestionnaireData["goals_and_target"],
      scope_deliverables: data.scope_deliverables as QuestionnaireData["scope_deliverables"],
      tech_budget_timeline: data.tech_budget_timeline as QuestionnaireData["tech_budget_timeline"],
    };

    const markdown = generateMarkdown(questionnaire);

    const { data: project } = await supabase
      .from("projects")
      .select("client_name")
      .eq("id", projectId)
      .single();

    const title = `Client Brief — ${project?.client_name ?? "Untitled"}`;

    const { data: brief, error: briefError } = await supabase
      .from("briefs")
      .upsert(
        {
          project_id: projectId,
          title,
          markdown_content: markdown,
        },
        { onConflict: "project_id" }
      )
      .select("id")
      .single();

    if (briefError) {
      return { success: false, error: briefError.message };
    }

    const { error: updateError } = await supabase
      .from("questionnaire_responses")
      .update({ is_completed: true })
      .eq("project_id", projectId);

    const { error: projectError } = await supabase
      .from("projects")
      .update({ status: "completed" })
      .eq("id", projectId);

    if (updateError || projectError) {
      return {
        success: false,
        error: updateError?.message ?? projectError?.message,
      };
    }

    revalidatePath("/dashboard");
    revalidatePath(`/intake/${projectId}`);

    return { success: true, data: { briefId: brief.id } };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to generate brief.",
    };
  }
}