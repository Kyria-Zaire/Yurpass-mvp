import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Types pour TypeScript (basés sur notre database schema)
export type UserRole = 'guest' | 'model'
export type UserStatus = 'active' | 'inactive' | 'pending_verification' | 'suspended'
export type SubscriptionPlan = 'free' | 'premium' | 'vip' | 'basic'

export type Profile = {
  id: string
  user_id: string
  email: string
  first_name: string
  last_name: string
  avatar_url?: string
  city: string
  preferred_event_types?: string[]
  budget_range?: 'low' | 'medium' | 'high' | 'luxury'
  social_frequency?: 'rare' | 'regular' | 'frequent'
  events_attended: number
  events_created: number
  
  // Nouveaux champs pour les rôles
  role: UserRole
  status: UserStatus
  subscription_plan?: SubscriptionPlan
  subscription_expires_at?: string
  
  // Champs gamification
  xp_points: number
  level: number
  streak_days: number
  badges: string[]

  // Champs Modèle
  model_level: 'rookie' | 'rising_star' | 'influencer' | 'icon'
  model_earnings: number
  model_commission_rate: number
  social_media_links?: {
    instagram?: string
    tiktok?: string
    followers_count?: number
    engagement_rate?: number
  }
  
  created_at: string
  updated_at: string
}

export type Event = {
  id: string
  host_id: string
  title: string
  description?: string
  event_type: string
  venue_name?: string
  address: string
  city: string
  start_date: string
  end_date?: string
  max_participants: number
  current_participants: number
  price: number
  cover_image_url?: string
  status: 'draft' | 'published' | 'cancelled' | 'completed'
  created_at: string
  updated_at: string
}

export type EventInterest = {
  id: string
  user_id: string
  event_id: string
  interest_type: 'interested' | 'going' | 'maybe'
  created_at: string
}

export type EventWithStats = Event & {
  interest_count: number
  going_count: number
  host_name: string
  host_avatar?: string
}