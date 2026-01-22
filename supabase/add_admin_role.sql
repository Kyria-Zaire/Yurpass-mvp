-- Modifier la contrainte CHECK pour ajouter le rôle 'admin'
ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE profiles
ADD CONSTRAINT profiles_role_check
CHECK (role IN ('guest', 'model', 'admin'));

-- Mettre à jour la colonne role pour autoriser admin par défaut
ALTER TABLE profiles
ALTER COLUMN role SET DEFAULT 'guest';

-- Commentaire
COMMENT ON COLUMN profiles.role IS 'Role de l''utilisateur: guest (invité), model (ambassadrice), admin (administrateur)';

-- Créer une vue pour les statistiques admin
CREATE OR REPLACE VIEW admin_stats AS
SELECT
  COUNT(DISTINCT p.id) FILTER (WHERE p.role = 'guest') as total_guests,
  COUNT(DISTINCT p.id) FILTER (WHERE p.role = 'model') as total_models,
  COUNT(DISTINCT p.id) as total_users,
  COUNT(DISTINCT e.id) as total_events,
  COUNT(DISTINCT e.id) FILTER (WHERE e.status = 'published') as published_events,
  COUNT(DISTINCT ei.id) as total_interests,
  COUNT(DISTINCT pc.id) as total_promo_codes,
  COALESCE(SUM(pc.current_uses), 0) as total_code_uses,
  COUNT(DISTINCT mm.id) FILTER (WHERE mm.status = 'completed') as completed_missions,
  COALESCE(SUM(mm.reward_amount) FILTER (WHERE mm.status = 'paid'), 0) as total_paid_rewards
FROM profiles p
LEFT JOIN events e ON true
LEFT JOIN event_interests ei ON true
LEFT JOIN promo_codes pc ON true
LEFT JOIN model_missions mm ON true;

-- Permissions pour la vue admin_stats
GRANT SELECT ON admin_stats TO authenticated;

-- Note: Les vues ne supportent pas RLS directement
-- La sécurité est gérée via les RLS des tables sous-jacentes (profiles, events, etc.)
COMMENT ON VIEW admin_stats IS 'Vue des statistiques globales pour le dashboard admin';
