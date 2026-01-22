-- ================================================
-- FIX: Corriger les politiques RLS pour permettre l'inscription
-- À exécuter dans le SQL Editor de Supabase
-- ================================================

-- 1. Supprimer toutes les anciennes politiques RLS sur profiles
DROP POLICY IF EXISTS "Users can view their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone" ON profiles;
DROP POLICY IF EXISTS "Enable read access for all users" ON profiles;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON profiles;
DROP POLICY IF EXISTS "Enable update for users based on user_id" ON profiles;

-- 2. Désactiver RLS temporairement pour nettoyer
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;

-- 3. Réactiver RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 4. Créer les nouvelles politiques RLS (CORRECTES)

-- Politique INSERT : Permettre aux utilisateurs authentifiés de créer leur propre profil
CREATE POLICY "Allow authenticated users to insert their own profile"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Politique SELECT : Les utilisateurs peuvent voir leur propre profil
CREATE POLICY "Allow users to view their own profile"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Politique UPDATE : Les utilisateurs peuvent mettre à jour leur propre profil
CREATE POLICY "Allow users to update their own profile"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Politique SELECT PUBLIC : Tous les utilisateurs authentifiés peuvent voir les profils publics (pour le feed, etc.)
CREATE POLICY "Allow authenticated users to view all profiles"
ON profiles FOR SELECT
TO authenticated
USING (true);

-- ================================================
-- EVENT_INTERESTS TABLE RLS
-- ================================================

-- Nettoyer les anciennes politiques
DROP POLICY IF EXISTS "Users can view their own interests" ON event_interests;
DROP POLICY IF EXISTS "Users can insert their own interests" ON event_interests;
DROP POLICY IF EXISTS "Users can update their own interests" ON event_interests;
DROP POLICY IF EXISTS "Users can delete their own interests" ON event_interests;

-- Désactiver/Réactiver RLS
ALTER TABLE event_interests DISABLE ROW LEVEL SECURITY;
ALTER TABLE event_interests ENABLE ROW LEVEL SECURITY;

-- Créer les politiques correctes pour event_interests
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

-- ================================================
-- EVENTS TABLE RLS
-- ================================================

-- Nettoyer
DROP POLICY IF EXISTS "Events are viewable by everyone" ON events;
DROP POLICY IF EXISTS "Hosts can insert their own events" ON events;
DROP POLICY IF EXISTS "Hosts can update their own events" ON events;

-- Désactiver/Réactiver RLS
ALTER TABLE events DISABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- Politiques pour events (tous les utilisateurs authentifiés peuvent voir)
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

-- ================================================
-- PROMO_CODES TABLE RLS
-- ================================================

-- Nettoyer
DROP POLICY IF EXISTS "Models can view their own promo codes" ON promo_codes;
DROP POLICY IF EXISTS "Models can insert their own promo codes" ON promo_codes;
DROP POLICY IF EXISTS "Models can update their own promo codes" ON promo_codes;

-- Désactiver/Réactiver RLS
ALTER TABLE promo_codes DISABLE ROW LEVEL SECURITY;
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;

-- Politiques pour promo_codes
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

-- Permettre à tous les utilisateurs de LIRE les codes (pour validation)
CREATE POLICY "Allow all authenticated users to view promo codes"
ON promo_codes FOR SELECT
TO authenticated
USING (true);

-- ================================================
-- PROMO_CODE_USES TABLE RLS
-- ================================================

-- Nettoyer
DROP POLICY IF EXISTS "Users can view their own promo code uses" ON promo_code_uses;
DROP POLICY IF EXISTS "Users can insert promo code uses" ON promo_code_uses;

-- Désactiver/Réactiver RLS
ALTER TABLE promo_code_uses DISABLE ROW LEVEL SECURITY;
ALTER TABLE promo_code_uses ENABLE ROW LEVEL SECURITY;

-- Politiques pour promo_code_uses
CREATE POLICY "Allow users to view their own promo code uses"
ON promo_code_uses FOR SELECT
TO authenticated
USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

CREATE POLICY "Allow users to insert promo code uses"
ON promo_code_uses FOR INSERT
TO authenticated
WITH CHECK (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- ================================================
-- MODEL_MISSIONS TABLE RLS
-- ================================================

-- Nettoyer
DROP POLICY IF EXISTS "Models can view their own missions" ON model_missions;
DROP POLICY IF EXISTS "Models can insert their own missions" ON model_missions;
DROP POLICY IF EXISTS "Models can update their own missions" ON model_missions;

-- Désactiver/Réactiver RLS (si la table existe)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'model_missions') THEN
    ALTER TABLE model_missions DISABLE ROW LEVEL SECURITY;
    ALTER TABLE model_missions ENABLE ROW LEVEL SECURITY;
  END IF;
END $$;

-- Politiques pour model_missions
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'model_missions') THEN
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
  END IF;
END $$;

-- ================================================
-- Message final
-- ================================================
DO $$
BEGIN
  RAISE NOTICE '✅ Politiques RLS mises à jour avec succès !';
  RAISE NOTICE 'Vous pouvez maintenant créer votre compte.';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Résumé des politiques :';
  RAISE NOTICE '- PROFILES: Insert/Select/Update autorisés pour son propre profil';
  RAISE NOTICE '- EVENTS: Lecture pour tous, modification pour créateur';
  RAISE NOTICE '- EVENT_INTERESTS: CRUD complet pour ses propres likes';
  RAISE NOTICE '- PROMO_CODES: CRUD pour models, lecture pour tous';
  RAISE NOTICE '- PROMO_CODE_USES: Insert/Select pour soi-même';
  RAISE NOTICE '- MODEL_MISSIONS: Select/Update pour ses propres missions';
END $$;
