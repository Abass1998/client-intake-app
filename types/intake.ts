import { z } from "zod";

export const PROJECT_TYPES = ["web_design", "branding", "software_dev"] as const;
export const PROJECT_STATUSES = ["draft", "in_progress", "completed"] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

// ----------------------------- Step 1: Client Info -----------------------------
export const Step1ClientInfoSchema = z.object({
  projectName: z.string().min(1, "Required"),
  clientName: z.string().min(1, "Required"),
  clientEmail: z.string().email("Please enter a valid email address."),
  clientCompany: z.string().optional().default(""),
  projectType: z.enum(PROJECT_TYPES, {
    message: "Please select a project type.",
  }),
});

export type Step1ClientInfo = z.infer<typeof Step1ClientInfoSchema>;

// --------------------------- Step 2: Goals & Target ----------------------------
export const Step2GoalsSchema = z.object({
  primaryBusinessGoal: z.string().min(1, "Required"),
  targetAudience: z.string().min(1, "Required"),
  problemStatement: z.string().min(1, "Required"),
  competitorLinks: z.string().optional().default(""),
});

export type Step2Goals = z.infer<typeof Step2GoalsSchema>;

// ----------------------------- Step 3: Deliverables ----------------------------
export const Step3DeliverablesSchema = z.object({
  keyFeatures: z.string().min(1, "Required"),
  requiredPages: z.string().min(1, "Required"),
  contentReadiness: z.string().optional().default(""),
  brandingStatus: z.string().min(1, "Required"),
});

export type Step3Deliverables = z.infer<typeof Step3DeliverablesSchema>;

// ------------------------------- Step 4: Tech & Budget ---------------------------
export const Step4TechBudgetSchema = z.object({
  preferredTechStack: z.string().optional().default(""),
  budgetRange: z.string().optional().default(""),
  hardDeadline: z.string().optional().default(""),
  additionalNotes: z.string().optional().default(""),
});

export type Step4TechBudget = z.infer<typeof Step4TechBudgetSchema>;

// ------------------------------ Combined Questionnaire ---------------------------
export const QuestionnaireDataSchema = z.object({
  client_info: Step1ClientInfoSchema,
  goals_and_target: Step2GoalsSchema,
  scope_deliverables: Step3DeliverablesSchema,
  tech_budget_timeline: Step4TechBudgetSchema,
});

export type QuestionnaireData = z.infer<typeof QuestionnaireDataSchema>;

export const INTAKE_STEPS = [
  { key: "client_info", label: "Overview", schema: Step1ClientInfoSchema },
  { key: "goals_and_target", label: "Goals & Target", schema: Step2GoalsSchema },
  { key: "scope_deliverables", label: "Deliverables", schema: Step3DeliverablesSchema },
  { key: "tech_budget_timeline", label: "Tech & Budget", schema: Step4TechBudgetSchema },
] as const;

export type IntakeStepKey = (typeof INTAKE_STEPS)[number]["key"];