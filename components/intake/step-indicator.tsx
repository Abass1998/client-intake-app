"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils/utils";
import { INTAKE_STEPS } from "@/types/intake";

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const percent = Math.round(
    ((currentStep + 1) / INTAKE_STEPS.length) * 100
  );

  return (
    <div className="mb-6">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
          className="mb-6 space-y-1"
        >
          <p className="text-sm font-semibold text-foreground">
            {INTAKE_STEPS[currentStep].label}
          </p>
          <p className="text-xs text-muted-foreground">
            Step {currentStep + 1} of {INTAKE_STEPS.length}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="grid grid-cols-4 gap-2">
        {INTAKE_STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep;

          return (
            <div key={step.key} className="space-y-2">
              <div
                className={cn(
                  "flex h-1.5 w-full rounded-full transition-colors",
                  isCompleted
                    ? "bg-emerald-500"
                    : isActive
                      ? "bg-emerald-500/60"
                      : "bg-muted"
                )}
              />
              <span
                className={cn(
                  "flex items-center gap-1.5 text-xs",
                  isActive
                    ? "font-medium text-foreground"
                    : isCompleted
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-muted-foreground"
                )}
              >
                {isCompleted && <Check className="h-3 w-3" />}
                {step.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>{percent}%</span>
          <span>Complete</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}