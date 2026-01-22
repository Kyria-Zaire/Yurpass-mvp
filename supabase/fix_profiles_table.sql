-- ================================================
-- FIX: Ajouter les colonnes manquantes à la table profiles
-- À exécuter dans le SQL Editor de Supabase
-- ================================================

-- Ajouter la colonne 'role' si elle n'existe pas
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role TEXT NOT NULL DEFAULT 'guest' CHECK (role IN ('guest', 'model'));
    RAISE NOTICE 'Colonne role ajoutée';
  ELSE
    RAISE NOTICE 'Colonne role existe déjà';
  END IF;
END $$;

-- Ajouter les autres colonnes essentielles si manquantes
DO $$
BEGIN
  -- status
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'status') THEN
    ALTER TABLE profiles ADD COLUMN status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'pending_verification', 'suspended'));
    RAISE NOTICE 'Colonne status ajoutée';
  END IF;

  -- subscription_plan
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'subscription_plan') THEN
    ALTER TABLE profiles ADD COLUMN subscription_plan TEXT DEFAULT 'free' CHECK (subscription_plan IN ('free', 'premium', 'vip', 'basic'));
    RAISE NOTICE 'Colonne subscription_plan ajoutée';
  END IF;

  -- subscription_expires_at
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'subscription_expires_at') THEN
    ALTER TABLE profiles ADD COLUMN subscription_expires_at TIMESTAMPTZ;
    RAISE NOTICE 'Colonne subscription_expires_at ajoutée';
  END IF;

  -- preferred_event_types (Guest)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'preferred_event_types') THEN
    ALTER TABLE profiles ADD COLUMN preferred_event_types TEXT[];
    RAISE NOTICE 'Colonne preferred_event_types ajoutée';
  END IF;

  -- budget_range (Guest)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'budget_range') THEN
    ALTER TABLE profiles ADD COLUMN budget_range TEXT CHECK (budget_range IN ('low', 'medium', 'high', 'luxury'));
    RAISE NOTICE 'Colonne budget_range ajoutée';
  END IF;

  -- social_frequency (Guest)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'social_frequency') THEN
    ALTER TABLE profiles ADD COLUMN social_frequency TEXT CHECK (social_frequency IN ('rare', 'regular', 'frequent'));
    RAISE NOTICE 'Colonne social_frequency ajoutée';
  END IF;

  -- xp_points (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'xp_points') THEN
    ALTER TABLE profiles ADD COLUMN xp_points INTEGER DEFAULT 0;
    RAISE NOTICE 'Colonne xp_points ajoutée';
  END IF;

  -- level (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'level') THEN
    ALTER TABLE profiles ADD COLUMN level INTEGER DEFAULT 1;
    RAISE NOTICE 'Colonne level ajoutée';
  END IF;

  -- streak_days (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'streak_days') THEN
    ALTER TABLE profiles ADD COLUMN streak_days INTEGER DEFAULT 0;
    RAISE NOTICE 'Colonne streak_days ajoutée';
  END IF;

  -- badges (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'badges') THEN
    ALTER TABLE profiles ADD COLUMN badges TEXT[] DEFAULT '{}';
    RAISE NOTICE 'Colonne badges ajoutée';
  END IF;

  -- events_attended (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'events_attended') THEN
    ALTER TABLE profiles ADD COLUMN events_attended INTEGER DEFAULT 0;
    RAISE NOTICE 'Colonne events_attended ajoutée';
  END IF;

  -- events_created (Gamification)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'events_created') THEN
    ALTER TABLE profiles ADD COLUMN events_created INTEGER DEFAULT 0;
    RAISE NOTICE 'Colonne events_created ajoutée';
  END IF;

  -- model_level (Model)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'model_level') THEN
    ALTER TABLE profiles ADD COLUMN model_level TEXT CHECK (model_level IN ('rookie', 'rising_star', 'influencer', 'icon'));
    RAISE NOTICE 'Colonne model_level ajoutée';
  END IF;

  -- model_earnings (Model)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'model_earnings') THEN
    ALTER TABLE profiles ADD COLUMN model_earnings DECIMAL(10, 2) DEFAULT 0;
    RAISE NOTICE 'Colonne model_earnings ajoutée';
  END IF;

  -- model_commission_rate (Model)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'model_commission_rate') THEN
    ALTER TABLE profiles ADD COLUMN model_commission_rate INTEGER DEFAULT 15;
    RAISE NOTICE 'Colonne model_commission_rate ajoutée';
  END IF;

  -- social_media_links (Model)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'social_media_links') THEN
    ALTER TABLE profiles ADD COLUMN social_media_links JSONB;
    RAISE NOTICE 'Colonne social_media_links ajoutée';
  END IF;

  -- updated_at
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'updated_at') THEN
    ALTER TABLE profiles ADD COLUMN updated_at TIMESTAMPTZ DEFAULT NOW();
    RAISE NOTICE 'Colonne updated_at ajoutée';
  END IF;
END $$;

-- Mettre à jour l'utilisateur existant avec le rôle 'guest'
UPDATE profiles SET role = 'guest' WHERE role IS NULL;

-- Créer l'index sur la colonne role
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);

-- Message final
DO $$
BEGIN
  RAISE NOTICE '✅ Table profiles mise à jour avec succès !';
  RAISE NOTICE 'Vous pouvez maintenant vous réinscrire.';
END $$;
