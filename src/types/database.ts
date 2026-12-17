export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      activity_categories: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          sort_order?: number
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          sort_order?: number
        }
        Relationships: []
      }
      attachments: {
        Row: {
          caption: string | null
          coordination_id: string | null
          created_at: string
          created_by: string
          height: number | null
          id: string
          issue_id: string | null
          mime_type: string
          module_analysis_id: string | null
          size_bytes: number
          storage_path: string
          width: number | null
          work_log_id: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          coordination_id?: string | null
          created_at?: string
          created_by?: string
          height?: number | null
          id?: string
          issue_id?: string | null
          mime_type: string
          module_analysis_id?: string | null
          size_bytes: number
          storage_path: string
          width?: number | null
          work_log_id?: string | null
        }
        Update: {
          caption?: string | null
          coordination_id?: string | null
          created_at?: string
          created_by?: string
          height?: number | null
          id?: string
          issue_id?: string | null
          mime_type?: string
          module_analysis_id?: string | null
          size_bytes?: number
          storage_path?: string
          width?: number | null
          work_log_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "attachments_coordination_id_fkey"
            columns: ["coordination_id"]
            isOneToOne: false
            referencedRelation: "coordinations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_module_analysis_id_fkey"
            columns: ["module_analysis_id"]
            isOneToOne: false
            referencedRelation: "module_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_work_log_id_fkey"
            columns: ["work_log_id"]
            isOneToOne: false
            referencedRelation: "work_logs"
            referencedColumns: ["id"]
          },
        ]
      }
      coordinations: {
        Row: {
          agreement: string | null
          coord_date: string
          coord_time: string | null
          created_at: string
          created_by: string
          follow_up_status: string | null
          id: string
          info_given: string | null
          issue_id: string | null
          medium: string | null
          mp_reference: string | null
          pic_deadline: string | null
          role_team: string | null
          topic: string
          updated_at: string
          with_whom: string
        }
        ComputedFields: never
        Insert: {
          agreement?: string | null
          coord_date: string
          coord_time?: string | null
          created_at?: string
          created_by?: string
          follow_up_status?: string | null
          id?: string
          info_given?: string | null
          issue_id?: string | null
          medium?: string | null
          mp_reference?: string | null
          pic_deadline?: string | null
          role_team?: string | null
          topic: string
          updated_at?: string
          with_whom: string
        }
        Update: {
          agreement?: string | null
          coord_date?: string
          coord_time?: string | null
          created_at?: string
          created_by?: string
          follow_up_status?: string | null
          id?: string
          info_given?: string | null
          issue_id?: string | null
          medium?: string | null
          mp_reference?: string | null
          pic_deadline?: string | null
          role_team?: string | null
          topic?: string
          updated_at?: string
          with_whom?: string
        }
        Relationships: [
          {
            foreignKeyName: "coordinations_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coordinations_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
        ]
      }
      issue_events: {
        Row: {
          body: string
          created_at: string
          created_by: string
          event_type: Database["public"]["Enums"]["issue_event_type"]
          id: string
          issue_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          created_at?: string
          created_by?: string
          event_type: Database["public"]["Enums"]["issue_event_type"]
          id?: string
          issue_id: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string
          event_type?: Database["public"]["Enums"]["issue_event_type"]
          id?: string
          issue_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "issue_events_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issue_events_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
        ]
      }
      issue_reads: {
        Row: {
          issue_id: string
          last_read_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          issue_id: string
          last_read_at?: string
          user_id?: string
        }
        Update: {
          issue_id?: string
          last_read_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "issue_reads_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issue_reads_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      issues: {
        Row: {
          code: string
          created_at: string
          created_by: string
          escalated_to: string | null
          final_note: string | null
          id: string
          impact_note: string | null
          initial_check: string | null
          menu_ref_id: string | null
          mp_reference: string | null
          next_action_date: string | null
          pic: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          reported_date: string
          reporter: string | null
          resolved_date: string | null
          status: Database["public"]["Enums"]["issue_status"]
          summary: string
          unit_id: string
          updated_at: string
          workaround: string | null
        }
        ComputedFields: never
        Insert: {
          code?: string
          created_at?: string
          created_by?: string
          escalated_to?: string | null
          final_note?: string | null
          id?: string
          impact_note?: string | null
          initial_check?: string | null
          menu_ref_id?: string | null
          mp_reference?: string | null
          next_action_date?: string | null
          pic?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          reported_date?: string
          reporter?: string | null
          resolved_date?: string | null
          status?: Database["public"]["Enums"]["issue_status"]
          summary: string
          unit_id: string
          updated_at?: string
          workaround?: string | null
        }
        Update: {
          code?: string
          created_at?: string
          created_by?: string
          escalated_to?: string | null
          final_note?: string | null
          id?: string
          impact_note?: string | null
          initial_check?: string | null
          menu_ref_id?: string | null
          mp_reference?: string | null
          next_action_date?: string | null
          pic?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          reported_date?: string
          reporter?: string | null
          resolved_date?: string | null
          status?: Database["public"]["Enums"]["issue_status"]
          summary?: string
          unit_id?: string
          updated_at?: string
          workaround?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "issues_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_menu_ref_id_fkey"
            columns: ["menu_ref_id"]
            isOneToOne: false
            referencedRelation: "menu_refs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "issues_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
      menu_refs: {
        Row: {
          area: string
          created_at: string
          id: string
          label: string
          menu: string
          note: string | null
        }
        ComputedFields: never
        Insert: {
          area: string
          created_at?: string
          id?: string
          label: string
          menu: string
          note?: string | null
        }
        Update: {
          area?: string
          created_at?: string
          id?: string
          label?: string
          menu?: string
          note?: string | null
        }
        Relationships: []
      }
      module_analyses: {
        Row: {
          analysis_date: string
          analysis_status: string | null
          confirmed_by: string | null
          created_at: string
          created_by: string
          expected_result: string | null
          gap_risk: string | null
          id: string
          module_area: string
          mp_reference: string | null
          observed_result: string | null
          prerequisites: string | null
          recommendation: string | null
          scenario: string | null
          submodule: string | null
          test_steps: string | null
          unit_user: string | null
          updated_at: string
          user_need: string | null
        }
        ComputedFields: never
        Insert: {
          analysis_date: string
          analysis_status?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string
          expected_result?: string | null
          gap_risk?: string | null
          id?: string
          module_area: string
          mp_reference?: string | null
          observed_result?: string | null
          prerequisites?: string | null
          recommendation?: string | null
          scenario?: string | null
          submodule?: string | null
          test_steps?: string | null
          unit_user?: string | null
          updated_at?: string
          user_need?: string | null
        }
        Update: {
          analysis_date?: string
          analysis_status?: string | null
          confirmed_by?: string | null
          created_at?: string
          created_by?: string
          expected_result?: string | null
          gap_risk?: string | null
          id?: string
          module_area?: string
          mp_reference?: string | null
          observed_result?: string | null
          prerequisites?: string | null
          recommendation?: string | null
          scenario?: string | null
          submodule?: string | null
          test_steps?: string | null
          unit_user?: string | null
          updated_at?: string
          user_need?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "module_analyses_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notes: {
        Row: {
          content: string
          created_at: string
          created_by: string
          id: string
          is_pinned: boolean
          tags: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          is_pinned?: boolean
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string
          id?: string
          is_pinned?: boolean
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "notes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string
          id: string
          is_demo: boolean
          job_title: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string
          id: string
          is_demo?: boolean
          job_title?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string
          id?: string
          is_demo?: boolean
          job_title?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string
          description: string | null
          due_date: string | null
          id: string
          issue_id: string | null
          priority: Database["public"]["Enums"]["priority_level"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          issue_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
          updated_at?: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string
          description?: string | null
          due_date?: string | null
          id?: string
          issue_id?: string | null
          priority?: Database["public"]["Enums"]["priority_level"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
        ]
      }
      units: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      work_logs: {
        Row: {
          category_id: string
          coordinated_with: string | null
          created_at: string
          created_by: string
          description: string
          end_time: string | null
          follow_up: string | null
          id: string
          issue_id: string | null
          log_date: string
          menu_ref_id: string | null
          mp_reference: string | null
          notes: string | null
          obstacle: string | null
          result: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["work_log_status"]
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category_id: string
          coordinated_with?: string | null
          created_at?: string
          created_by?: string
          description: string
          end_time?: string | null
          follow_up?: string | null
          id?: string
          issue_id?: string | null
          log_date: string
          menu_ref_id?: string | null
          mp_reference?: string | null
          notes?: string | null
          obstacle?: string | null
          result?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["work_log_status"]
          unit_id: string
          updated_at?: string
        }
        Update: {
          category_id?: string
          coordinated_with?: string | null
          created_at?: string
          created_by?: string
          description?: string
          end_time?: string | null
          follow_up?: string | null
          id?: string
          issue_id?: string | null
          log_date?: string
          menu_ref_id?: string | null
          mp_reference?: string | null
          notes?: string | null
          obstacle?: string | null
          result?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["work_log_status"]
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "work_logs_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "activity_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_issue_id_fkey"
            columns: ["issue_id"]
            isOneToOne: false
            referencedRelation: "issues"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_menu_ref_id_fkey"
            columns: ["menu_ref_id"]
            isOneToOne: false
            referencedRelation: "menu_refs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "work_logs_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: false
            referencedRelation: "units"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      activities_by_area: {
        Args: { p_from: string; p_to: string }
        Returns: {
          area: string
          total: number
        }[]
      }
      activities_by_category: {
        Args: { p_from: string; p_to: string }
        Returns: {
          category_name: string
          color: string
          total: number
        }[]
      }
      activities_by_unit: {
        Args: { p_from: string; p_to: string }
        Returns: {
          total: number
          unit_name: string
        }[]
      }
      activities_per_day: {
        Args: { p_from: string; p_to: string }
        Returns: {
          day: string
          total: number
        }[]
      }
      attention_summary: {
        Args: { p_stale_days?: number }
        Returns: {
          logs_today: number
          overdue_followups: number
          overdue_tasks: number
          stale_issues: number
        }[]
      }
      current_user_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["user_role"]
      }
      dashboard_summary: {
        Args: { p_from: string; p_to: string }
        Returns: {
          activities_count: number
          coordinations_count: number
          open_issues: number
          resolved_issues: number
        }[]
      }
      health_ping: { Args: Record<PropertyKey, never>; Returns: string }
      is_demo_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      issue_activity: {
        Args: Record<PropertyKey, never>
        Returns: {
          issue_id: string
          last_read_at: string
          last_reply_at: string
          reply_count: number
        }[]
      }
      issues_by_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          status: Database["public"]["Enums"]["issue_status"]
          total: number
        }[]
      }
      open_issues_aging: {
        Args: { p_limit?: number }
        Returns: {
          age_days: number
          code: string
          id: string
          priority: Database["public"]["Enums"]["priority_level"]
          reported_date: string
          status: Database["public"]["Enums"]["issue_status"]
          summary: string
        }[]
      }
      today_wib: { Args: Record<PropertyKey, never>; Returns: string }
    }
    Enums: {
      issue_event_type:
        | "note"
        | "status_change"
        | "escalation"
        | "programmer_reply"
      issue_status:
        | "open"
        | "in_progress"
        | "waiting_user"
        | "escalated"
        | "monitoring"
        | "resolved"
      priority_level: "low" | "medium" | "high"
      task_status: "todo" | "in_progress" | "done"
      user_role: "operator" | "programmer"
      work_log_status:
        | "done"
        | "in_progress"
        | "waiting"
        | "forwarded"
        | "discontinued"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      issue_event_type: [
        "note",
        "status_change",
        "escalation",
        "programmer_reply",
      ],
      issue_status: [
        "open",
        "in_progress",
        "waiting_user",
        "escalated",
        "monitoring",
        "resolved",
      ],
      priority_level: ["low", "medium", "high"],
      task_status: ["todo", "in_progress", "done"],
      user_role: ["operator", "programmer"],
      work_log_status: [
        "done",
        "in_progress",
        "waiting",
        "forwarded",
        "discontinued",
      ],
    },
  },
} as const
