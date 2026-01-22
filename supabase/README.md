# Yurpass Backend - Supabase

Ce dossier contient tout le backend du projet Yurpass MVP : migrations SQL, fonctions RPC, et Edge Functions.

## 📁 Structure

```
supabase/
├── migrations/              # Migrations SQL pour la base de données
│   ├── 001_initial_schema.sql
│   ├── 002_rls_policies.sql
│   └── 003_functions.sql
├── functions/              # Edge Functions (Deno)
│   ├── like-event/
│   ├── validate-promo-code/
│   └── create-promo-code/
└── README.md
```

---

## 🗄️ Migrations SQL

### 001_initial_schema.sql
Crée toutes les tables de base :
- **profiles** : Profils utilisateurs (guests et models)
- **events** : Événements
- **event_interests** : Interactions (likes/going/maybe/passed)
- **promo_codes** : Codes promo des modèles
- **promo_code_uses** : Utilisation des codes promo
- **model_missions** : Missions assignées aux modèles

### 002_rls_policies.sql
Configure les Row Level Security (RLS) policies pour sécuriser l'accès aux données :
- Utilisateurs voient uniquement leurs propres données
- Modèles gèrent leurs propres codes promo
- Les événements publiés sont visibles par tous
- Service role a accès complet

### 003_functions.sql
Fonctions PostgreSQL/RPC :

#### `get_sorted_events(user_profile_id, page_limit, page_offset)`
Retourne les événements triés par score de matching (0-100) basé sur :
- Types d'événements préférés (+30 points)
- Budget range (+20 points)
- Exclusion des événements déjà vus/passés

**Exemple d'appel :**
```typescript
const { data } = await supabase.rpc('get_sorted_events', {
  user_profile_id: profile.id,
  page_limit: 10,
  page_offset: 0
})
```

#### `validate_and_use_promo_code(p_code, p_user_id, p_event_id, p_original_price)`
Valide et applique un code promo :
- Vérifie la validité et l'expiration
- Calcule la réduction
- Enregistre l'utilisation
- Met à jour les gains du modèle

**Retourne :**
```typescript
{
  valid: boolean
  discount_amount: number
  final_price: number
  message: string
  promo_code_id: string
}
```

#### `get_model_stats(p_model_id)`
Retourne les statistiques d'un modèle :
- Nombre de codes promo (total/actifs)
- Utilisations totales
- Gains (total/mois)
- Missions (total/complétées/en attente)

#### Triggers automatiques
- **update_model_level** : Met à jour automatiquement le niveau du modèle selon ses gains
  - Rookie: 0-499€ → 15% commission
  - Rising Star: 500-1999€ → 20% commission
  - Influencer: 2000-4999€ → 25% commission
  - Icon: 5000€+ → 30% commission

- **update_event_participants** : Met à jour le compteur de participants automatiquement

---

## ⚡ Edge Functions

### like-event
Enregistre l'intérêt d'un utilisateur pour un événement.

**Endpoint :** `POST /functions/v1/like-event`

**Body :**
```json
{
  "event_id": "uuid"
}
```

**Headers :**
```
Authorization: Bearer <user_token>
```

**Réponse :**
```json
{
  "success": true,
  "message": "Interest recorded"
}
```

**Utilisation dans le code :**
```typescript
const { data, error } = await supabase.functions.invoke('like-event', {
  body: { event_id: eventId }
})
```

---

### validate-promo-code
Valide et applique un code promo.

**Endpoint :** `POST /functions/v1/validate-promo-code`

**Body :**
```json
{
  "code": "PROMO10",
  "event_id": "uuid",
  "original_price": 50.00
}
```

**Headers :**
```
Authorization: Bearer <user_token>
```

**Réponse (succès) :**
```json
{
  "valid": true,
  "discount_amount": 5.00,
  "final_price": 45.00,
  "message": "Code promo appliqué avec succès!",
  "promo_code_id": "uuid"
}
```

**Réponse (échec) :**
```json
{
  "valid": false,
  "message": "Code promo invalide ou expiré"
}
```

**Utilisation dans le code :**
```typescript
const { data, error } = await supabase.functions.invoke('validate-promo-code', {
  body: {
    code: 'PROMO10',
    event_id: eventId,
    original_price: 50.00
  }
})
```

---

### create-promo-code
Crée un nouveau code promo (réservé aux modèles).

**Endpoint :** `POST /functions/v1/create-promo-code`

**Body :**
```json
{
  "code": "MARIA10",
  "discount_type": "percentage",
  "discount_value": 10,
  "max_uses": 100,
  "valid_from": "2024-01-01T00:00:00Z",
  "valid_until": "2024-12-31T23:59:59Z"
}
```

**Headers :**
```
Authorization: Bearer <user_token>
```

**Réponse :**
```json
{
  "success": true,
  "promo_code": {
    "id": "uuid",
    "code": "MARIA10",
    "model_id": "uuid",
    "discount_type": "percentage",
    "discount_value": 10,
    ...
  },
  "message": "Code promo créé avec succès!"
}
```

**Utilisation dans le code :**
```typescript
const { data, error } = await supabase.functions.invoke('create-promo-code', {
  body: {
    code: 'MARIA10',
    discount_type: 'percentage',
    discount_value: 10,
    max_uses: 100
  }
})
```

---

## 🚀 Déploiement

### 1. Installer Supabase CLI
```bash
npm install -g supabase
```

### 2. Login
```bash
supabase login
```

### 3. Lier votre projet
```bash
supabase link --project-ref <your-project-ref>
```

### 4. Appliquer les migrations
```bash
supabase db push
```

### 5. Déployer les Edge Functions
```bash
# Déployer toutes les fonctions
supabase functions deploy like-event
supabase functions deploy validate-promo-code
supabase functions deploy create-promo-code
```

---

## 🧪 Tests locaux

### Démarrer Supabase en local
```bash
supabase start
```

### Tester une Edge Function
```bash
supabase functions serve like-event --env-file ./supabase/.env.local
```

### Appeler la fonction
```bash
curl -i --location --request POST 'http://localhost:54321/functions/v1/like-event' \
  --header 'Authorization: Bearer YOUR_ANON_KEY' \
  --header 'Content-Type: application/json' \
  --data '{"event_id":"uuid-here"}'
```

---

## 🔒 Sécurité

### RLS Activé sur toutes les tables
- ✅ profiles
- ✅ events
- ✅ event_interests
- ✅ promo_codes
- ✅ promo_code_uses
- ✅ model_missions

### Policies principales
- **Users** : CRUD uniquement sur leurs propres données
- **Models** : Gestion complète de leurs codes promo
- **Service Role** : Accès complet (pour admin et Edge Functions)

### Variables d'environnement requises
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
```

---

## 📊 Données de test

Pour créer des données de test, utiliser le script suivant via SQL Editor dans Supabase :

```sql
-- Créer un événement test
INSERT INTO events (
  host_id,
  title,
  description,
  event_type,
  address,
  city,
  start_date,
  max_participants,
  price,
  cover_image_url,
  status
) VALUES (
  uuid_generate_v4(),
  'Soirée Rooftop Sunset',
  'Une soirée exceptionnelle avec vue panoramique sur Paris',
  'rooftop',
  '10 Rue de la Paix, 75002 Paris',
  'Paris',
  NOW() + INTERVAL '7 days',
  100,
  45.00,
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819',
  'published'
);
```

---

## 📝 Notes

- Les migrations sont numérotées et doivent être appliquées dans l'ordre
- Les Edge Functions utilisent Deno (pas Node.js)
- Toutes les dates sont en UTC
- Les prix sont stockés en DECIMAL(10,2)
- Le matching score est calculé côté serveur pour garantir la cohérence

---

## 🆘 Troubleshooting

### Erreur: "function does not exist"
→ Assurez-vous que les migrations sont appliquées : `supabase db push`

### Erreur: "permission denied for table"
→ Vérifiez les RLS policies et que l'utilisateur est bien authentifié

### Erreur: "code promo invalide"
→ Vérifiez que `active = true` et que les dates sont correctes

### Edge Function timeout
→ Augmentez le timeout dans la configuration (max 60s)
