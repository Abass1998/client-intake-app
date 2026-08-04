"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { QuestionnaireData } from "@/types/intake";

interface StepDeliverablesProps {
  register: UseFormRegister<QuestionnaireData>;
  errors: FieldErrors<QuestionnaireData>;
}

export function StepDeliverables({ register, errors }: StepDeliverablesProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="keyFeatures">Key Features</Label>
        <Textarea
          id="keyFeatures"
          rows={4}
          placeholder="One feature per line, e.g.
- User authentication
- Payment processing"
          error={Boolean(errors.scope_deliverables?.keyFeatures)}
          {...register("scope_deliverables.keyFeatures")}
        />
        <p className="mt-1 text-xs text-muted-foreground">
          List each feature on its own line.
        </p>
        {errors.scope_deliverables?.keyFeatures && (
          <p className="mt-1 text-xs text-red-400">
            {errors.scope_deliverables.keyFeatures.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="requiredPages">Required Pages / Screens</Label>
        <Textarea
          id="requiredPages"
          rows={4}
          placeholder="List each page on its own line"
          error={Boolean(errors.scope_deliverables?.requiredPages)}
          {...register("scope_deliverables.requiredPages")}
        />
        {errors.scope_deliverables?.requiredPages && (
          <p className="mt-1 text-xs text-red-400">
            {errors.scope_deliverables.requiredPages.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="contentReadiness">Content Readiness</Label>
        <Textarea
          id="contentReadiness"
          rows={3}
          placeholder="What copy, assets, images, or media are already available?"
          {...register("scope_deliverables.contentReadiness")}
        />
      </div>

      <div>
        <Label htmlFor="brandingStatus">Branding Status</Label>
        <Textarea
          id="brandingStatus"
          rows={2}
          placeholder="Do you have an existing brand / logo / style guide?"
          error={Boolean(errors.scope_deliverables?.brandingStatus)}
          {...register("scope_deliverables.brandingStatus")}
        />
        {errors.scope_deliverables?.brandingStatus && (
          <p className="mt-1 text-xs text-red-400">
            {errors.scope_deliverables.brandingStatus.message}
          </p>
        )}
      </div>
    </div>
  );
}