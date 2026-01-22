# 🎯 Yurpass - User Flows & Navigation Architecture

## 📊 Vue d'ensemble

Yurpass a **2 types d'utilisateurs** avec des besoins et parcours différents :
- **Guest** 🎉 : Découvre et participe aux événements
- **Model** ⭐ : Promouvoit les événements et gagne des commissions

---

## 🎉 GUEST FLOW - "Le Découvreur"

### 🎬 Onboarding (Première visite)

```
Landing Page → Register → Choix Profil (Guest) → Form Détails → Profilage
      ↓
   Tutoriel Swipe (interactif, 3 écrans)
      ↓
   Feed (1er événement avec overlay explicatif)
```

### 📱 Navigation Principale (Bottom Nav)

```
┌─────────────────────────────────────┐
│         Top: Search Bar             │
├─────────────────────────────────────┤
│                                     │
│         CONTENU PRINCIPAL           │
│                                     │
├─────────────────────────────────────┤
│  🏠 Feed  |  ❤️ Likes  |  👤 Profil │
└─────────────────────────────────────┘
```

#### 🏠 Feed (Page principale)
**Objectif** : Découvrir des événements personnalisés

**Interactions :**
- ⬅️ Swipe Left = Pass (event caché définitivement)
- ➡️ Swipe Right = Like (ajouté à "Mes Likes")
- ⬆️ Swipe Up = Voir détails
- ⬇️ Swipe Down = Event précédent (historique limité à 3)

**Affichage :**
- 1 événement en plein écran
- Score de match en haut (ex: "95% Match")
- Indicateurs de progression (dots sur le côté)
- Badge "NOUVEAU" si événement < 24h
- Badge "BIENTÔT" si événement < 7 jours

**États :**
- Loading : Skeleton cards
- Empty : "Plus d'événements disponibles" + CTA "Ajuster mes préférences"
- Erreur : Retry button

#### ❤️ Likes (Événements sauvegardés)
**Objectif** : Gérer ses événements favoris

**Sections :**
1. **À venir** (events futurs)
   - Groupés par date (Aujourd'hui, Demain, Cette semaine, Plus tard)
   - Filtres : Type, Prix, Date
   - Actions : Voir détails, Supprimer, Partager

2. **Passés** (historique)
   - Liste des événements passés
   - Badge "Participé" si le user est allé
   - Possibilité de noter/reviewer

**CTA principal** : "Réserver" sur chaque card

#### 👤 Profil
**Objectif** : Gérer son compte et ses préférences

**Structure :**
```
┌────────────────────────────────────┐
│  Avatar + Nom + Level              │
│  "Guest Level 5 • 150 XP"          │
├────────────────────────────────────┤
│  📊 Statistiques                   │
│    • 23 événements likés           │
│    • 8 participations              │
│    • Streak: 5 jours 🔥            │
├────────────────────────────────────┤
│  ⚙️ Préférences                    │
│    • Types d'événements            │
│    • Budget                        │
│    • Fréquence de sortie           │
├────────────────────────────────────┤
│  🎖️ Badges & Achievements         │
│    [Grid de badges]                │
├────────────────────────────────────┤
│  ⚙️ Paramètres                     │
│    • Notifications                 │
│    • Compte                        │
│    • Aide                          │
│    • Déconnexion                   │
└────────────────────────────────────┘
```

---

## ⭐ MODEL FLOW - "L'Ambassadrice"

### 🎬 Onboarding (Première visite)

```
Landing Page → Register → Choix Profil (Model) → Form Détails → Profilage Social
      ↓
   Tutoriel Model (3 écrans : Codes, Missions, Gains)
      ↓
   Dashboard avec "Créer ton 1er code promo" (CTA)
```

### 📱 Navigation Principale (Bottom Nav)

```
┌─────────────────────────────────────────────┐
│         Top: Niveau + Gains du mois         │
├─────────────────────────────────────────────┤
│                                             │
│         CONTENU PRINCIPAL                   │
│                                             │
├─────────────────────────────────────────────┤
│  📊 Dashboard | 🎫 Codes | 🎯 Missions | 👤│
└─────────────────────────────────────────────┘
```

#### 📊 Dashboard (Page principale)
**Objectif** : Vue d'ensemble des performances

**Structure :**
```
┌────────────────────────────────────┐
│  🏆 Niveau Actuel                  │
│  "Rising Star • 650€ générés"      │
│  Progress bar → Prochain niveau    │
├────────────────────────────────────┤
│  💰 Gains ce mois                  │
│  "195€ • +28% vs mois dernier"     │
├────────────────────────────────────┤
│  📈 KPIs en Grid (4 cartes)        │
│    • Codes actifs                  │
│    • Conversions                   │
│    • Taux moyen                    │
│    • Prochaine mission             │
├────────────────────────────────────┤
│  📊 Graphique Gains (7 jours)      │
├────────────────────────────────────┤
│  🎯 Actions Rapides                │
│    [Créer code] [Voir missions]    │
└────────────────────────────────────┘
```

**Feature importante** : Notifications en temps réel
- 🔔 "Ton code MARIE10 vient d'être utilisé ! +4.50€"
- 🎯 "Nouvelle mission disponible : Soirée Rooftop"

#### 🎫 Codes Promo
**Objectif** : Gérer et créer des codes promo

**Tabs :**
1. **Mes Codes** (liste)
   - Affichage en cards avec stats
   - Chaque code montre : utilisations, gains, taux conversion
   - Actions : Désactiver, Copier, Partager, Supprimer

2. **Créer** (formulaire simplifié)
   - Template pré-rempli avec suggestions
   - Preview en temps réel
   - Validation instantanée

**Card de code :**
```
┌─────────────────────────────────┐
│  MARIA10          [Copy] [•••]  │
│  -10% • Utilisations: 45/100    │
│  ────────────────────────        │
│  💰 Gains: 67.50€               │
│  📊 Conversion: 35%             │
│  ✅ Actif jusqu'au 31/12        │
└─────────────────────────────────┘
```

#### 🎯 Missions
**Objectif** : Voir et gérer ses missions événements

**Sections :**
1. **Disponibles** (nouvelles missions)
   - Badge "NOUVEAU"
   - Rémunération visible
   - CTA "Accepter"

2. **En cours** (confirmées)
   - Countdown avant l'événement
   - Détails de la mission
   - CTA "Marquer comme complétée"

3. **Terminées** (historique)
   - Status paiement
   - Date de paiement prévue

**Card de mission :**
```
┌──────────────────────────────────┐
│  🎪 Soirée Rooftop Sunset       │
│  📅 15 Mars • 20h               │
│  💰 150€                        │
│  ────────────────────            │
│  📍 Le Perchoir, Paris          │
│  👥 Promouvoir auprès de ta     │
│      communauté Instagram       │
│  ────────────────────            │
│  [✅ Accepter la mission]       │
└──────────────────────────────────┘
```

#### 👤 Profil Model
```
┌────────────────────────────────────┐
│  Avatar + Nom + Niveau             │
│  "Rising Star • 20% commission"    │
├────────────────────────────────────┤
│  📊 Statistiques Lifetime          │
│    • 1,250€ générés               │
│    • 3 codes actifs               │
│    • 12 missions complétées       │
├────────────────────────────────────┤
│  📱 Réseaux Sociaux                │
│    • Instagram: @maria (12K)      │
│    • TikTok: @maria (5K)          │
│    [+ Ajouter réseau]             │
├────────────────────────────────────┤
│  💳 Paiements                      │
│    • IBAN: FR76 •••• 1234         │
│    • Prochain paiement: 195€      │
├────────────────────────────────────┤
│  ⚙️ Paramètres                     │
│    • Notifications                 │
│    • Compte                        │
│    • Aide & Support                │
│    • Déconnexion                   │
└────────────────────────────────────┘
```

---

## 🔄 Flows Transactionnels

### 1️⃣ Guest veut réserver un événement

```
Feed → Swipe Right (Like) → Détails Event
  ↓
Voir Options
  ↓
Choisir nombre de places (1-5)
  ↓
Entrer code promo (optionnel)
  ↓
Récapitulatif + Prix final
  ↓
Paiement (Stripe)
  ↓
Confirmation + QR Code
  ↓
Ajouté à "Mes Participations"
```

### 2️⃣ Model crée un code promo

```
Dashboard → [Créer code]
  ↓
Formulaire rapide:
  • Code (auto-généré ou custom)
  • Type réduction (% ou fixe)
  • Valeur
  • Limite utilisations (optionnel)
  • Dates validité
  ↓
Preview en temps réel
  ↓
[Créer] → Succès
  ↓
Partage immédiat (Social, Copy)
```

### 3️⃣ Model accepte une mission

```
Missions → Card mission → [Voir détails]
  ↓
Détails complets:
  • Événement
  • Rémunération
  • Attentes
  • Date limite
  ↓
[Accepter] → Confirmation
  ↓
Mission ajoutée à "En cours"
  ↓
Notification avant l'événement
  ↓
Après événement: [Marquer complétée]
  ↓
Admin valide → Paiement prévu
```

---

## 🎨 Design Patterns Recommandés

### Micro-interactions
- ✅ Haptic feedback sur swipe
- ✅ Animation de like (coeur qui pulse)
- ✅ Confetti sur milestone (niveau up, 1er code)
- ✅ Slide up pour détails
- ✅ Pull-to-refresh sur feed

### Notifications intelligentes

**Guest :**
- 🔔 "Nouvel événement qui te correspond à 98%"
- 🔥 "Encore 3 places pour Soirée Rooftop demain !"
- 🎉 "Félicitations ! Tu as débloqué le badge 'Social Butterfly'"

**Model :**
- 💰 "Ton code vient d'être utilisé ! +5.50€"
- 🎯 "Nouvelle mission : Soirée Premium 🔥 150€"
- 📈 "Tu es à 50€ du niveau Influencer !"

### Empty States
- Feed vide : "Ajuste tes préférences pour voir plus d'événements"
- Likes vide : "Swipe right sur les événements qui te plaisent !"
- Missions vides : "Aucune mission pour l'instant. On te notifiera !"

---

## 🚦 Logique de Redirection

### Au login
```javascript
if (user.role === 'guest') {
  if (firstLogin) redirect('/onboarding/tutorial')
  else redirect('/feed')
}

if (user.role === 'model') {
  if (firstLogin) redirect('/onboarding/tutorial-model')
  else redirect('/dashboard')
}
```

### Après inscription
```javascript
// Redirection automatique après profilage
redirect(`/${role === 'guest' ? 'feed' : 'dashboard'}?welcome=true`)
// Affiche un modal de bienvenue
```

---

## 🎯 Métriques de Succès UX

**Guest :**
- Temps moyen sur feed
- Taux de swipe right
- Taux de conversion (like → réservation)
- Retention D1, D7, D30

**Model :**
- Nombre de codes créés
- Taux d'acceptation des missions
- Temps avant 1ère conversion
- Revenue per user

---

## 🔧 À implémenter

### Prochaines étapes
1. **Créer les composants d'onboarding**
2. **Refactoriser la navigation (Bottom Nav)**
3. **Ajouter page "Likes" pour Guest**
4. **Créer Dashboard Model complet**
5. **Implémenter les tutoriels interactifs**
6. **Ajouter système de notifications**

---

Ce flow garantit une **expérience utilisateur fluide et logique** où chaque action a un but clair et une récompense immédiate ! 🚀
