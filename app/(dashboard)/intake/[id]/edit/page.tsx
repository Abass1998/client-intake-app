import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { IntakeForm } from "@/components/intake/intake-form";
import { getQuestionnaireByProject } from "@/lib/queries/intake";

export default async function IntakeEditPage({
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

  const { data, error } = await getQuestionnaireByProject(params.id);

  if (error && !data) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Brief not found
        </h1>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">
          Edit Client Brief
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Your changes are saved automatically.
        </p>
      </div>

      <IntakeForm projectId={params.id} initialData={data} />
    </div>
  );
}