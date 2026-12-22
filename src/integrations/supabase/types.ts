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
      albums: {
        Row: {
          category: string
          cover_image: string | null
          created_at: string
          description: string
          event_date: string | null
          external_url: string | null
          id: string
          title: string
          tournament_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          cover_image?: string | null
          created_at?: string
          description?: string
          event_date?: string | null
          external_url?: string | null
          id?: string
          title: string
          tournament_id?: string | null
        }
        Update: {
          category?: string
          cover_image?: string | null
          created_at?: string
          description?: string
          event_date?: string | null
          external_url?: string | null
          id?: string
          title?: string
          tournament_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "albums_tournament_id_fkey"
            columns: ["tournament_id"]
            isOneToOne: false
            referencedRelation: "tournaments"
            referencedColumns: ["id"]
          },
        ]
      }
      guidelines: {
        Row: {
          body: string
          created_at: string
          document: string
          id: string
          keywords: string
          quick_answer: string
          reference: string
          sort_order: number
          title: string
          topic: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          document: string
          id?: string
          keywords?: string
          quick_answer?: string
          reference?: string
          sort_order?: number
          title: string
          topic?: string
        }
        Update: {
          body?: string
          created_at?: string
          document?: string
          id?: string
          keywords?: string
          quick_answer?: string
          reference?: string
          sort_order?: number
          title?: string
          topic?: string
        }
        Relationships: []
      }
      honors: {
        Row: {
          award: string
          created_at: string
          id: string
          photo: string | null
          season: number
          sort_order: number
          winner_name: string
        }
        ComputedFields: never
        Insert: {
          award: string
          created_at?: string
          id?: string
          photo?: string | null
          season: number
          sort_order?: number
          winner_name: string
        }
        Update: {
          award?: string
          created_at?: string
          id?: string
          photo?: string | null
          season?: number
          sort_order?: number
          winner_name?: string
        }
        Relationships: []
      }
      media_items: {
        Row: {
          album_id: string
          caption: string
          created_at: string
          id: string
          kind: string
          poster: string | null
          sort_order: number
          src: string
        }
        ComputedFields: never
        Insert: {
          album_id: string
          caption?: string
          created_at?: string
          id?: string
          kind?: string
          poster?: string | null
          sort_order?: number
          src: string
        }
        Update: {
          album_id?: string
          caption?: string
          created_at?: string
          id?: string
          kind?: string
          poster?: string | null
          sort_order?: number
          src?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_items_album_id_fkey"
            columns: ["album_id"]
            isOneToOne: false
            referencedRelation: "albums"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          created_at: string
          email: string
          first_name: string
          handicap_id: string
          handicap_index: number | null
          id: string
          index_updated: string
          last_name: string
          mobile: string
          photo: string | null
          player_key: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string
          first_name: string
          handicap_id?: string
          handicap_index?: number | null
          id?: string
          index_updated?: string
          last_name: string
          mobile?: string
          photo?: string | null
          player_key?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          first_name?: string
          handicap_id?: string
          handicap_index?: number | null
          id?: string
          index_updated?: string
          last_name?: string
          mobile?: string
          photo?: string | null
          player_key?: string | null
        }
        Relationships: []
      }
      membership_requests: {
        Row: {
          city: string
          created_at: string
          email: string
          first_name: string
          golf_background: string
          handicap_details: string
          id: string
          introduction: string
          joining_reason: string
          last_name: string
          message: string
          name: string
          other_club: string
          phone: string
          play_frequency: string
          playing_duration: string
          sponsor: string
        }
        ComputedFields: never
        Insert: {
          city?: string
          created_at?: string
          email: string
          first_name?: string
          golf_background?: string
          handicap_details?: string
          id?: string
          introduction?: string
          joining_reason?: string
          last_name?: string
          message?: string
          name: string
          other_club?: string
          phone?: string
          play_frequency?: string
          playing_duration?: string
          sponsor?: string
        }
        Update: {
          city?: string
          created_at?: string
          email?: string
          first_name?: string
          golf_background?: string
          handicap_details?: string
          id?: string
          introduction?: string
          joining_reason?: string
          last_name?: string
          message?: string
          name?: string
          other_club?: string
          phone?: string
          play_frequency?: string
          playing_duration?: string
          sponsor?: string
        }
        Relationships: []
      }
      mip_standings: {
        Row: {
          created_at: string
          end_index: number
          id: string
          player_name: string
          season: number
          start_index: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_index: number
          id?: string
          player_name: string
          season: number
          start_index: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_index?: number
          id?: string
          player_name?: string
          season?: number
          start_index?: number
          updated_at?: string
        }
        Relationships: []
      }
      organizer_emails: {
        Row: {
          added_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          email: string
        }
        Update: {
          added_at?: string
          email?: string
        }
        Relationships: []
      }
      past_results: {
        Row: {
          category: string
          course: string
          created_at: string
          date_label: string
          format: string
          id: string
          major: boolean
          name: string
          note: string
          season: number
          sort_order: number
          updated_at: string
          winner: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          course?: string
          created_at?: string
          date_label?: string
          format?: string
          id?: string
          major?: boolean
          name: string
          note?: string
          season: number
          sort_order?: number
          updated_at?: string
          winner?: string
        }
        Update: {
          category?: string
          course?: string
          created_at?: string
          date_label?: string
          format?: string
          id?: string
          major?: boolean
          name?: string
          note?: string
          season?: number
          sort_order?: number
          updated_at?: string
          winner?: string
        }
        Relationships: []
      }
      posts: {
        Row: {
          body: string
          created_at: string
          id: string
          pinned: boolean
          published_on: string
          title: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          published_on?: string
          title: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          pinned?: boolean
          published_on?: string
          title?: string
        }
        Relationships: []
      }
      poy_standings: {
        Row: {
          details_available: boolean
          events_played: number
          id: string
          player_key: string
          player_name: string
          points: number
          rank: number
          refreshed_on: string
          results: string
          season: number
        }
        ComputedFields: never
        Insert: {
          details_available?: boolean
          events_played?: number
          id?: string
          player_key: string
          player_name: string
          points?: number
          rank?: number
          refreshed_on?: string
          results?: string
          season: number
        }
        Update: {
          details_available?: boolean
          events_played?: number
          id?: string
          player_key?: string
          player_name?: string
          points?: number
          rank?: number
          refreshed_on?: string
          results?: string
          season?: number
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          announcement: string
          bluegolf_schedule_url: string | null
          bluegolf_standings_url: string | null
          contact_email: string | null
          embed_bluegolf: boolean
          handbook_url: string | null
          id: boolean
          join_url: string | null
          public_contact_email: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          announcement?: string
          bluegolf_schedule_url?: string | null
          bluegolf_standings_url?: string | null
          contact_email?: string | null
          embed_bluegolf?: boolean
          handbook_url?: string | null
          id?: boolean
          join_url?: string | null
          public_contact_email?: string | null
          updated_at?: string
        }
        Update: {
          announcement?: string
          bluegolf_schedule_url?: string | null
          bluegolf_standings_url?: string | null
          contact_email?: string | null
          embed_bluegolf?: boolean
          handbook_url?: string | null
          id?: boolean
          join_url?: string | null
          public_contact_email?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tournaments: {
        Row: {
          bluegolf_url: string | null
          city: string
          course: string
          cover_image: string | null
          created_at: string
          details: string
          event_date: string
          fee: string | null
          format: string
          id: string
          kind: string
          name: string
          recap: string
          registration_deadline: string | null
          results_url: string | null
          tentative: boolean
          updated_at: string
          winners: string
        }
        ComputedFields: never
        Insert: {
          bluegolf_url?: string | null
          city?: string
          course?: string
          cover_image?: string | null
          created_at?: string
          details?: string
          event_date: string
          fee?: string | null
          format?: string
          id?: string
          kind?: string
          name: string
          recap?: string
          registration_deadline?: string | null
          results_url?: string | null
          tentative?: boolean
          updated_at?: string
          winners?: string
        }
        Update: {
          bluegolf_url?: string | null
          city?: string
          course?: string
          cover_image?: string | null
          created_at?: string
          details?: string
          event_date?: string
          fee?: string | null
          format?: string
          id?: string
          kind?: string
          name?: string
          recap?: string
          registration_deadline?: string | null
          results_url?: string | null
          tentative?: boolean
          updated_at?: string
          winners?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      public_honors: {
        Row: {
          award: string | null
          id: string | null
          photo: string | null
          season: number | null
          sort_order: number | null
          winner_name: string | null
        }
        ComputedFields: never
        Insert: {
          award?: string | null
          id?: string | null
          photo?: string | null
          season?: number | null
          sort_order?: number | null
          winner_name?: string | null
        }
        Update: {
          award?: string | null
          id?: string | null
          photo?: string | null
          season?: number | null
          sort_order?: number | null
          winner_name?: string | null
        }
        Relationships: []
      }
      public_members: {
        Row: {
          first_name: string | null
          handicap_index: number | null
          id: string | null
          index_updated: string | null
          last_name: string | null
          photo: string | null
          player_key: string | null
        }
        ComputedFields: never
        Insert: {
          first_name?: string | null
          handicap_index?: number | null
          id?: string | null
          index_updated?: string | null
          last_name?: string | null
          photo?: string | null
          player_key?: string | null
        }
        Update: {
          first_name?: string | null
          handicap_index?: number | null
          id?: string | null
          index_updated?: string | null
          last_name?: string | null
          photo?: string | null
          player_key?: string | null
        }
        Relationships: []
      }
      public_poy_standings: {
        Row: {
          details_available: boolean | null
          events_played: number | null
          id: string | null
          player_key: string | null
          player_name: string | null
          points: number | null
          rank: number | null
          refreshed_on: string | null
          results: string | null
          season: number | null
        }
        ComputedFields: never
        Insert: {
          details_available?: boolean | null
          events_played?: number | null
          id?: string | null
          player_key?: string | null
          player_name?: string | null
          points?: number | null
          rank?: number | null
          refreshed_on?: string | null
          results?: string | null
          season?: number | null
        }
        Update: {
          details_available?: boolean | null
          events_played?: number | null
          id?: string | null
          player_key?: string | null
          player_name?: string | null
          points?: number | null
          rank?: number | null
          refreshed_on?: string | null
          results?: string | null
          season?: number | null
        }
        Relationships: []
      }
      public_site_settings: {
        Row: {
          announcement: string | null
          bluegolf_schedule_url: string | null
          bluegolf_standings_url: string | null
          contact_email: string | null
          embed_bluegolf: boolean | null
          handbook_url: string | null
          id: boolean | null
          join_url: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          announcement?: string | null
          bluegolf_schedule_url?: string | null
          bluegolf_standings_url?: string | null
          contact_email?: string | null
          embed_bluegolf?: boolean | null
          handbook_url?: string | null
          id?: boolean | null
          join_url?: string | null
          updated_at?: string | null
        }
        Update: {
          announcement?: string | null
          bluegolf_schedule_url?: string | null
          bluegolf_standings_url?: string | null
          contact_email?: string | null
          embed_bluegolf?: boolean | null
          handbook_url?: string | null
          id?: boolean | null
          join_url?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_club_member: { Args: Record<PropertyKey, never>; Returns: boolean }
      published_media_paths: {
        Args: { requested_paths: string[] }
        Returns: {
          path: string
        }[]
      }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
