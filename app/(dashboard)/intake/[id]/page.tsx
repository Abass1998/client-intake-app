import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getQuestionnaireByProject } from "@/lib/queries/intake";
import { generateMarkdown } from "@/lib/utils/generate-markdown";
import { BriefViewer } from "@/components/intake/brief-viewer";
import type { QuestionnaireData } from "@/types/intake";

export default async function IntakeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: project } = await supabase
    .from("projects")
    .select("client_name, project_type, status, client_company, client_email")
    .eq("id", params.id)
    .single();

  if (!project) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Brief not found
        </h1>
        <p className="text-sm text-muted-foreground">
          This project does not exist or you don&apos;t have access to it.
        </p>
      </div>
    );
  }

  const { data: brief } = await supabase
    .from("briefs")
    .select("markdown_content")
    .eq("project_id", params.id)
    .single();

  const { data: questionnaire } = await getQuestionnaireByProject(params.id);

  const markdown =
    brief?.markdown_content ??
    (questionnaire
      ? generateMarkdown(questionnaire)
      : "# Client Brief\n\n_No data captured yet._");

  const fallbackData: QuestionnaireData = {
    client_info: {
      projectName: project.client_name,
      clientName: project.client_name,
      clientEmail: project.client_email,
      clientCompany: project.client_company ?? "",
      projectType: project.project_type,
    },
    goals_and_target: {
      primaryBusinessGoal: "",
      targetAudience: "",
      problemStatement: "",
      competitorLinks: "",
    },
    scope_deliverables: {
      keyFeatures: "",
      requiredPages: "",
      contentReadiness: "",
      brandingStatus: "",
    },
    tech_budget_timeline: {
      preferredTechStack: "",
      budgetRange: "",
      hardDeadline: "",
      additionalNotes: "",
    },
  };

  return (
    <BriefViewer
      projectId={params.id}
      markdown={markdown}
      data={questionnaire ?? fallbackData}
      status={project.status}
      projectTitle={project.client_name}
    />
  );
}