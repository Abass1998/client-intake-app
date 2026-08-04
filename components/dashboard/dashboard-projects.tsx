"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { BriefCard, type BriefCardProps } from "@/components/dashboard/brief-card";
import { cn } from "@/lib/utils/utils";

type FilterKey = "all" | "draft" | "in_progress" | "completed";

const filters: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All" },
  { key: "draft", label: "Draft" },
  { key: "in_progress", label: "In Progress" },
  { key: "completed", label: "Completed" },
];

interface DashboardProjectsProps {
  projects: BriefCardProps[];
}

export function DashboardProjects({ projects }: DashboardProjectsProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterKey>("all");

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const matchesStatus =
        filter === "all" || project.status === filter;

      const matchesQuery =
        query.trim() === "" ||
        project.clientName.toLowerCase().includes(query.trim().toLowerCase()) ||
        (project.company ?? "").toLowerCase().includes(query.trim().toLowerCase());

      return matchesStatus && matchesQuery;
    });
  }, [projects, query, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-border bg-card py-2.5 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                filter === f.key
                  ? "bg-emerald-600 text-white"
                  : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <BriefCard key={project.id} {...project} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-12 text-center shadow-sm">
          <p className="text-sm text-muted-foreground">
            {projects.length === 0
              ? "No client briefs yet. Create your first one to get started."
              : "No projects match your search or filters."}
          </p>
        </div>
      )}
    </div>
  );
}