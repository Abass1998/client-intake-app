"use client";

import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import type { AutoSaveStatus } from "@/lib/hooks/use-auto-save";

interface AutoSaveIndicatorProps {
  status: AutoSaveStatus;
}

export function AutoSaveIndicator({ status }: AutoSaveIndicatorProps) {
  return (
    <div className="fixed right-4 top-4 z-50 flex items-center gap-2 rounded-full border border-border bg-card/90 px-3 py-1.5 text-xs font-medium shadow-lg backdrop-blur">
      {status === "saving" && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-sky-400" />
          <span className="text-foreground">Syncing changes...</span>
        </>
      )}

      {(status === "saved" || status === "idle") && (
        <>
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
          <span className="text-foreground">Saved</span>
        </>
      )}

      {status === "dirty" && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500 dark:text-amber-400" />
          <span className="text-amber-600 dark:text-amber-300">Unsaved changes...</span>
        </>
      )}

      {status === "error" && (
        <>
          <AlertCircle className="h-3.5 w-3.5 text-red-500 dark:text-red-400" />
          <span className="text-red-600 dark:text-red-400">Save failed</span>
        </>
      )}
    </div>
  );
}