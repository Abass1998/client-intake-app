export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          company_name: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          company_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          company_name?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string;
          user_id: string;
          client_name: string;
          client_company: string | null;
          client_email: string;
          project_type: "web_design" | "branding" | "software_dev";
          status: "draft" | "in_progress" | "completed";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          client_name: string;
          client_company?: string | null;
          client_email: string;
          project_type: "web_design" | "branding" | "software_dev";
          status?: "draft" | "in_progress" | "completed";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          client_name?: string;
          client_company?: string | null;
          client_email?: string;
          project_type?: "web_design" | "branding" | "software_dev";
          status?: "draft" | "in_progress" | "completed";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      questionnaire_responses: {
        Row: {
          id: string;
          project_id: string;
          current_step: number;
          client_info: Json;
          goals_and_target: Json;
          scope_deliverables: Json;
          tech_budget_timeline: Json;
          is_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          current_step?: number;
          client_info?: Json;
          goals_and_target?: Json;
          scope_deliverables?: Json;
          tech_budget_timeline?: Json;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          current_step?: number;
          client_info?: Json;
          goals_and_target?: Json;
          scope_deliverables?: Json;
          tech_budget_timeline?: Json;
          is_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      briefs: {
        Row: {
          id: string;
          project_id: string;
          title: string;
          markdown_content: string;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          title: string;
          markdown_content: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          title?: string;
          markdown_content?: string;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}