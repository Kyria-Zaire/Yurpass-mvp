-- ================================================
-- Yurpass MVP - Database Functions (RPC)
-- ================================================

-- ================================================
-- FUNCTION: get_sorted_events
-- Returns events sorted by match score for a user
-- ================================================
CREATE OR REPLACE FUNCTION get_sorted_events(
  user_profile_id UUID,
  page_limit INTEGER DEFAULT 10,
  page_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
  id UUID,
  host_id UUID,
  title TEXT,
  description TEXT,
  event_type TEXT,
  venue_name TEXT,
  address TEXT,
  city TEXT,
  start_date TIMESTAMPTZ,
  end_date TIMESTAMPTZ,
  max_participants INTEGER,
  current_participants INTEGER,
  price DECIMAL,
  cover_image_url TEXT,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  host_name TEXT,
  host_avatar TEXT,
  interest_count BIGINT,
  going_count BIGINT,
  score INTEGER
) AS $$
DECLARE
  user_preferences RECORD;
BEGIN
  -- Get user preferences
  SELECT
    preferred_event_types,
    budget_range,
    social_frequency
  INTO user_preferences
  FROM profiles
  WHERE profiles.id = user_profile_id;

  RETURN QUERY
  SELECT
    e.id,
    e.host_id,
    e.title,
    e.description,
    e.event_type,
    e.venue_name,
    e.address,
    e.city,
    e.start_date,
    e.end_date,
    e.max_participants,
    e.current_participants,
    e.price,
    e.cover_image_url,
    e.status,
    e.created_at,
    e.updated_at,

    -- Host info (mock for now since we removed host role)
    'Admin'::TEXT as host_name,
    NULL::TEXT as host_avatar,

    -- Interest counts
    COUNT(DISTINCT CASE WHEN ei.interest_type = 'interested' THEN ei.id END) as interest_count,
    COUNT(DISTINCT CASE WHEN ei.interest_type = 'going' THEN ei.id END) as going_count,

    -- Calculate match score (0-100)
    (
      -- Base score
      50 +

      -- Event type match (+30 if matches)
      CASE
        WHEN user_preferences.preferred_event_types IS NOT NULL
          AND e.event_type = ANY(user_preferences.preferred_event_types)
        THEN 30
        ELSE 0
      END +

      -- Budget match (+20 if matches)
      CASE
        WHEN user_preferences.budget_range = 'low' AND e.price < 30 THEN 20
        WHEN user_preferences.budget_range = 'medium' AND e.price >= 30 AND e.price < 70 THEN 20
        WHEN user_preferences.budget_range = 'high' AND e.price >= 70 AND e.price < 150 THEN 20
        WHEN user_preferences.budget_range = 'luxury' AND e.price >= 150 THEN 20
        ELSE 0
      END -

      -- Penalty for events user already passed
      CASE
        WHEN EXISTS (
          SELECT 1 FROM event_interests
          WHERE event_id = e.id
            AND user_id = user_profile_id
            AND interest_type = 'passed'
        ) THEN 100
        ELSE 0
      END
    )::INTEGER as score

  FROM events e
  LEFT JOIN event_interests ei ON e.id = ei.event_id
  WHERE
    e.status = 'published'
    AND e.start_date > NOW()
    -- Don't show events user already interacted with
    AND e.id NOT IN (
      SELECT event_id FROM event_interests
      WHERE user_id = user_profile_id
        AND interest_type IN ('interested', 'going')
    )
  GROUP BY e.id
  ORDER BY score DESC, e.start_date ASC
  LIMIT page_limit
  OFFSET page_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ================================================
-- FUNCTION: validate_and_use_promo_code
-- Validates and applies a promo code
-- ================================================
CREATE OR REPLACE FUNCTION validate_and_use_promo_code(
  p_code TEXT,
  p_user_id UUID,
  p_event_id UUID,
  p_original_price DECIMAL
)
RETURNS TABLE (
  valid BOOLEAN,
  discount_amount DECIMAL,
  final_price DECIMAL,
  message TEXT,
  promo_code_id UUID
) AS $$
DECLARE
  v_promo RECORD;
  v_discount DECIMAL;
  v_final_price DECIMAL;
  v_commission DECIMAL;
BEGIN
  -- Find the promo code
  SELECT * INTO v_promo
  FROM promo_codes
  WHERE code = p_code
    AND active = true
    AND (valid_from IS NULL OR valid_from <= NOW())
    AND (valid_until IS NULL OR valid_until >= NOW())
  LIMIT 1;

  -- Check if promo code exists
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, 0::DECIMAL, p_original_price, 'Code promo invalide ou expiré'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Check max uses
  IF v_promo.max_uses IS NOT NULL AND v_promo.current_uses >= v_promo.max_uses THEN
    RETURN QUERY SELECT false, 0::DECIMAL, p_original_price, 'Code promo épuisé'::TEXT, NULL::UUID;
    RETURN;
  END IF;

  -- Calculate discount
  IF v_promo.discount_type = 'percentage' THEN
    v_discount := p_original_price * (v_promo.discount_value / 100);
  ELSE
    v_discount := v_promo.discount_value;
  END IF;

  -- Ensure discount doesn't exceed price
  v_discount := LEAST(v_discount, p_original_price);
  v_final_price := p_original_price - v_discount;

  -- Calculate commission for model
  SELECT model_commission_rate INTO v_commission
  FROM profiles
  WHERE id = v_promo.model_id;

  v_commission := v_discount * (v_commission / 100.0);

  -- Record the use
  INSERT INTO promo_code_uses (
    promo_code_id,
    user_id,
    event_id,
    discount_amount,
    commission_amount
  ) VALUES (
    v_promo.id,
    p_user_id,
    p_event_id,
    v_discount,
    v_commission
  );

  -- Update promo code uses count
  UPDATE promo_codes
  SET current_uses = current_uses + 1
  WHERE id = v_promo.id;

  -- Update model earnings
  UPDATE profiles
  SET model_earnings = model_earnings + v_commission
  WHERE id = v_promo.model_id;

  RETURN QUERY SELECT
    true,
    v_discount,
    v_final_price,
    'Code promo appliqué avec succès!'::TEXT,
    v_promo.id;
END;
$$ LANGUAGE plpgsql;

-- ================================================
-- FUNCTION: update_model_level
-- Updates model level based on earnings
-- ================================================
CREATE OR REPLACE FUNCTION update_model_level()
RETURNS TRIGGER AS $$
BEGIN
  -- Update level based on earnings
  IF NEW.model_earnings >= 5000 THEN
    NEW.model_level := 'icon';
    NEW.model_commission_rate := 30;
  ELSIF NEW.model_earnings >= 2000 THEN
    NEW.model_level := 'influencer';
    NEW.model_commission_rate := 25;
  ELSIF NEW.model_earnings >= 500 THEN
    NEW.model_level := 'rising_star';
    NEW.model_commission_rate := 20;
  ELSE
    NEW.model_level := 'rookie';
    NEW.model_commission_rate := 15;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_model_level
  BEFORE UPDATE OF model_earnings ON profiles
  FOR EACH ROW
  WHEN (NEW.role = 'model' AND NEW.model_earnings != OLD.model_earnings)
  EXECUTE FUNCTION update_model_level();

-- ================================================
-- FUNCTION: update_event_participants
-- Updates event participant count
-- ================================================
CREATE OR REPLACE FUNCTION update_event_participants()
RETURNS TRIGGER AS $$
BEGIN
  -- When interest type changes to 'going'
  IF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') AND NEW.interest_type = 'going' THEN
    UPDATE events
    SET current_participants = current_participants + 1
    WHERE id = NEW.event_id
      AND current_participants < max_participants;
  END IF;

  -- When interest type changes from 'going' to something else
  IF TG_OP = 'UPDATE' AND OLD.interest_type = 'going' AND NEW.interest_type != 'going' THEN
    UPDATE events
    SET current_participants = GREATEST(0, current_participants - 1)
    WHERE id = OLD.event_id;
  END IF;

  -- When a 'going' interest is deleted
  IF TG_OP = 'DELETE' AND OLD.interest_type = 'going' THEN
    UPDATE events
    SET current_participants = GREATEST(0, current_participants - 1)
    WHERE id = OLD.event_id;

    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_event_participants
  AFTER INSERT OR UPDATE OR DELETE ON event_interests
  FOR EACH ROW
  EXECUTE FUNCTION update_event_participants();

-- ================================================
-- FUNCTION: get_model_stats
-- Get comprehensive stats for a model
-- ================================================
CREATE OR REPLACE FUNCTION get_model_stats(p_model_id UUID)
RETURNS TABLE (
  total_promo_codes BIGINT,
  active_promo_codes BIGINT,
  total_uses BIGINT,
  total_earnings DECIMAL,
  month_earnings DECIMAL,
  total_missions BIGINT,
  completed_missions BIGINT,
  pending_missions BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    -- Promo codes
    COUNT(DISTINCT pc.id) as total_promo_codes,
    COUNT(DISTINCT CASE WHEN pc.active THEN pc.id END) as active_promo_codes,
    COALESCE(SUM(pc.current_uses), 0)::BIGINT as total_uses,

    -- Earnings
    COALESCE(p.model_earnings, 0) as total_earnings,
    COALESCE(
      (SELECT SUM(commission_amount)
       FROM promo_code_uses pcu
       INNER JOIN promo_codes pc2 ON pcu.promo_code_id = pc2.id
       WHERE pc2.model_id = p_model_id
         AND pcu.used_at >= DATE_TRUNC('month', NOW())
      ), 0
    ) as month_earnings,

    -- Missions
    COUNT(DISTINCT mm.id) as total_missions,
    COUNT(DISTINCT CASE WHEN mm.status = 'completed' OR mm.status = 'paid' THEN mm.id END) as completed_missions,
    COUNT(DISTINCT CASE WHEN mm.status = 'pending' OR mm.status = 'confirmed' THEN mm.id END) as pending_missions

  FROM profiles p
  LEFT JOIN promo_codes pc ON p.id = pc.model_id
  LEFT JOIN model_missions mm ON p.id = mm.model_id
  WHERE p.id = p_model_id
  GROUP BY p.id, p.model_earnings;
END;
$$ LANGUAGE plpgsql STABLE;
