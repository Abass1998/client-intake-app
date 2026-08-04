# AGENTS.md System Prompt & Product Requirements Document (PRD)

**Project Name:** Client Intake & Brief Generator  
**Target Execution Environment:** OpenCode AI Agent / Cursor / Next.js 14+ App Router  
**Repository Architecture:** Full-Stack Next.js (App Router, TypeScript, Supabase, Tailwind CSS)

---

## 1. SYSTEM ROLE & ARCHITECTURE RULES

You are acting as an elite Senior Full-Stack Software Architect and Lead UI/UX Engineer. Your sole mission is to execute the implementation of the **Client Intake & Brief Generator** according to this strict specification.

### Non-Negotiable Coding Rules:
1. **Strict TypeScript & Zero `any`:**
   * TypeScript must run in `strict: true` mode.
   * Every Supabase entity, server action, API payload, and form state must be explicitly typed using interfaces/types in `@/types`.
2. **Server vs. Client Component Separation:**
   * Default to React Server Components (RSC) for data fetching, page shells, and layout wrappers.
   * Reserve `'use client'` strictly for interactive leaves (forms, step indicators, client-side preview renders, stateful UI actions).
   * Do NOT fetch Supabase data on the client if it can be fetched on the server and passed as props.
3. **Robust Error & Async Handling:**
   * Wrap every server action and Supabase client query in `try/catch` blocks.
   * Return typed objects from server actions: `{ success: boolean; data?: T; error?: string }`.
   * Implement user-facing feedback (via Sonner/Toast notifications) for every failed network/database operation.
4. **Clean Code Structure:**
   * Avoid monolith files. Modules must be split logically into single-responsibility components under `150-200 lines`.
   * Separate UI components (`/components/ui`), feature-specific logic (`/components/intake`), data actions (`/lib/actions`), and helper utilities (`/lib/utils`).
5. **Database Interaction Standards:**
   * Never instantiate Supabase clients inside component render loops.
   * Use SSR-safe Supabase helpers (`@supabase/ssr`) for Server Components, Server Actions, and Route Handlers.
   * Respect Row Level Security (RLS) on all database tables.

---

## 2. DIRECTORY STRUCTURE

client-intake-generator/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── signup/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── intake/
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   └── [id]/
│   │   │       ├── edit/
│   │   │       │   └── page.tsx
│   │   │       └── page.tsx
│   │   └── layout.tsx
│   ├── api/
│   │   └── auth/
│   │       └── callback/
│   │           └── route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── dashboard/
│   │   ├── brief-card.tsx
│   │   ├── brief-list-skeleton.tsx
│   │   └── dashboard-nav.tsx
│   ├── intake/
│   │   ├── auto-save-indicator.tsx
│   │   ├── brief-preview-drawer.tsx
│   │   ├── markdown-preview.tsx
│   │   ├── pdf-download-button.tsx
│   │   ├── step-client-info.tsx
│   │   ├── step-deliverables.tsx
│   │   ├── step-goals.tsx
│   │   ├── step-indicator.tsx
│   │   └── step-tech-specs.tsx
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── progress.tsx
│   │   ├── select.tsx
│   │   ├── textarea.tsx
│   │   └── toast.tsx
│   └── providers/
│       └── toast-provider.tsx
├── lib/
│   ├── actions/
│   │   ├── auth-actions.ts
│   │   ├── brief-actions.ts
│   │   └── intake-actions.ts
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── middleware.ts
│   │   └── server.ts
│   └── utils/
│       ├── generate-markdown.ts
│       └── utils.ts
├── supabase/
│   └── migrations/
│       └── 20260803000000_initial_schema.sql
├── types/
│   ├── database.types.ts
│   ├── intake.ts
│   └── index.ts
├── middleware.ts
├── next.config.mjs
├── package.json
├── tailwind.config.ts
└── tsconfig.json


---

## 3. COMPLETE DATABASE SCHEMA (SQL)

Save the following SQL block in `supabase/migrations/20260803000000_initial_schema.sql`:

```sql
-- Enable Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES TABLE
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    company_name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 2. PROJECTS TABLE
CREATE TABLE public.projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    client_name TEXT NOT NULL,
    client_company TEXT,
    client_email TEXT NOT NULL,
    project_type TEXT NOT NULL CHECK (project_type IN ('web_design', 'branding', 'software_dev')),
    status TEXT DEFAULT 'in_progress' CHECK (status IN ('draft', 'in_progress', 'completed')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL
);

-- 3. QUESTIONNAIRE RESPONSES TABLE
CREATE TABLE public.questionnaire_responses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    current_step INT DEFAULT 1 NOT NULL,
    client_info JSONB DEFAULT '{}'::jsonb NOT NULL,
    goals_and_target JSONB DEFAULT '{}'::jsonb NOT NULL,
    scope_deliverables JSONB DEFAULT '{}'::jsonb NOT NULL,
    tech_budget_timeline JSONB DEFAULT '{}'::jsonb NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT unique_project_response UNIQUE (project_id)
);

-- 4. BRIEFS TABLE
CREATE TABLE public.briefs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    markdown_content TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW() NOT NULL,
    CONSTRAINT unique_project_brief UNIQUE (project_id)
);

-- INDEXES FOR FAST LOOKUPS
CREATE INDEX idx_projects_user_id ON public.projects(user_id);
CREATE INDEX idx_questionnaire_project_id ON public.questionnaire_responses(project_id);
CREATE INDEX idx_briefs_project_id ON public.briefs(project_id);

-- AUTOMATED UPDATED_AT TRIGGER FUNCTION
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$ BEGIN     NEW.updated_at = NOW();     RETURN NEW; END; $$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_questionnaire_updated_at BEFORE UPDATE ON public.questionnaire_responses FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_briefs_updated_at BEFORE UPDATE ON public.briefs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- AUTOMATED PROFILE CREATION ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$ BEGIN     INSERT INTO public.profiles (id, email, full_name)     VALUES (         NEW.id,         NEW.email,         COALESCE(NEW.raw_user_meta_data->>'full_name', '')     );     RETURN NEW; END; $$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questionnaire_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.briefs ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Projects Policies
CREATE POLICY "Users can view own projects" ON public.projects FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own projects" ON public.projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own projects" ON public.projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own projects" ON public.projects FOR DELETE USING (auth.uid() = user_id);

-- Questionnaire Responses Policies
CREATE POLICY "Users can view own questionnaire responses" ON public.questionnaire_responses
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = questionnaire_responses.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can insert own questionnaire responses" ON public.questionnaire_responses
    FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = questionnaire_responses.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can update own questionnaire responses" ON public.questionnaire_responses
    FOR UPDATE USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = questionnaire_responses.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can delete own questionnaire responses" ON public.questionnaire_responses
    FOR DELETE USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = questionnaire_responses.project_id AND projects.user_id = auth.uid()));

-- Briefs Policies
CREATE POLICY "Users can view own briefs" ON public.briefs
    FOR SELECT USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = briefs.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can insert own briefs" ON public.briefs
    FOR INSERT WITH CHECK (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = briefs.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can update own briefs" ON public.briefs
    FOR UPDATE USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = briefs.project_id AND projects.user_id = auth.uid()));

CREATE POLICY "Users can delete own briefs" ON public.briefs
    FOR DELETE USING (EXISTS (SELECT 1 FROM public.projects WHERE projects.id = briefs.project_id AND projects.user_id = auth.uid()));


4. UI/UX & DESIGN SYSTEM GUIDELINES
Color System & Palette (Slate & Obsidian Theme):
Backgrounds: bg-slate-950 (Primary Dark), bg-slate-900 (Cards/Modals), bg-slate-800 (Hover states/Borders).

Accents: emerald-500 (Primary Action / Save Confirmation), indigo-500 (Focus Ring / Secondary Actions), sky-400 (Highlights).

Text Hierarchy: text-slate-50 (Headings), text-slate-300 (Body), text-slate-400 (Subtitles/Placeholders), text-slate-500 (Muted/Disabled).

Status Badges:

Draft: bg-slate-800 text-slate-300

In Progress: bg-amber-500/10 text-amber-400 border border-amber-500/20

Completed: bg-emerald-500/10 text-emerald-400 border border-emerald-500/20

Interactive Component Specifications:
Multi-Step Progress Indicator (step-indicator.tsx):

High-contrast 4-step bar (1. Overview, 2. Goals & Target, 3. Deliverables, 4. Tech & Budget).

Displays percentage complete via Progress bar component.

Step state transitions powered by Framer Motion AnimatePresence (fade + slide-x).

Auto-Save Status Badge (auto-save-indicator.tsx):

Positioned at top-right of screen.

States:

Idle: Saved to DB (emerald check icon)

Saving: Syncing changes... (spinning loader)

Error: Save failed (red alert icon)

Split Preview Drawer / Modal (markdown-preview.tsx):

Live updating split screen (Form on left 50%, Brief Preview on right 50% on desktop screens; toggleable tabs on mobile).

Generates formatted Markdown headers, bullet lists, bold values, and structural dividers in real-time as inputs change.

Action Toolbar:

"Copy Markdown" button (triggers native clipboard write + Sonner toast feedback).

"Export PDF" button (renders @react-pdf/renderer document blob and triggers browser download).

5. STEP-BY-STEP EXECUTION ORDER FOR OPENCODE
PHASE 1: Infrastructure & Auth Core
Step 1.1: Initialize Next.js 14 project dependencies (lucide-react, @supabase/ssr, @supabase/supabase-js, zod, react-hook-form, @hookform/resolvers, framer-motion, sonner, @react-pdf/renderer, clsx, tailwind-merge).

Step 1.2: Configure lib/supabase/client.ts, lib/supabase/server.ts, and lib/supabase/middleware.ts using environment variables NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.

Step 1.3: Setup middleware.ts to protect /dashboard, /intake/* routes, redirecting unauthenticated users to /login.

Step 1.4: Create Auth pages (app/(auth)/login/page.tsx and app/(auth)/signup/page.tsx) with Server Actions (lib/actions/auth-actions.ts) supporting Email/Password and Supabase Google OAuth.


PHASE 2: Data Schemas & Server Actions
Step 2.1: Create types/intake.ts matching Zod schemas for all 4 form steps:

Step1ClientInfoSchema: Project Title, Client Name, Email, Company, Project Type.

Step2GoalsSchema: Primary Business Goal, Target Audience, Problem Statement, Competitor Links.

Step3DeliverablesSchema: Key Features list, Required Pages/Screens, Content Readiness, Branding Status.

Step4TechBudgetSchema: Preferred Tech Stack, Estimated Budget Range, Hard Deadline, Additional Notes.

Step 2.2: Build Server Actions in lib/actions/intake-actions.ts:

createProject(data): Initializes record in projects and empty row in questionnaire_responses.

autoSaveProgress(projectId, stepData, currentStep): Debounced update to JSONB columns in questionnaire_responses.

completeBrief(projectId): Compiles all JSONB data, calls generateMarkdown(), inserts row into briefs, updates project status to 'completed'.


PHASE 3: Dynamic Multi-Step Intake Engine
Step 3.1: Implement form state container (app/(dashboard)/intake/new/page.tsx & app/(dashboard)/intake/[id]/edit/page.tsx).

Step 3.2: Build sub-step client components (step-client-info.tsx, step-goals.tsx, step-deliverables.tsx, step-tech-specs.tsx) consuming react-hook-form.

Step 3.3: Attach auto-save effect hook: trigger autoSaveProgress server action 1500ms after user stops typing in any field. Update auto-save-indicator.tsx state accordingly.

Step 3.4: Build step navigation buttons ("Previous", "Next", "Generate Brief") with Zod validation gate per step.


PHASE 4: Brief Generator & Dashboard
Step 4.1: Implement lib/utils/generate-markdown.ts utility function that compiles raw JSON response structures into structured Markdown string templates with professional headers.

Step 4.2: Build live preview component (markdown-preview.tsx) rendering compiled Markdown formatted with clean UI styles.

Step 4.3: Build PDF Export button (pdf-download-button.tsx) using @react-pdf/renderer to construct a document layout (including cover headers, metadata grids, bullet points) and trigger a .pdf file download.

Step 4.4: Build Dashboard page (app/(dashboard)/dashboard/page.tsx) displaying user profile stats, recent project cards (brief-card.tsx), search/filter by project type, and direct actions to "Edit Draft" or "View Brief".


PHASE 5: Polish, Skeletons & Error Handling
Step 5.1: Add loading skeletons (brief-list-skeleton.tsx) for RSC data fetching states on the dashboard.

Step 5.2: Wrap all actions with user-friendly Sonner error toasts ("Failed to save progress. Retrying...").

Step 5.3: Run build checks (npm run build) and fix TypeScript strict errors or unhandled promises.
