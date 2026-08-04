"use client";

import type { UseFormRegister } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { QuestionnaireData } from "@/types/intake";

interface StepTechSpecsProps {
  register: UseFormRegister<QuestionnaireData>;
}

export function StepTechSpecs({ register }: StepTechSpecsProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="preferredTechStack">Preferred Tech Stack</Label>
        <Input
          id="preferredTechStack"
          placeholder="e.g. Next.js, Tailwind CSS, Supabase"
          {...register("tech_budget_timeline.preferredTechStack")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="budgetRange">Estimated Budget Range</Label>
          <Input
            id="budgetRange"
            placeholder="e.g. $5,000 - $10,000"
            {...register("tech_budget_timeline.budgetRange")}
          />
        </div>

        <div>
          <Label htmlFor="hardDeadline">Hard Deadline</Label>
          <Input
            id="hardDeadline"
            placeholder="e.g. March 15, 2026"
            {...register("tech_budget_timeline.hardDeadline")}
          />
        </div>
      </div>

      <div>
        <Label htmlFor="additionalNotes">Additional Notes</Label>
        <Textarea
          id="additionalNotes"
          rows={4}
          placeholder="Anything else the team should know?"
          {...register("tech_budget_timeline.additionalNotes")}
        />
      </div>
    </div>
  );
}