-- ================================================
-- Créer des événements de test pour Yurpass
-- À exécuter dans le SQL Editor de Supabase
-- ================================================

-- 1. Créer la table events si elle n'existe pas
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('nightclub', 'bar', 'restaurant', 'cultural', 'rooftop', 'private')),
  venue_name TEXT,
  venue_address TEXT,
  address TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Paris',
  date TIMESTAMPTZ,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ,
  max_participants INTEGER NOT NULL DEFAULT 50,
  current_participants INTEGER DEFAULT 0,
  price DECIMAL(10, 2) DEFAULT 0,
  cover_image_url TEXT,
  image_url TEXT,
  interests TEXT[],
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'cancelled', 'completed')),
  is_premium BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_dates CHECK (end_date IS NULL OR end_date > start_date),
  CONSTRAINT valid_participants CHECK (current_participants <= max_participants)
);

-- 2. Désactiver RLS temporairement pour insérer les données
ALTER TABLE events DISABLE ROW LEVEL SECURITY;

-- 3. Récupérer l'ID de ton profil (le premier profil créé)
DO $$
DECLARE
  profile_id UUID;
BEGIN
  SELECT id INTO profile_id FROM profiles LIMIT 1;

  -- Supprimer les anciens événements de test
  DELETE FROM events WHERE title LIKE '%Test%' OR description LIKE '%événement de test%';

  -- Insérer 10 événements de test variés
  INSERT INTO events (
    host_id, title, description, event_type, venue_name, venue_address, address,
    city, start_date, end_date, max_participants, current_participants, price,
    cover_image_url, interests, status, is_premium
  ) VALUES

  -- 1. Nightclub - Ce soir
  (
    profile_id,
    'Soirée Electro au Rex Club',
    'La meilleure soirée techno de Paris ! Line-up exceptionnel avec DJ internationale. Ambiance underground garantie avec sound system Funktion-One. Vestiaire et bar sur place.',
    'nightclub',
    'Rex Club',
    '5 Boulevard Poissonnière',
    '5 Boulevard Poissonnière, 75002 Paris',
    'Paris',
    NOW() + INTERVAL '6 hours',
    NOW() + INTERVAL '12 hours',
    300,
    142,
    25.00,
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=800&h=600&fit=crop',
    ARRAY['nightclub', 'techno', 'electronic'],
    'published',
    true
  ),

  -- 2. Bar - Demain soir
  (
    profile_id,
    'Afterwork Rooftop Le Perchoir',
    'Afterwork au coucher du soleil sur le rooftop le plus hype de Paris. Cocktails signatures, tapas, et vue à 360° sur la capitale. DJ set chill house.',
    'rooftop',
    'Le Perchoir',
    '14 Rue Crespin du Gast',
    '14 Rue Crespin du Gast, 75011 Paris',
    'Paris',
    NOW() + INTERVAL '1 day' + INTERVAL '19 hours',
    NOW() + INTERVAL '1 day' + INTERVAL '24 hours',
    80,
    34,
    15.00,
    'https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&h=600&fit=crop',
    ARRAY['bar', 'rooftop', 'afterwork', 'cocktails'],
    'published',
    false
  ),

  -- 3. Restaurant - Ce week-end
  (
    profile_id,
    'Brunch Parisien Chez Plume',
    'Brunch gourmand dans un cadre élégant. Menu à volonté avec produits frais et locaux. Ambiance jazz live. Réservation conseillée !',
    'restaurant',
    'Chez Plume',
    '24 Rue du Mont Thabor',
    '24 Rue du Mont Thabor, 75001 Paris',
    'Paris',
    NOW() + INTERVAL '3 days' + INTERVAL '11 hours',
    NOW() + INTERVAL '3 days' + INTERVAL '15 hours',
    60,
    28,
    35.00,
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&h=600&fit=crop',
    ARRAY['restaurant', 'brunch', 'food', 'jazz'],
    'published',
    false
  ),

  -- 4. Cultural - Expo
  (
    profile_id,
    'Vernissage Exposition d''Art Contemporain',
    'Découverte exclusive de la nouvelle exposition "Paris Underground". Rencontre avec les artistes, cocktail offert. Dress code : chic décontracté.',
    'cultural',
    'Galerie Perrotin',
    '76 Rue de Turenne',
    '76 Rue de Turenne, 75003 Paris',
    'Paris',
    NOW() + INTERVAL '5 days' + INTERVAL '18 hours',
    NOW() + INTERVAL '5 days' + INTERVAL '22 hours',
    100,
    67,
    0.00,
    'https://images.unsplash.com/photo-1531243269054-5ebf6f34081e?w=800&h=600&fit=crop',
    ARRAY['cultural', 'art', 'expo', 'vernissage'],
    'published',
    false
  ),

  -- 5. Nightclub - House Music
  (
    profile_id,
    'Paris By Night - House Session',
    'Soirée house music au Wanderlust. Les meilleurs DJs parisiens se succèdent pour une nuit inoubliable. Terrasse sur les quais de Seine.',
    'nightclub',
    'Wanderlust',
    '32 Quai d''Austerlitz',
    '32 Quai d''Austerlitz, 75013 Paris',
    'Paris',
    NOW() + INTERVAL '7 days' + INTERVAL '23 hours',
    NOW() + INTERVAL '8 days' + INTERVAL '6 hours',
    400,
    215,
    20.00,
    'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800&h=600&fit=crop',
    ARRAY['nightclub', 'house', 'electronic', 'dancing'],
    'published',
    true
  ),

  -- 6. Bar - Jazz
  (
    profile_id,
    'Jazz Night au Sunset-Sunside',
    'Concert de jazz live dans la cave mythique. Trio exceptionnel pour une soirée intimiste. Réservation obligatoire. Cuisine bistrot disponible.',
    'bar',
    'Sunset-Sunside',
    '60 Rue des Lombards',
    '60 Rue des Lombards, 75001 Paris',
    'Paris',
    NOW() + INTERVAL '2 days' + INTERVAL '20 hours',
    NOW() + INTERVAL '2 days' + INTERVAL '23 hours',
    50,
    38,
    18.00,
    'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800&h=600&fit=crop',
    ARRAY['bar', 'jazz', 'live music', 'concert'],
    'published',
    false
  ),

  -- 7. Private - VIP
  (
    profile_id,
    'Soirée Privée VIP au Buddha Bar',
    'Événement privé exclusif. Open bar premium, DJ set, carré VIP réservé. Liste fermée. Ambiance luxe et glamour. Dress code strict.',
    'private',
    'Buddha Bar',
    '8 Rue Boissy d''Anglas',
    '8 Rue Boissy d''Anglas, 75008 Paris',
    'Paris',
    NOW() + INTERVAL '4 days' + INTERVAL '22 hours',
    NOW() + INTERVAL '5 days' + INTERVAL '4 hours',
    80,
    72,
    50.00,
    'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&h=600&fit=crop',
    ARRAY['private', 'vip', 'exclusive', 'luxury'],
    'published',
    true
  ),

  -- 8. Restaurant - Gastronomie
  (
    profile_id,
    'Dîner Gastronomique 5 Services',
    'Menu dégustation 5 services par le Chef étoilé. Accord mets-vins inclus. Expérience culinaire unique dans un écrin raffiné.',
    'restaurant',
    'Le Cinq',
    '31 Avenue George V',
    '31 Avenue George V, 75008 Paris',
    'Paris',
    NOW() + INTERVAL '6 days' + INTERVAL '20 hours',
    NOW() + INTERVAL '6 days' + INTERVAL '23 hours',
    40,
    12,
    120.00,
    'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?w=800&h=600&fit=crop',
    ARRAY['restaurant', 'gastronomie', 'fine dining', 'wine'],
    'published',
    true
  ),

  -- 9. Rooftop - Pool Party
  (
    profile_id,
    'Pool Party @ Molitor',
    'Pool party d''été sur le rooftop de la piscine Molitor ! DJ, cocktails, soleil et ambiance festive. Maillot de bain recommandé.',
    'rooftop',
    'Piscine Molitor',
    '13 Rue Nungesser et Coli',
    '13 Rue Nungesser et Coli, 75016 Paris',
    'Paris',
    NOW() + INTERVAL '8 days' + INTERVAL '15 hours',
    NOW() + INTERVAL '8 days' + INTERVAL '21 hours',
    150,
    89,
    30.00,
    'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=800&h=600&fit=crop',
    ARRAY['rooftop', 'pool party', 'summer', 'party'],
    'published',
    false
  ),

  -- 10. Bar - Gratuit
  (
    profile_id,
    'Open Mic Comedy au Comedy Club',
    'Soirée stand-up gratuite ! Nouveaux talents et humoristes confirmés. Ambiance décontractée, bar et snacks disponibles. First come first served.',
    'bar',
    'The Comedy Club',
    '42 Boulevard de Bonne Nouvelle',
    '42 Boulevard de Bonne Nouvelle, 75010 Paris',
    'Paris',
    NOW() + INTERVAL '1 day' + INTERVAL '20 hours',
    NOW() + INTERVAL '1 day' + INTERVAL '22 hours',
    120,
    45,
    0.00,
    'https://images.unsplash.com/photo-1478147427282-58a87a120781?w=800&h=600&fit=crop',
    ARRAY['bar', 'comedy', 'stand-up', 'free'],
    'published',
    false
  );

  RAISE NOTICE '✅ 10 événements de test créés avec succès !';
  RAISE NOTICE 'Rafraîchis ton feed sur http://localhost:3000/feed';
END $$;
