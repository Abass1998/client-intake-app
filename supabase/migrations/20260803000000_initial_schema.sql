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
