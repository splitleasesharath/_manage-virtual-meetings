/**
 * Supabase Database Types
 * Generated types for the virtual_meetings schema
 *
 * To regenerate: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > database.types.ts
 */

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
      users: {
        Row: {
          id: string;
          name_first: string | null;
          name_last: string | null;
          name_full: string | null;
          email: string;
          phone_number: string | null;
          avatar_url: string | null;
          timezone: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name_first?: string | null;
          name_last?: string | null;
          name_full?: string | null;
          email: string;
          phone_number?: string | null;
          avatar_url?: string | null;
          timezone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name_first?: string | null;
          name_last?: string | null;
          name_full?: string | null;
          email?: string;
          phone_number?: string | null;
          avatar_url?: string | null;
          timezone?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      virtual_meeting_schedules: {
        Row: {
          id: string;
          proposal_unique_id: string;
          host_id: string;
          guest_id: string;
          suggested_dates_and_times: string[] | null;
          booked_date: string | null;
          meeting_link: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          proposal_unique_id: string;
          host_id: string;
          guest_id: string;
          suggested_dates_and_times?: string[] | null;
          booked_date?: string | null;
          meeting_link?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          proposal_unique_id?: string;
          host_id?: string;
          guest_id?: string;
          suggested_dates_and_times?: string[] | null;
          booked_date?: string | null;
          meeting_link?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      blocked_time_slots: {
        Row: {
          id: string;
          host_id: string;
          date: string;
          start_time: string;
          end_time: string;
          is_full_day_blocked: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          host_id: string;
          date: string;
          start_time: string;
          end_time: string;
          is_full_day_blocked?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          host_id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          is_full_day_blocked?: boolean;
          created_at?: string;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      virtual_meeting_status: 'new_request' | 'confirmed' | 'cancelled' | 'completed' | 'rescheduled';
    };
  };
}

// Helper types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Row'];

export type Insertable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Insert'];

export type Updatable<T extends keyof Database['public']['Tables']> =
  Database['public']['Tables'][T]['Update'];

export type UserRow = Tables<'users'>;
export type VirtualMeetingRow = Tables<'virtual_meeting_schedules'>;
export type BlockedTimeSlotRow = Tables<'blocked_time_slots'>;
