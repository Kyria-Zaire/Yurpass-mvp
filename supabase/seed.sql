-- ================================================
-- Yurpass MVP - Seed Data (Test Data)
-- ================================================
-- Run this script in Supabase SQL Editor to create test data

-- ================================================
-- TEST EVENTS
-- ================================================

-- Create a temporary host_id for events (since we removed the host role)
DO $$
DECLARE
  test_host_id UUID := uuid_generate_v4();
BEGIN

-- Rooftop Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  end_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Soirée Rooftop Sunset 🌇',
  'Rejoins-nous pour une soirée exceptionnelle avec vue panoramique sur Paris. DJ sets, cocktails signatures, et ambiance lounge garantis!',
  'rooftop',
  'Le Perchoir Marais',
  '33 Rue de la Verrerie, 75004 Paris',
  'Paris',
  NOW() + INTERVAL '3 days' + TIME '20:00:00',
  NOW() + INTERVAL '3 days' + TIME '02:00:00',
  120,
  35.00,
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=600&fit=crop',
  'published'
);

-- Nightclub Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Electronic Night 🎵',
  'Les meilleurs DJs internationaux pour une nuit électro inoubliable. Techno, House, et Deep House au programme.',
  'nightclub',
  'Le Rex Club',
  '5 Boulevard Poissonnière, 75002 Paris',
  'Paris',
  NOW() + INTERVAL '5 days' + TIME '23:00:00',
  300,
  25.00,
  'https://images.unsplash.com/photo-1571266028243-d220c88a3507?w=800&h=600&fit=crop',
  'published'
);

-- Bar Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Afterwork Cocktails 🍹',
  'Détends-toi après une longue semaine avec nos cocktails artisanaux et une ambiance jazzy.',
  'bar',
  'Candelaria',
  '52 Rue de Saintonge, 75003 Paris',
  'Paris',
  NOW() + INTERVAL '2 days' + TIME '19:00:00',
  80,
  15.00,
  'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?w=800&h=600&fit=crop',
  'published'
);

-- Restaurant Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Brunch Gourmand 🥐',
  'Un brunch exceptionnel avec des produits frais et locaux. Menu à volonté avec champagne.',
  'restaurant',
  'Breakfast in America',
  '17 Rue des Écoles, 75005 Paris',
  'Paris',
  NOW() + INTERVAL '1 days' + TIME '11:00:00',
  50,
  42.00,
  'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=600&fit=crop',
  'published'
);

-- Cultural Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Exposition Art Moderne 🎨',
  'Découvre les nouvelles tendances de l''art contemporain avec une visite guidée exclusive.',
  'cultural',
  'Palais de Tokyo',
  '13 Avenue du Président Wilson, 75116 Paris',
  'Paris',
  NOW() + INTERVAL '7 days' + TIME '18:00:00',
  40,
  18.00,
  'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?w=800&h=600&fit=crop',
  'published'
);

-- Private Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Soirée Privée VIP 💎',
  'Événement exclusif dans un loft parisien. Dress code chic obligatoire.',
  'private',
  'Loft Privé Marais',
  'Marais, 75003 Paris',
  'Paris',
  NOW() + INTERVAL '10 days' + TIME '21:00:00',
  30,
  80.00,
  'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=800&h=600&fit=crop',
  'published'
);

-- Free Event (Nightclub)
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Open Party 🎉',
  'Soirée gratuite pour célébrer l''ouverture! Liste fermée, inscription obligatoire.',
  'nightclub',
  'Wanderlust',
  'Quai d''Austerlitz, 75013 Paris',
  'Paris',
  NOW() + INTERVAL '4 days' + TIME '22:00:00',
  200,
  0.00,
  'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=800&h=600&fit=crop',
  'published'
);

-- Luxury Event
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  venue_name,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  test_host_id,
  'Gala Premium Champagne 🥂',
  'Soirée de luxe avec champagne Moët & Chandon à volonté et showcooking de chefs étoilés.',
  'rooftop',
  'Peninsula Paris Rooftop',
  '19 Avenue Kléber, 75116 Paris',
  'Paris',
  NOW() + INTERVAL '14 days' + TIME '19:30:00',
  60,
  180.00,
  'https://images.unsplash.com/photo-1519167758481-83f29da8c43f?w=800&h=600&fit=crop',
  'published'
);

END $$;

-- ================================================
-- SUCCESS MESSAGE
-- ================================================
DO $$
BEGIN
  RAISE NOTICE '✅ Seed data inserted successfully!';
  RAISE NOTICE '📊 Created 8 test events';
  RAISE NOTICE '';
  RAISE NOTICE '🎯 Next steps:';
  RAISE NOTICE '  1. Create a test user account via your app';
  RAISE NOTICE '  2. Start swiping on events!';
  RAISE NOTICE '  3. Test promo code creation if you are a model';
END $$;
