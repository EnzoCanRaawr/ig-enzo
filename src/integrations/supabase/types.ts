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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      about_content: {
        Row: {
          banner_type: string
          banner_url: string | null
          bio_paragraphs: string[] | null
          birth_date: string | null
          display_name: string
          email: string | null
          facebook_url: string | null
          github_url: string | null
          graduation_year: string | null
          id: string
          instagram_url: string | null
          note_color: string | null
          note_created_at: string | null
          note_image_url: string | null
          note_music_title: string | null
          note_music_url: string | null
          note_style: string
          note_text: string | null
          profile_image_url: string | null
          profile_music_title: string | null
          profile_music_url: string | null
          school_level: string | null
          school_name: string | null
          school_program: string | null
          skills: Json | null
          tagline: string | null
          updated_at: string
          username: string
          website_url: string | null
        }
        ComputedFields: never
        Insert: {
          banner_type?: string
          banner_url?: string | null
          bio_paragraphs?: string[] | null
          birth_date?: string | null
          display_name?: string
          email?: string | null
          facebook_url?: string | null
          github_url?: string | null
          graduation_year?: string | null
          id?: string
          instagram_url?: string | null
          note_color?: string | null
          note_created_at?: string | null
          note_image_url?: string | null
          note_music_title?: string | null
          note_music_url?: string | null
          note_style?: string
          note_text?: string | null
          profile_image_url?: string | null
          profile_music_title?: string | null
          profile_music_url?: string | null
          school_level?: string | null
          school_name?: string | null
          school_program?: string | null
          skills?: Json | null
          tagline?: string | null
          updated_at?: string
          username?: string
          website_url?: string | null
        }
        Update: {
          banner_type?: string
          banner_url?: string | null
          bio_paragraphs?: string[] | null
          birth_date?: string | null
          display_name?: string
          email?: string | null
          facebook_url?: string | null
          github_url?: string | null
          graduation_year?: string | null
          id?: string
          instagram_url?: string | null
          note_color?: string | null
          note_created_at?: string | null
          note_image_url?: string | null
          note_music_title?: string | null
          note_music_url?: string | null
          note_style?: string
          note_text?: string | null
          profile_image_url?: string | null
          profile_music_title?: string | null
          profile_music_url?: string | null
          school_level?: string | null
          school_name?: string | null
          school_program?: string | null
          skills?: Json | null
          tagline?: string | null
          updated_at?: string
          username?: string
          website_url?: string | null
        }
        Relationships: []
      }
      photo_comments: {
        Row: {
          admin_reply: string | null
          admin_reply_at: string | null
          author_name: string
          content: string
          created_at: string
          id: string
          photo_id: string
        }
        ComputedFields: never
        Insert: {
          admin_reply?: string | null
          admin_reply_at?: string | null
          author_name?: string
          content: string
          created_at?: string
          id?: string
          photo_id: string
        }
        Update: {
          admin_reply?: string | null
          admin_reply_at?: string | null
          author_name?: string
          content?: string
          created_at?: string
          id?: string
          photo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_comments_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "visual_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      photo_reactions: {
        Row: {
          created_at: string
          id: string
          photo_id: string
          reaction_type: string
          session_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          photo_id: string
          reaction_type?: string
          session_id: string
        }
        Update: {
          created_at?: string
          id?: string
          photo_id?: string
          reaction_type?: string
          session_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "photo_reactions_photo_id_fkey"
            columns: ["photo_id"]
            isOneToOne: false
            referencedRelation: "visual_photos"
            referencedColumns: ["id"]
          },
        ]
      }
      site_settings: {
        Row: {
          hero_bg_type: string
          hero_bg_url: string | null
          id: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          hero_bg_type?: string
          hero_bg_url?: string | null
          id?: string
          updated_at?: string | null
        }
        Update: {
          hero_bg_type?: string
          hero_bg_url?: string | null
          id?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      stories: {
        Row: {
          caption: string | null
          created_at: string
          expires_at: string
          id: string
          media_type: string
          media_url: string
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          media_type?: string
          media_url: string
        }
        Update: {
          caption?: string | null
          created_at?: string
          expires_at?: string
          id?: string
          media_type?: string
          media_url?: string
        }
        Relationships: []
      }
      story_reactions: {
        Row: {
          created_at: string
          id: string
          reaction: string
          session_id: string
          story_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          reaction?: string
          session_id: string
          story_id: string
        }
        Update: {
          created_at?: string
          id?: string
          reaction?: string
          session_id?: string
          story_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "story_reactions_story_id_fkey"
            columns: ["story_id"]
            isOneToOne: false
            referencedRelation: "stories"
            referencedColumns: ["id"]
          },
        ]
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
      visual_photos: {
        Row: {
          comments_enabled: boolean
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string
          is_enabled: boolean
          media_type: string
          media_urls: string[]
          music_platform: string | null
          music_title: string | null
          music_url: string | null
          post_kind: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          comments_enabled?: boolean
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url: string
          is_enabled?: boolean
          media_type?: string
          media_urls?: string[]
          music_platform?: string | null
          music_title?: string | null
          music_url?: string | null
          post_kind?: string
          title?: string
          updated_at?: string
        }
        Update: {
          comments_enabled?: boolean
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string
          is_enabled?: boolean
          media_type?: string
          media_urls?: string[]
          music_platform?: string | null
          music_title?: string | null
          music_url?: string | null
          post_kind?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      works_projects: {
        Row: {
          category: string
          created_at: string
          description: string | null
          display_order: number
          id: string
          image_url: string | null
          link: string | null
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          link?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          description?: string | null
          display_order?: number
          id?: string
          image_url?: string | null
          link?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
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
