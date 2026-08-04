"use client";

import { useEffect } from "react";
import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { QuestionnaireData } from "@/types/intake";

interface StepClientInfoProps {
  register: UseFormRegister<QuestionnaireData>;
  errors: FieldErrors<QuestionnaireData>;
}

export function StepClientInfo({ register, errors }: StepClientInfoProps) {
  // TEMP validation log for debugging: log error paths when step validation fails
  useEffect(() => {
    if (
      errors.client_info &&
      Object.keys(errors.client_info).length > 0
    ) {
      console.log("[step-client-info] validation errors:", errors.client_info);
    }
  }, [errors.client_info]);

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="projectName">Project Name</Label>
        <Input
          id="projectName"
          placeholder="e.g. Acme Website Redesign"
          error={!!errors.client_info?.projectName}
          {...register("client_info.projectName")}
        />
        {errors.client_info?.projectName && (
          <p className="mt-1 text-xs text-red-400">
            {errors.client_info.projectName.message}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="clientName">Client Name</Label>
          <Input
            id="clientName"
            placeholder="Jane Doe"
            error={Boolean(errors.client_info?.clientName)}
            {...register("client_info.clientName")}
          />
          {errors.client_info?.clientName && (
            <p className="mt-1 text-xs text-red-400">
              {errors.client_info.clientName.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="clientEmail">Client Email</Label>
          <Input
            id="clientEmail"
            type="email"
            placeholder="jane@company.com"
            error={Boolean(errors.client_info?.clientEmail)}
            {...register("client_info.clientEmail")}
          />
          {errors.client_info?.clientEmail && (
            <p className="mt-1 text-xs text-red-400">
              {errors.client_info.clientEmail.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="clientCompany">Company</Label>
          <Input
            id="clientCompany"
            placeholder="Acme Inc."
            {...register("client_info.clientCompany")}
          />
        </div>

        <div>
          <Label htmlFor="projectType">Project Type</Label>
          <Select
            id="projectType"
            defaultValue=""
            error={Boolean(errors.client_info?.projectType)}
            {...register("client_info.projectType")}
          >
            <option value="" disabled>
              Select project type
            </option>
            <option value="web_design">Web Design</option>
            <option value="branding">Branding</option>
            <option value="software_dev">Software Development</option>
          </Select>
          {errors.client_info?.projectType && (
            <p className="mt-1 text-xs text-red-400">
              {errors.client_info.projectType.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}