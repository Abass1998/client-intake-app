import Link from "next/link";
import { Plus, FileText } from "lucide-react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardProjects } from "@/components/dashboard/dashboard-projects";
import type { BriefCardProps } from "@/components/dashboard/brief-card";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, company_name")
    .eq("id", user.id)
    .single();

  const { data: projects } = await supabase
    .from("projects")
    .select("id, client_name, client_company, project_type, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const projectIds = (projects ?? []).map((p) => p.id);
  const { data: briefs } =
    projectIds.length > 0
      ? await supabase
          .from("briefs")
          .select("project_id")
          .in("project_id", projectIds)
      : { data: [] as Array<{ project_id: string }> };

  const briefProjectIds = new Set((briefs ?? []).map((b) => b.project_id));

  const cards: BriefCardProps[] = (projects ?? []).map((project) => ({
    id: project.id,
    clientName: project.client_name,
    company: project.client_company,
    projectType: project.project_type,
    status: project.status,
    createdAt: project.created_at,
    hasBrief: briefProjectIds.has(project.id),
  }));

  const completedCount = cards.filter((c) => c.status === "completed").length;
  const inProgressCount = cards.filter((c) => c.status === "in_progress").length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {profile?.full_name
              ? `Welcome back, ${profile.full_name}.`
              : "Welcome back."}{" "}
            {cards.length === 0
              ? "Create your first client brief to get started."
              : `You have ${cards.length} project${cards.length === 1 ? "" : "s"}.`}
          </p>
        </div>

        <Link
          href="/intake/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" />
          New Brief
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Total Projects</p>
          <p className="mt-1 text-2xl font-bold text-card-foreground">
            {cards.length}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">In Progress</p>
          <p className="mt-1 text-2xl font-bold text-amber-500">
            {inProgressCount}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <p className="text-xs font-medium text-muted-foreground">Completed</p>
          <p className="mt-1 text-2xl font-bold text-emerald-500">
            {completedCount}
          </p>
        </div>
      </div>

      <div>
        <div className="mb-4 flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-lg font-semibold text-foreground">
            Your Client Briefs
          </h2>
        </div>

        <DashboardProjects projects={cards} />
      </div>
    </div>
  );
}