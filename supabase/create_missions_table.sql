-- Création de la table model_missions pour les missions des ambassadrices
CREATE TABLE IF NOT EXISTS model_missions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  reward_amount DECIMAL(10, 2) NOT NULL CHECK (reward_amount > 0),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'completed', 'paid', 'cancelled')),
  mission_date TIMESTAMPTZ NOT NULL,
  completed_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_model_missions_model_id ON model_missions(model_id);
CREATE INDEX IF NOT EXISTS idx_model_missions_event_id ON model_missions(event_id);
CREATE INDEX IF NOT EXISTS idx_model_missions_status ON model_missions(status);
CREATE INDEX IF NOT EXISTS idx_model_missions_date ON model_missions(mission_date);

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_model_missions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at
DROP TRIGGER IF EXISTS model_missions_updated_at ON model_missions;
CREATE TRIGGER model_missions_updated_at
  BEFORE UPDATE ON model_missions
  FOR EACH ROW
  EXECUTE FUNCTION update_model_missions_updated_at();

-- RLS (Row Level Security) policies
ALTER TABLE model_missions ENABLE ROW LEVEL SECURITY;

-- Les ambassadrices peuvent voir leurs propres missions
CREATE POLICY "Models can view their own missions"
  ON model_missions FOR SELECT
  TO authenticated
  USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Les ambassadrices peuvent modifier leurs propres missions
CREATE POLICY "Models can update their own missions"
  ON model_missions FOR UPDATE
  TO authenticated
  USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Commentaire pour documentation
COMMENT ON TABLE model_missions IS 'Missions assignées aux ambassadrices pour promouvoir des événements';

-- Insertion de quelques missions de test
INSERT INTO model_missions (model_id, event_id, title, description, reward_amount, status, mission_date)
SELECT
  p.id,
  NULL,
  'Partage 3 événements sur Instagram',
  'Partage au moins 3 événements de cette semaine sur ton compte Instagram avec le hashtag #Yurpass et identifie-nous @yurpass',
  15.00,
  'pending',
  NOW() + INTERVAL '2 days'
FROM profiles p
WHERE p.role = 'model'
LIMIT 1;

INSERT INTO model_missions (model_id, event_id, title, description, reward_amount, status, mission_date)
SELECT
  p.id,
  NULL,
  'Crée 5 codes promos uniques',
  'Crée 5 codes promos différents pour promouvoir les événements auprès de ta communauté',
  10.00,
  'pending',
  NOW() + INTERVAL '3 days'
FROM profiles p
WHERE p.role = 'model'
LIMIT 1;

INSERT INTO model_missions (model_id, event_id, title, description, reward_amount, status, mission_date)
SELECT
  p.id,
  NULL,
  'Génère 10 réservations avec tes codes',
  'Atteins 10 réservations confirmées en utilisant tes codes promos personnalisés',
  50.00,
  'pending',
  NOW() + INTERVAL '7 days'
FROM profiles p
WHERE p.role = 'model'
LIMIT 1;

INSERT INTO model_missions (model_id, event_id, title, description, reward_amount, status, mission_date)
SELECT
  p.id,
  e.id,
  'Promeut l''événement "' || e.title || '"',
  'Crée du contenu (stories, posts, reels) pour promouvoir cet événement exclusif auprès de ta communauté',
  30.00,
  'pending',
  e.start_date - INTERVAL '2 days'
FROM profiles p
CROSS JOIN LATERAL (
  SELECT * FROM events
  WHERE status = 'published'
  AND start_date > NOW()
  ORDER BY start_date ASC
  LIMIT 1
) e
WHERE p.role = 'model'
LIMIT 1;

INSERT INTO model_missions (model_id, event_id, title, description, reward_amount, status, mission_date)
SELECT
  p.id,
  NULL,
  'Complète ton profil ambassadrice',
  'Ajoute une photo de profil, une bio complète et tes liens réseaux sociaux pour maximiser ton impact',
  5.00,
  'pending',
  NOW() + INTERVAL '1 day'
FROM profiles p
WHERE p.role = 'model'
LIMIT 1;
