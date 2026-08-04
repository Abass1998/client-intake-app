"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { StepIndicator } from "@/components/intake/step-indicator";
import { AutoSaveIndicator } from "@/components/intake/auto-save-indicator";
import { StepClientInfo } from "@/components/intake/step-client-info";
import { StepGoals } from "@/components/intake/step-goals";
import { StepDeliverables } from "@/components/intake/step-deliverables";
import { StepTechSpecs } from "@/components/intake/step-tech-specs";
import { useAutoSave } from "@/lib/hooks/use-auto-save";
import {
  createProject,
  completeBrief,
  autoSaveProgress,
} from "@/lib/actions/intake-actions";
import {
  INTAKE_STEPS,
  type QuestionnaireData,
  type IntakeStepKey,
} from "@/types/intake";

const emptyData: QuestionnaireData = {
  client_info: {
    projectName: "",
    clientName: "",
    clientEmail: "",
    clientCompany: "",
    projectType: "" as QuestionnaireData["client_info"]["projectType"],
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

interface IntakeFormProps {
  projectId?: string;
  initialData?: QuestionnaireData | null;
}

export function IntakeForm({ projectId, initialData }: IntakeFormProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [localProjectId, setLocalProjectId] = useState<string | undefined>(
    projectId
  );
  const [busy, setBusy] = useState(false);

  const stepKey = INTAKE_STEPS[currentStep].key as IntakeStepKey;
  const isLastStep = currentStep === INTAKE_STEPS.length - 1;

  const {
    register,
    watch,
    setError,
    clearErrors,
    getValues,
    formState: { errors },
  } = useForm<QuestionnaireData>({
    defaultValues: { ...emptyData, ...(initialData ?? {}) },
    mode: "onChange",
  });

  const stepValues = watch(stepKey) as Record<string, unknown>;
  const saveStatus = useAutoSave({
    projectId: localProjectId ?? null,
    stepKey,
    currentStep: currentStep + 1,
    watchValues: stepValues,
    enabled: currentStep > 0 || !!localProjectId,
  });

  useEffect(() => {
    clearErrors(stepKey);
  }, [currentStep, stepKey, clearErrors]);

  function validateStep(): boolean {
    const schema = INTAKE_STEPS[currentStep].schema;
    const values = getValues(stepKey) as Record<string, unknown>;
    const result = schema.safeParse(values);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const fieldPath = `${stepKey}.${issue.path.join(".")}`;
        setError(fieldPath as never, {
          type: "manual",
          message: issue.message,
        });
      });
      toast.error("Please complete the required fields for this step.");
      return false;
    }
    clearErrors(stepKey);
    return true;
  }

  async function persistCurrentStep(): Promise<void> {
    if (!localProjectId) return;
    await autoSaveProgress(
      localProjectId,
      stepKey,
      (getValues(stepKey) ?? {}) as Record<string, unknown>,
      currentStep + 1
    );
  }

  async function handleNext(): Promise<void> {
    if (!validateStep()) return;

    if (currentStep === 0 && !localProjectId) {
      setBusy(true);
      try {
        const ci = getValues("client_info");
        const res = await createProject({
          clientName: ci.clientName,
          clientEmail: ci.clientEmail,
          clientCompany: ci.clientCompany,
          projectName: ci.projectName,
          projectType: ci.projectType,
        });
        if (!res.success || !res.data) {
          toast.error(res.error ?? "Failed to create project.");
          return;
        }
        setLocalProjectId(res.data.projectId);
        router.replace(`/intake/new?project=${res.data.projectId}`);
      } finally {
        setBusy(false);
      }
    } else if (localProjectId) {
      await persistCurrentStep();
    }

    setCurrentStep((s) => s + 1);
  }

  function handleBack(): void {
    if (currentStep === 0) return;
    setCurrentStep((s) => s - 1);
  }

  async function handleGenerate(): Promise<void> {
    if (!validateStep()) return;
    if (!localProjectId) {
      toast.error("Please complete all steps before generating.");
      return;
    }

    setBusy(true);
    try {
      // Flush the current step to the DB before compiling so the brief always
      // reflects the latest values (autosave alone is debounced by 1500ms).
      await persistCurrentStep();

      const res = await completeBrief(localProjectId);
      if (!res.success) {
        toast.error(res.error ?? "Failed to generate brief.");
        return;
      }
      toast.success("Brief generated successfully!");
      router.push(`/intake/${localProjectId}`);
    } finally {
      setBusy(false);
    }
  }

  function renderStep() {
    switch (currentStep) {
      case 0:
        return <StepClientInfo register={register} errors={errors} />;
      case 1:
        return <StepGoals register={register} errors={errors} />;
      case 2:
        return <StepDeliverables register={register} errors={errors} />;
      default:
        return <StepTechSpecs register={register} />;
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <AutoSaveIndicator status={saveStatus} />
      <StepIndicator currentStep={currentStep} />

      <Card>
        <CardContent className="p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.2 }}
            >
              {renderStep()}
            </motion.div>
          </AnimatePresence>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center justify-between">
        {currentStep === 0 ? (
          <Link
            href="/dashboard"
            prefetch={true}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-muted px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Dashboard
          </Link>
        ) : (
          <Button
            type="button"
            variant="secondary"
            onClick={handleBack}
            disabled={busy}
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </Button>
        )}

        {isLastStep ? (
          <Button
            type="button"
            onClick={() => void handleGenerate()}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            {busy ? "Generating..." : "Generate Brief"}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => void handleNext()}
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ArrowRight className="h-4 w-4" />
            )}
            {busy ? "Creating..." : "Next"}
          </Button>
        )}
      </div>
    </div>
  );
}