-- ================================================
-- Yurpass MVP - Initial Database Schema
-- ================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ================================================
-- PROFILES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  email TEXT NOT NULL,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  avatar_url TEXT,
  city TEXT NOT NULL,

  -- Role and status
  role TEXT NOT NULL CHECK (role IN ('guest', 'model')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending_verification', 'suspended')),
  subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'premium', 'vip', 'basic')),
  subscription_expires_at TIMESTAMPTZ,

  -- Guest preferences
  preferred_event_types TEXT[],
  budget_range TEXT CHECK (budget_range IN ('low', 'medium', 'high', 'luxury')),
  social_frequency TEXT CHECK (social_frequency IN ('rare', 'regular', 'frequent')),

  -- Gamification
  xp_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak_days INTEGER DEFAULT 0,
  badges TEXT[] DEFAULT '{}',
  events_attended INTEGER DEFAULT 0,
  events_created INTEGER DEFAULT 0,

  -- Model-specific fields
  model_level TEXT CHECK (model_level IN ('rookie', 'rising_star', 'influencer', 'icon')),
  model_earnings DECIMAL(10, 2) DEFAULT 0,
  model_commission_rate INTEGER DEFAULT 15,
  social_media_links JSONB,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- EVENTS TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  host_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('nightclub', 'bar', 'restaurant', 'cultural', 'rooftop', 'private')),
  venue_name TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Paris',

  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,

  max_participants INTEGER NOT NULL DEFAULT 50,
  current_participants INTEGER DEFAULT 0,
  price DECIMAL(10, 2) DEFAULT 0,

  cover_image_url TEXT,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT valid_dates CHECK (end_date IS NULL OR end_date > start_date),
  CONSTRAINT valid_participants CHECK (current_participants <= max_participants)
);

-- ================================================
-- EVENT INTERESTS TABLE (Likes/Going/Maybe)
-- ================================================
CREATE TABLE IF NOT EXISTS event_interests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES events(id) ON DELETE CASCADE NOT NULL,
  interest_type TEXT NOT NULL CHECK (interest_type IN ('interested', 'going', 'maybe', 'passed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, event_id)
);

-- ================================================
-- PROMO CODES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  model_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,

  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10, 2) NOT NULL,

  max_uses INTEGER,
  current_uses INTEGER DEFAULT 0,

  valid_from TIMESTAMPTZ DEFAULT NOW(),
  valid_until TIMESTAMPTZ,

  active BOOLEAN DEFAULT true,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  CONSTRAINT valid_discount CHECK (
    (discount_type = 'percentage' AND discount_value > 0 AND discount_value <= 100) OR
    (discount_type = 'fixed' AND discount_value > 0)
  )
);

-- ================================================
-- PROMO CODE USES TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS promo_code_uses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  promo_code_id UUID REFERENCES promo_codes(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,

  discount_amount DECIMAL(10, 2) NOT NULL,
  commission_amount DECIMAL(10, 2) NOT NULL,

  used_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- MODEL MISSIONS TABLE
-- ================================================
CREATE TABLE IF NOT EXISTS model_missions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  model_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,

  title TEXT NOT NULL,
  description TEXT,
  reward_amount DECIMAL(10, 2) NOT NULL,

  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'paid', 'cancelled')),

  mission_date TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ================================================
-- INDEXES for Performance
-- ================================================
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);

CREATE INDEX IF NOT EXISTS idx_events_host_id ON events(host_id);
CREATE INDEX IF NOT EXISTS idx_events_start_date ON events(start_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_city ON events(city);
CREATE INDEX IF NOT EXISTS idx_events_event_type ON events(event_type);

CREATE INDEX IF NOT EXISTS idx_event_interests_user_id ON event_interests(user_id);
CREATE INDEX IF NOT EXISTS idx_event_interests_event_id ON event_interests(event_id);
CREATE INDEX IF NOT EXISTS idx_event_interests_interest_type ON event_interests(interest_type);

CREATE INDEX IF NOT EXISTS idx_promo_codes_model_id ON promo_codes(model_id);
CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON promo_codes(code);
CREATE INDEX IF NOT EXISTS idx_promo_codes_active ON promo_codes(active);

CREATE INDEX IF NOT EXISTS idx_promo_code_uses_promo_code_id ON promo_code_uses(promo_code_id);
CREATE INDEX IF NOT EXISTS idx_promo_code_uses_user_id ON promo_code_uses(user_id);

CREATE INDEX IF NOT EXISTS idx_model_missions_model_id ON model_missions(model_id);
CREATE INDEX IF NOT EXISTS idx_model_missions_status ON model_missions(status);

-- ================================================
-- TRIGGERS for updated_at
-- ================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_promo_codes_updated_at BEFORE UPDATE ON promo_codes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_missions_updated_at BEFORE UPDATE ON model_missions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ================================================
-- COMMENTS
-- ================================================
COMMENT ON TABLE profiles IS 'User profiles for guests and models';
COMMENT ON TABLE events IS 'Events created by external hosts (managed by admins)';
COMMENT ON TABLE event_interests IS 'User interactions with events (likes, going, maybe, passed)';
COMMENT ON TABLE promo_codes IS 'Promotional codes created by models';
COMMENT ON TABLE promo_code_uses IS 'Track usage of promo codes';
COMMENT ON TABLE model_missions IS 'Missions assigned to models for events';
