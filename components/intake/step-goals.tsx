"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import type { QuestionnaireData } from "@/types/intake";

interface StepGoalsProps {
  register: UseFormRegister<QuestionnaireData>;
  errors: FieldErrors<QuestionnaireData>;
}

export function StepGoals({ register, errors }: StepGoalsProps) {
  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="primaryBusinessGoal">Primary Business Goal</Label>
        <Textarea
          id="primaryBusinessGoal"
          rows={3}
          placeholder="What is the main business outcome you want to achieve?"
          error={Boolean(errors.goals_and_target?.primaryBusinessGoal)}
          {...register("goals_and_target.primaryBusinessGoal")}
        />
        {errors.goals_and_target?.primaryBusinessGoal && (
          <p className="mt-1 text-xs text-red-400">
            {errors.goals_and_target.primaryBusinessGoal.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="targetAudience">Target Audience</Label>
        <Textarea
          id="targetAudience"
          rows={3}
          placeholder="Who are you trying to reach?"
          error={Boolean(errors.goals_and_target?.targetAudience)}
          {...register("goals_and_target.targetAudience")}
        />
        {errors.goals_and_target?.targetAudience && (
          <p className="mt-1 text-xs text-red-400">
            {errors.goals_and_target.targetAudience.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="problemStatement">Problem Statement</Label>
        <Textarea
          id="problemStatement"
          rows={3}
          placeholder="What problem is the product or website solving?"
          error={Boolean(errors.goals_and_target?.problemStatement)}
          {...register("goals_and_target.problemStatement")}
        />
        {errors.goals_and_target?.problemStatement && (
          <p className="mt-1 text-xs text-red-400">
            {errors.goals_and_target.problemStatement.message}
          </p>
        )}
      </div>

      <div>
        <Label htmlFor="competitorLinks">Competitor Links</Label>
        <Input
          id="competitorLinks"
          placeholder="One URL per line (optional)"
          {...register("goals_and_target.competitorLinks")}
        />
      </div>
    </div>
  );
}