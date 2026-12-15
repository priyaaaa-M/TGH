import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl as string, supabaseAnonKey as string)
  : null

export interface TestimonialRow {
  id: string
  name: string
  role: string
  quote: string
  emoji: string
  event: string
  hidden: boolean
  created_at: string
}

export interface LiveGroupRow {
  id: string
  group_name: string
  tagline: string
  activity: string
  script: string
  hero_image: string
  members: { name: string; role: string; photo: string; bio?: string }[]
  gallery: string[]
  hidden: boolean
  created_at: string
}
