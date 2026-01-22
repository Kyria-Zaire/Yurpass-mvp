-- Création de la table promo_codes pour les codes promos des ambassadrices
CREATE TABLE IF NOT EXISTS promo_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  model_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10, 2) NOT NULL CHECK (discount_value > 0),
  max_uses INTEGER CHECK (max_uses > 0),
  current_uses INTEGER NOT NULL DEFAULT 0 CHECK (current_uses >= 0),
  active BOOLEAN NOT NULL DEFAULT true,
  valid_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_promo_codes_model_id ON promo_codes(model_id);
CREATE INDEX IF NOT EXISTS idx_promo_codes_code ON promo_codes(code);
CREATE INDEX IF NOT EXISTS idx_promo_codes_active ON promo_codes(active);

-- Fonction pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_promo_codes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger pour mettre à jour updated_at
DROP TRIGGER IF EXISTS promo_codes_updated_at ON promo_codes;
CREATE TRIGGER promo_codes_updated_at
  BEFORE UPDATE ON promo_codes
  FOR EACH ROW
  EXECUTE FUNCTION update_promo_codes_updated_at();

-- RLS (Row Level Security) policies
ALTER TABLE promo_codes ENABLE ROW LEVEL SECURITY;

-- Les ambassadrices peuvent voir leurs propres codes
CREATE POLICY "Models can view their own promo codes"
  ON promo_codes FOR SELECT
  TO authenticated
  USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Les ambassadrices peuvent créer leurs propres codes
CREATE POLICY "Models can create their own promo codes"
  ON promo_codes FOR INSERT
  TO authenticated
  WITH CHECK (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Les ambassadrices peuvent modifier leurs propres codes
CREATE POLICY "Models can update their own promo codes"
  ON promo_codes FOR UPDATE
  TO authenticated
  USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Les ambassadrices peuvent supprimer leurs propres codes
CREATE POLICY "Models can delete their own promo codes"
  ON promo_codes FOR DELETE
  TO authenticated
  USING (model_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Tout le monde peut lire les codes actifs (pour validation lors de réservation)
CREATE POLICY "Anyone can view active promo codes"
  ON promo_codes FOR SELECT
  TO public
  USING (active = true);

-- Table pour suivre l'utilisation des codes promos
CREATE TABLE IF NOT EXISTS promo_code_uses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  promo_code_id UUID NOT NULL REFERENCES promo_codes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  discount_applied DECIMAL(10, 2) NOT NULL,
  order_total DECIMAL(10, 2) NOT NULL,
  commission_earned DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(promo_code_id, user_id, event_id)
);

-- Index pour promo_code_uses
CREATE INDEX IF NOT EXISTS idx_promo_code_uses_code_id ON promo_code_uses(promo_code_id);
CREATE INDEX IF NOT EXISTS idx_promo_code_uses_user_id ON promo_code_uses(user_id);
CREATE INDEX IF NOT EXISTS idx_promo_code_uses_event_id ON promo_code_uses(event_id);

-- RLS pour promo_code_uses
ALTER TABLE promo_code_uses ENABLE ROW LEVEL SECURITY;

-- Les utilisateurs peuvent voir leurs propres utilisations
CREATE POLICY "Users can view their own promo code uses"
  ON promo_code_uses FOR SELECT
  TO authenticated
  USING (user_id IN (SELECT id FROM profiles WHERE user_id = auth.uid()));

-- Les ambassadrices peuvent voir les utilisations de leurs codes
CREATE POLICY "Models can view uses of their promo codes"
  ON promo_code_uses FOR SELECT
  TO authenticated
  USING (promo_code_id IN (
    SELECT id FROM promo_codes WHERE model_id IN (
      SELECT id FROM profiles WHERE user_id = auth.uid()
    )
  ));

-- Commentaires pour documentation
COMMENT ON TABLE promo_codes IS 'Codes promo créés par les ambassadrices pour promouvoir les événements';
COMMENT ON TABLE promo_code_uses IS 'Historique des utilisations de codes promo';
