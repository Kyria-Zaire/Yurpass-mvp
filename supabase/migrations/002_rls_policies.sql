-- ================================================
-- Yurpass MVP - Row Level Security Policies
-- ================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_interests ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE promo_code_uses ENABLE ROW LEVEL SECURITY;
ALTER TABLE model_missions ENABLE ROW LEVEL SECURITY;

-- ================================================
-- PROFILES POLICIES
-- ================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can insert their own profile (during registration)
CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow service role to manage all profiles
CREATE POLICY "Service role full access to profiles"
  ON profiles FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- ================================================
-- EVENTS POLICIES
-- ================================================

-- Everyone (authenticated) can view published events
CREATE POLICY "Authenticated users can view published events"
  ON events FOR SELECT
  USING (auth.role() = 'authenticated' AND status = 'published');

-- Only admins can create/update/delete events (via service role)
CREATE POLICY "Service role full access to events"
  ON events FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- ================================================
-- EVENT INTERESTS POLICIES
-- ================================================

-- Users can view their own interests
CREATE POLICY "Users can view own interests"
  ON event_interests FOR SELECT
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Users can create interests for themselves
CREATE POLICY "Users can create own interests"
  ON event_interests FOR INSERT
  WITH CHECK (
    user_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Users can update their own interests
CREATE POLICY "Users can update own interests"
  ON event_interests FOR UPDATE
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Users can delete their own interests
CREATE POLICY "Users can delete own interests"
  ON event_interests FOR DELETE
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Service role full access
CREATE POLICY "Service role full access to event_interests"
  ON event_interests FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- ================================================
-- PROMO CODES POLICIES
-- ================================================

-- Models can view their own promo codes
CREATE POLICY "Models can view own promo codes"
  ON promo_codes FOR SELECT
  USING (
    model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
    )
  );

-- Models can create their own promo codes
CREATE POLICY "Models can create promo codes"
  ON promo_codes FOR INSERT
  WITH CHECK (
    model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
    )
  );

-- Models can update their own promo codes
CREATE POLICY "Models can update own promo codes"
  ON promo_codes FOR UPDATE
  USING (
    model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
    )
  );

-- Everyone can view active promo codes (to validate them)
CREATE POLICY "Anyone can view active promo codes"
  ON promo_codes FOR SELECT
  USING (active = true);

-- Service role full access
CREATE POLICY "Service role full access to promo_codes"
  ON promo_codes FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- ================================================
-- PROMO CODE USES POLICIES
-- ================================================

-- Users can view their own promo code uses
CREATE POLICY "Users can view own promo code uses"
  ON promo_code_uses FOR SELECT
  USING (
    user_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  );

-- Models can view uses of their promo codes
CREATE POLICY "Models can view their promo code uses"
  ON promo_code_uses FOR SELECT
  USING (
    promo_code_id IN (
      SELECT id FROM promo_codes WHERE model_id IN (
        SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
      )
    )
  );

-- Service role can insert promo code uses
CREATE POLICY "Service role can create promo code uses"
  ON promo_code_uses FOR INSERT
  WITH CHECK (auth.jwt()->>'role' = 'service_role');

-- Service role full access
CREATE POLICY "Service role full access to promo_code_uses"
  ON promo_code_uses FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');

-- ================================================
-- MODEL MISSIONS POLICIES
-- ================================================

-- Models can view their own missions
CREATE POLICY "Models can view own missions"
  ON model_missions FOR SELECT
  USING (
    model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
    )
  );

-- Models can update their own mission status (mark as completed)
CREATE POLICY "Models can update own mission status"
  ON model_missions FOR UPDATE
  USING (
    model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid() AND role = 'model'
    )
  )
  WITH CHECK (
    status IN ('completed', 'cancelled')
  );

-- Service role full access (for creating missions, marking as paid, etc.)
CREATE POLICY "Service role full access to model_missions"
  ON model_missions FOR ALL
  USING (auth.jwt()->>'role' = 'service_role');
