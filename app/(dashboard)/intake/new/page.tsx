import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { IntakeForm } from "@/components/intake/intake-form";
import { getQuestionnaireByProject } from "@/lib/queries/intake";

export default async function NewIntakePage({
  searchParams,
}: {
  searchParams: { project?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const existingProjectId = searchParams.project;
  let initialData = null;
  let projectId: string | undefined;

  if (existingProjectId) {
    projectId = existingProjectId;
    const { data } = await getQuestionnaireByProject(existingProjectId);
    if (data) {
      initialData = data;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          {projectId ? "Continue Client Brief" : "New Client Brief"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Answer each section — your progress is saved automatically.
        </p>
      </div>

      <IntakeForm projectId={projectId} initialData={initialData} />
    </div>
  );
}