"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { autoSaveProgress } from "@/lib/actions/intake-actions";
import type { IntakeStepKey } from "@/types/intake";

export type AutoSaveState = "idle" | "saving" | "error";
export type AutoSaveStatus = "idle" | "dirty" | "saving" | "saved" | "error";

interface UseAutoSaveOptions {
  projectId: string | null;
  stepKey: IntakeStepKey;
  currentStep: number;
  watchValues: unknown;
  debounceMs?: number;
  enabled?: boolean;
}

/**
 * Debounces field changes and persists the active step's data. Flips the
 * auto-save indicator through idle -> saving -> saved, surfacing failures
 * as Sonner error toasts.
 */
export function useAutoSave({
  projectId,
  stepKey,
  currentStep,
  watchValues,
  debounceMs = 1500,
  enabled = true,
}: UseAutoSaveOptions) {
  const [status, setStatus] = useState<AutoSaveStatus>("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedRef = useRef(false);

  useEffect(() => {
    if (!enabled || !projectId) return;
    if (!savedRef.current) {
      setStatus("dirty");
    }
    savedRef.current = false;

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      setStatus("saving");
      autoSaveProgress(
        projectId,
        stepKey,
        (watchValues ?? {}) as Record<string, unknown>,
        currentStep
      )
        .then((result) => {
          if (result.success) {
            savedRef.current = true;
            setStatus("saved");
          } else {
            setStatus("error");
            toast.error(result.error ?? "Failed to save progress. Retrying...");
          }
        })
        .catch(() => {
          setStatus("error");
          toast.error("Failed to save progress. Retrying...");
        });
    }, debounceMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [watchValues, projectId, stepKey, currentStep, debounceMs, enabled]);

  return status;
}