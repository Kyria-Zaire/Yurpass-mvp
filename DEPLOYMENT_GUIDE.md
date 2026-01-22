# 🚀 Guide de Déploiement Yurpass MVP

Guide complet pour déployer le backend Supabase et le frontend Next.js.

---

## 📋 Prérequis

- [Node.js 18+](https://nodejs.org/)
- [Supabase CLI](https://supabase.com/docs/guides/cli)
- Un compte [Supabase](https://supabase.com/)
- Un compte [Vercel](https://vercel.com/) (optionnel, pour le frontend)

---

## 🗄️ Partie 1: Configuration Supabase

### Étape 1: Créer un projet Supabase

1. Allez sur [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Cliquez sur "New Project"
3. Remplissez les informations:
   - **Name**: yurepass-mvp
   - **Database Password**: (choisissez un mot de passe fort)
   - **Region**: Europe (Paris recommandé)
4. Attendez ~2 minutes que le projet soit créé

### Étape 2: Installer Supabase CLI

```bash
npm install -g supabase
```

### Étape 3: Se connecter à Supabase

```bash
supabase login
```

### Étape 4: Lier le projet

```bash
cd yurepass-mvp
supabase link --project-ref <votre-project-ref>
```

💡 **Trouver votre project-ref**:
- Allez dans Project Settings > General
- Copiez le "Reference ID"

### Étape 5: Appliquer les migrations

```bash
cd supabase
supabase db push
```

✅ Cela va créer toutes les tables, indexes, policies RLS, et fonctions SQL.

### Étape 6: Déployer les Edge Functions

```bash
# Like Event Function
supabase functions deploy like-event --no-verify-jwt

# Validate Promo Code Function
supabase functions deploy validate-promo-code --no-verify-jwt

# Create Promo Code Function
supabase functions deploy create-promo-code --no-verify-jwt
```

### Étape 7: Insérer des données de test

1. Ouvrez Supabase Dashboard
2. Allez dans "SQL Editor"
3. Copiez le contenu de `supabase/seed.sql`
4. Exécutez le script
5. ✅ Vous avez maintenant 8 événements de test!

---

## 🎨 Partie 2: Configuration Frontend

### Étape 1: Récupérer les clés Supabase

Dans votre dashboard Supabase:
1. Allez dans **Project Settings** > **API**
2. Copiez:
   - **Project URL** (ex: `https://xxxxx.supabase.co`)
   - **anon/public key** (commence par `eyJhbGc...`)
   - **service_role key** (⚠️ GARDEZ SECRÈTE!)

### Étape 2: Configurer les variables d'environnement

Créez/mettez à jour `.env.local` à la racine du projet:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://votre-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre-anon-key-ici

# Service Role Key (NE PAS COMMITER!)
SUPABASE_SERVICE_ROLE_KEY=votre-service-role-key-ici
```

### Étape 3: Installer les dépendances

```bash
npm install
```

### Étape 4: Lancer en développement

```bash
npm run dev
```

🎉 Ouvrez [http://localhost:3000](http://localhost:3000)

---

## ✅ Vérification

### Tester le backend

#### 1. Créer un compte utilisateur
- Allez sur `/register`
- Choisissez "Invité" ou "Modèle"
- Remplissez le formulaire
- Complétez le profilage

#### 2. Vérifier dans Supabase
- Allez dans **Table Editor** > **profiles**
- Vous devriez voir votre profil créé

#### 3. Tester le feed d'événements
- Allez sur `/feed`
- Vous devriez voir les événements de test
- Testez le swipe left/right

#### 4. Tester le like d'événement
- Swipez à droite sur un événement
- Allez dans **Table Editor** > **event_interests**
- Vous devriez voir votre interaction enregistrée

#### 5. Si vous êtes Model: Créer un code promo
```typescript
// Dans votre code
const { data, error } = await supabase.functions.invoke('create-promo-code', {
  body: {
    code: 'TEST10',
    discount_type: 'percentage',
    discount_value: 10,
    max_uses: 100
  }
})
```

---

## 🚀 Déploiement Production

### Option 1: Vercel (Recommandé)

1. Push ton code sur GitHub:
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

2. Importe le projet sur Vercel:
   - Allez sur [vercel.com/new](https://vercel.com/new)
   - Importez votre repo GitHub
   - Ajoutez les variables d'environnement:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. Déployez! 🚀

### Option 2: Autres plateformes

Yurpass est compatible avec:
- **Netlify**
- **Railway**
- **Render**
- **AWS Amplify**

Suivez la documentation de chaque plateforme pour Next.js.

---

## 🔒 Sécurité en Production

### ✅ Checklist avant de lancer

- [ ] RLS activé sur toutes les tables
- [ ] Service Role Key **jamais** exposée côté client
- [ ] CORS configuré correctement sur Edge Functions
- [ ] Variables d'environnement configurées
- [ ] `.env.local` dans `.gitignore`
- [ ] Tester toutes les fonctionnalités principales

### Configuration CORS (si nécessaire)

Si vous déployez sur un domaine custom, mettez à jour les headers CORS dans les Edge Functions:

```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': 'https://votre-domaine.com',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}
```

---

## 📊 Monitoring

### Logs Supabase

- **Edge Functions**: Project > Edge Functions > Logs
- **Database**: Project > Logs > Postgres Logs
- **Auth**: Project > Logs > Auth Logs

### Erreurs courantes

| Erreur | Solution |
|--------|----------|
| `relation "profiles" does not exist` | Exécutez les migrations: `supabase db push` |
| `permission denied for table` | Vérifiez les RLS policies |
| `function does not exist` | Appliquez la migration `003_functions.sql` |
| `Invalid API key` | Vérifiez vos variables d'environnement |

---

## 🆘 Support

### Ressources utiles
- [Documentation Supabase](https://supabase.com/docs)
- [Documentation Next.js](https://nextjs.org/docs)
- [Supabase Discord](https://discord.supabase.com)

### Commandes utiles

```bash
# Voir les logs d'une Edge Function
supabase functions logs like-event

# Réinitialiser la base de données (⚠️ SUPPRIME TOUT)
supabase db reset

# Créer une nouvelle migration
supabase migration new nom_migration

# Générer les types TypeScript
supabase gen types typescript --local > src/types/supabase.ts
```

---

## 🎯 Prochaines étapes

Une fois déployé avec succès:

1. **Créer des événements réels** (via admin Supabase)
2. **Inviter des beta testers**
3. **Configurer les emails transactionnels** (Supabase Auth)
4. **Ajouter analytics** (Google Analytics, Mixpanel, etc.)
5. **Configurer les paiements** (Stripe integration)
6. **Mettre en place le monitoring** (Sentry, etc.)

---

🎉 **Félicitations! Votre backend Yurpass est maintenant opérationnel!**
