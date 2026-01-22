-- ================================================
-- FIX: Corriger les politiques RLS (VERSION SAFE)
-- Vérifie l'existence des tables avant de créer les politiques
-- À exécuter dans le SQL Editor de Supabase
-- ================================================

-- ================================================
-- PROFILES TABLE RLS (ESSENTIEL)
-- ================================================

-- Supprimer toutes les anciennes politiques RLS sur profiles
DO $$
BEGIN
  DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
  DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
  DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
  DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
  DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
  DROP POLICY IF EXISTS "Enable update for users based on user_id" ON profiles;
  DROP POLICY IF EXISTS "Allow authenticated users to insert their own profile" ON profiles;
  DROP POLICY IF EXISTS "Allow users to view their own profile" ON profiles;
  DROP POLICY IF EXISTS "Allow users to update their own profile" ON profiles;
  DROP POLICY IF EXISTS "Allow authenticated users to view all profiles" ON profiles;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Erreur lors de la suppression des anciennes politiques profiles: %', SQLERRM;
END $$;

-- Désactiver puis réactiver RLS
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Créer les nouvelles politiques RLS pour PROFILES
CREATE POLICY "Allow authenticated users to insert their own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to view their own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Allow users to update their own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow authenticated users to view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

RAISE NOTICE '✅ Politiques RLS pour PROFILES créées avec succès !';

-- ================================================
-- EVENTS TABLE RLS (si existe)
-- ================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'events') THEN
    -- Nettoyer les anciennes politiques
    DROP POLICY IF EXISTS "Events are viewable by everyone" ON events;
    DROP POLICY IF EXISTS "Hosts can insert their own events" ON events;
    DROP POLICY IF EXISTS "Hosts can update their own events" ON events;
    DROP POLICY IF EXISTS "Allow all authenticated users to view events" ON events;
    DROP POLICY IF EXISTS "Allow authenticated users to insert events" ON events;
    DROP POLICY IF EXISTS "Allow users to update their own events" ON events;

    -- Désactiver/Réactiver RLS
    ALTER TABLE events DISABLE ROW LEVEL SECURITY;
    ALTER TABLE events ENABLE ROW LEVEL SECURITY;

    -- Créer les nouvelles politiques
    EXECUTE '
    CREATE POLICY "Allow all authenticated users to view events"
    ON events FOR SELECT
    TO authenticated
    USING (true);

    CREATE POLICY "Allow authenticated users to insert events"
    ON events FOR INSERT
    TO authenticated
    WITH CHECK (true);

    CREATE POLICY "Allow users to update their own events"
    ON events FOR UPDATE
    TO authenticated
    USING (host_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
    ';

    RAISE NOTICE '✅ Politiques RLS pour EVENTS créées avec succès !';
  ELSE
    RAISE NOTICE '⚠️ Table EVENTS n''existe pas, politiques non créées';
  END IF;
END $$;

-- ================================================
-- EVENT_INTERESTS TABLE RLS (si existe)
-- ================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'event_interests') THEN
    -- Nettoyer
    DROP POLICY IF EXISTS "Users can view their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Users can insert their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Users can update their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Users can delete their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Allow users to view their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Allow users to insert their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Allow users to update their own interests" ON event_interests;
    DROP POLICY IF EXISTS "Allow users to delete their own interests" ON event_interests;

    -- Désactiver/Réactiver RLS
    ALTER TABLE event_interests DISABLE ROW LEVEL SECURITY;
    ALTER TABLE event_interests ENABLE ROW LEVEL SECURITY;

    -- Créer les politiques
    EXECUTE '
    CREATE POLICY "Allow users to view their own interests"
    ON event_interests FOR SELECT
    TO authenticated
    USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow users to insert their own interests"
    ON event_interests FOR INSERT
    TO authenticated
    WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow users to update their own interests"
    ON event_interests FOR UPDATE
    TO authenticated
    USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow users to delete their own interests"
    ON event_interests FOR DELETE
    TO authenticated
    USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
    ';

    RAISE NOTICE '✅ Politiques RLS pour EVENT_INTERESTS créées avec succès !';
  ELSE
    RAISE NOTICE '⚠️ Table EVENT_INTERESTS n''existe pas, politiques non créées';
  END IF;
END $$;

-- ================================================
-- PROMO_CODES TABLE RLS (si existe)
-- ================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'promo_codes') THEN
    -- Nettoyer
    DROP POLICY IF EXISTS "Models can view their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Models can insert their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Models can update their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Allow models to view their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Allow models to insert their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Allow models to update their own promo codes" ON promo_codes;
    DROP POLICY IF EXISTS "Allow all authenticated users to view promo codes" ON promo_codes;

    -- Désactiver/Réactiver RLS
    ALTER TABLE promo_codes DISABLE ROW LEVEL SECURITY;
    ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;

    -- Créer les politiques
    EXECUTE '
    CREATE POLICY "Allow models to view their own promo codes"
    ON promo_codes FOR SELECT
    TO authenticated
    USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow models to insert their own promo codes"
    ON promo_codes FOR INSERT
    TO authenticated
    WITH CHECK (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow models to update their own promo codes"
    ON promo_codes FOR UPDATE
    TO authenticated
    USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow all authenticated users to view promo codes"
    ON promo_codes FOR SELECT
    TO authenticated
    USING (true);
    ';

    RAISE NOTICE '✅ Politiques RLS pour PROMO_CODES créées avec succès !';
  ELSE
    RAISE NOTICE '⚠️ Table PROMO_CODES n''existe pas, politiques non créées';
  END IF;
END $$;

-- ================================================
-- PROMO_CODE_USES TABLE RLS (si existe)
-- ================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'promo_code_uses') THEN
    -- Nettoyer
    DROP POLICY IF EXISTS "Users can view their own promo code uses" ON promo_code_uses;
    DROP POLICY IF EXISTS "Users can insert promo code uses" ON promo_code_uses;
    DROP POLICY IF EXISTS "Allow users to view their own promo code uses" ON promo_code_uses;
    DROP POLICY IF EXISTS "Allow users to insert promo code uses" ON promo_code_uses;

    -- Désactiver/Réactiver RLS
    ALTER TABLE promo_code_uses DISABLE ROW LEVEL SECURITY;
    ALTER TABLE promo_code_uses ENABLE ROW LEVEL SECURITY;

    -- Créer les politiques
    EXECUTE '
    CREATE POLICY "Allow users to view their own promo code uses"
    ON promo_code_uses FOR SELECT
    TO authenticated
    USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow users to insert promo code uses"
    ON promo_code_uses FOR INSERT
    TO authenticated
    WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
    ';

    RAISE NOTICE '✅ Politiques RLS pour PROMO_CODE_USES créées avec succès !';
  ELSE
    RAISE NOTICE '⚠️ Table PROMO_CODE_USES n''existe pas, politiques non créées';
  END IF;
END $$;

-- ================================================
-- MODEL_MISSIONS TABLE RLS (si existe)
-- ================================================

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'model_missions') THEN
    -- Nettoyer
    DROP POLICY IF EXISTS "Models can view their own missions" ON model_missions;
    DROP POLICY IF EXISTS "Models can update their own missions" ON model_missions;
    DROP POLICY IF EXISTS "Allow models to view their own missions" ON model_missions;
    DROP POLICY IF EXISTS "Allow models to update their own missions" ON model_missions;

    -- Désactiver/Réactiver RLS
    ALTER TABLE model_missions DISABLE ROW LEVEL SECURITY;
    ALTER TABLE model_missions ENABLE ROW LEVEL SECURITY;

    -- Créer les politiques
    EXECUTE '
    CREATE POLICY "Allow models to view their own missions"
    ON model_missions FOR SELECT
    TO authenticated
    USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

    CREATE POLICY "Allow models to update their own missions"
    ON model_missions FOR UPDATE
    TO authenticated
    USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));
    ';

    RAISE NOTICE '✅ Politiques RLS pour MODEL_MISSIONS créées avec succès !';
  ELSE
    RAISE NOTICE '⚠️ Table MODEL_MISSIONS n''existe pas, politiques non créées';
  END IF;
END $$;

-- ================================================
-- Message final
-- ================================================
DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '====================================';
  RAISE NOTICE '✅ Configuration RLS terminée !';
  RAISE NOTICE '====================================';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Résumé :';
  RAISE NOTICE '- PROFILES: ✅ Politiques créées';
  RAISE NOTICE '- EVENTS: Vérifier les messages ci-dessus';
  RAISE NOTICE '- EVENT_INTERESTS: Vérifier les messages ci-dessus';
  RAISE NOTICE '- PROMO_CODES: Vérifier les messages ci-dessus';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Vous pouvez maintenant tester l''inscription !';
  RAISE NOTICE '';
END $$;
