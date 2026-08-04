import Link from "next/link";
import { Pencil, Eye, Calendar } from "lucide-react";
import { cn } from "@/lib/utils/utils";

type ProjectStatus = "draft" | "in_progress" | "completed";

const statusStyles: Record<ProjectStatus, string> = {
  draft: "bg-muted text-muted-foreground border border-border",
  in_progress: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  completed: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
};

const statusLabels: Record<ProjectStatus, string> = {
  draft: "Draft",
  in_progress: "In Progress",
  completed: "Completed",
};

const typeLabels: Record<string, string> = {
  web_design: "Web Design",
  branding: "Branding",
  software_dev: "Software Development",
};

export interface BriefCardProps {
  id: string;
  clientName: string;
  company?: string | null;
  projectType: string;
  status: string;
  createdAt: string;
  hasBrief: boolean;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function BriefCard({
  id,
  clientName,
  company,
  projectType,
  status,
  createdAt,
  hasBrief,
}: BriefCardProps) {
  const statusKey = status as ProjectStatus;

  return (
    <div className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-muted-foreground/40 hover:bg-card">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-card-foreground">
            {clientName}
          </h3>
          <p className="mt-0.5 truncate text-sm text-muted-foreground">
            {company || typeLabels[projectType] || projectType}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
            statusStyles[statusKey]
          )}
        >
          {statusLabels[statusKey]}
        </span>
      </div>

      <div className="mb-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Calendar className="h-3.5 w-3.5" />
        {formatDate(createdAt)}
      </div>

      <div className="flex gap-2">
        <Link
          href={`/intake/${id}/edit`}
          prefetch={true}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-muted px-3 py-2 text-xs font-semibold text-card-foreground transition hover:bg-muted"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit Draft
        </Link>
        <Link
          href={`/intake/${id}`}
          prefetch={true}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          <Eye className="h-3.5 w-3.5" />
          {hasBrief ? "View Brief" : "View Draft"}
        </Link>
      </div>
    </div>
  );
}