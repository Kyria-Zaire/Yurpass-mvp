# Yurpass MVP - Structure du Projet

## 📁 Architecture Clean & Scalable

```
yurepass-mvp/
├── src/
│   ├── app/                          # Next.js 15 App Router
│   │   ├── event/
│   │   │   └── [id]/
│   │   │       └── page.tsx          # Détails événement
│   │   ├── feed/
│   │   │   └── page.tsx              # Feed principal (Swipe)
│   │   ├── interests/
│   │   │   └── page.tsx              # Ancienne page intérêts (à migrer vers /likes)
│   │   ├── likes/
│   │   │   └── page.tsx              # Événements likés (Guest)
│   │   ├── login/
│   │   │   └── page.tsx              # Authentification
│   │   ├── model/
│   │   │   ├── codes/
│   │   │   │   └── page.tsx          # Gestion codes promos (Model)
│   │   │   └── missions/
│   │   │       └── page.tsx          # Missions (Model)
│   │   ├── profile/
│   │   │   └── page.tsx              # Profil utilisateur (Guest + Model)
│   │   ├── register/
│   │   │   └── page.tsx              # Inscription
│   │   ├── layout.tsx                # Layout global
│   │   ├── page.tsx                  # Page d'accueil (redirect)
│   │   └── globals.css               # Styles globaux
│   │
│   ├── components/
│   │   └── ui/
│   │       ├── BottomNav.tsx         # Navigation bottom (role-based)
│   │       ├── EventCard.tsx         # Carte événement
│   │       ├── LoadingSpinner.tsx    # Spinner de chargement
│   │       ├── OnboardingTutorial.tsx # Tutorial onboarding
│   │       ├── SwipeContainer.tsx    # Container pour swipe
│   │       └── WelcomeModal.tsx      # Modal de bienvenue
│   │
│   └── lib/
│       └── supabase.ts               # Client Supabase + Types
│
├── supabase/
│   ├── functions/                    # Edge Functions
│   │   ├── create-promo-code/
│   │   ├── like-event/
│   │   └── validate-promo-code/
│   ├── migrations/                   # Database migrations
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   └── 003_functions.sql
│   ├── config.toml                   # Configuration Supabase
│   ├── deploy.sh                     # Script déploiement
│   ├── seed.sql                      # Données de test
│   └── README.md                     # Documentation API
│
├── docs/
│   ├── USER_FLOWS.md                 # Documentation flows utilisateurs
│   └── UX_REORGANIZATION.md          # Documentation UX
│
├── BACKEND_SUMMARY.md                # Résumé backend
├── DEPLOYMENT_GUIDE.md               # Guide déploiement
└── PROJECT_STRUCTURE.md              # Ce fichier

```

## 🎯 Pages & Routes

### Routes Publiques
- `/` - Landing page (redirect vers /login ou /feed)
- `/login` - Connexion
- `/register` - Inscription (Guest ou Model)

### Routes Guest
- `/feed` - Feed événements avec swipe
- `/likes` - Événements likés/sauvegardés
- `/event/[id]` - Détails d'un événement
- `/profile` - Profil utilisateur
- `/interests` - (Ancienne page, à migrer)

### Routes Model
- `/model/codes` - Gestion codes promos
- `/model/missions` - Missions rémunérées
- `/profile` - Profil (stats model)
- + Toutes les routes Guest

## 🧩 Composants UI

### BottomNav.tsx
Navigation contextuelle basée sur le rôle :
- **Guest**: Feed | Likes | Profil (3 tabs)
- **Model**: Feed | Codes | Missions | Profil (4 tabs)

### EventCard.tsx
Carte événement avec :
- Image, titre, venue
- Date, heure, lieu
- Prix, participants
- Clic pour voir détails

### OnboardingTutorial.tsx
Tutorial interactif :
- 6 étapes Guest
- 7 étapes Model
- Skip / Compléter

### WelcomeModal.tsx
Modal de bienvenue :
- Personnalisé par rôle
- Animation confettis
- Features principales

## 🗄️ Base de Données (Supabase)

### Tables principales
1. **profiles** - Utilisateurs (Guest/Model)
2. **events** - Événements
3. **event_interests** - Likes/Going
4. **promo_codes** - Codes promos Model
5. **promo_code_uses** - Utilisations codes
6. **model_missions** - Missions Model

### Edge Functions
1. **like-event** - Enregistrer un like
2. **validate-promo-code** - Valider/utiliser un code
3. **create-promo-code** - Créer un code promo

### RPC Functions
1. **get_sorted_events()** - Algorithme de matching (score 0-100)
2. **validate_and_use_promo_code()** - Validation + application
3. **get_model_stats()** - Stats ambassadrice
4. **update_model_level()** - Progression niveaux

## 🎨 Design System

### Couleurs
- **Primary**: Purple (#7c3aed)
- **Secondary**: Pink (#ec4899)
- **Success**: Green (#10b981)
- **Warning**: Yellow (#f59e0b)
- **Error**: Red (#ef4444)

### Gradients
- `from-purple-900 via-black to-purple-800` (background)
- `from-purple-600 to-pink-600` (CTA)
- `from-pink-600 to-purple-600` (Model)

## 📦 Dépendances

### Production
- **next** (15.5.4) - Framework React
- **react** (19.1.0) - UI library
- **@supabase/supabase-js** - Client Supabase
- **lucide-react** - Icônes
- **react-swipeable** - Gestion swipe
- **tailwindcss** (4.0) - CSS utility

### Dev
- **typescript** - Type safety
- **eslint** - Linting
- **@tailwindcss/postcss** - CSS processing

## 🚀 Scripts

```bash
npm run dev      # Dev server (turbopack)
npm run build    # Build production
npm run start    # Start production
npm run lint     # Lint code
```

## 🔐 Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

## 📝 Conventions

### Fichiers
- Pages: `page.tsx` (App Router)
- Composants: PascalCase (`EventCard.tsx`)
- Utilities: camelCase (`supabase.ts`)

### Code
- TypeScript strict mode
- Functional components + hooks
- Server/Client components (Next.js 15)
- Tailwind CSS pour styling

### Git
- Commits en anglais
- Format: `type: description`
- Types: feat, fix, docs, style, refactor, test, chore

## 🎯 Features Complètes

✅ Système d'authentification (Supabase Auth)
✅ Feed événements avec swipe
✅ Matching algorithm (0-100 points)
✅ Système de likes/going
✅ Page détails événement
✅ Codes promos Model
✅ Missions rémunérées Model
✅ Profil complet (Guest + Model)
✅ Onboarding tutorial
✅ Welcome modal
✅ Navigation role-based
✅ Row Level Security (RLS)
✅ Edge Functions
✅ Database migrations

## 🔄 Prochaines Étapes (Futures)

- [ ] Paiements (Stripe)
- [ ] Notifications push
- [ ] Chat entre utilisateurs
- [ ] Upload d'images
- [ ] Analytics dashboard
- [ ] Admin panel
- [ ] Tests E2E
- [ ] CI/CD pipeline

## 📊 Métriques

- **Pages**: 13
- **Composants**: 6
- **Edge Functions**: 3
- **RPC Functions**: 4
- **Tables**: 6
- **Migrations**: 3

---

**Version**: 1.0.0
**Dernière mise à jour**: Octobre 2024
**Statut**: ✅ Production Ready
