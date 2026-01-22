# Configuration PWA pour Yurpass

## 📱 Progressive Web App

Yurpass est configuré comme une Progressive Web App (PWA), permettant aux utilisateurs d'installer l'application sur leur appareil mobile ou desktop.

## ✅ Fonctionnalités PWA Implémentées

### 1. **Manifest Web App** (`public/manifest.json`)
- Nom de l'app : Yurpass
- Description complète
- Icônes multiples tailles (72px à 512px)
- Thème et couleurs (Purple #7c3aed)
- Mode standalone (fullscreen)
- Shortcuts vers Feed, Likes, Profil

### 2. **Service Worker** (`public/sw.js`)
- Cache des pages essentielles
- Stratégie cache-first avec fallback réseau
- Nettoyage automatique des anciens caches
- Support background sync
- Support des notifications push

### 3. **Métadonnées HTML** (`src/app/layout.tsx`)
- Balises meta pour PWA
- Support iOS (Apple Web App)
- Theme color et viewport
- Icônes appropriées

### 4. **Composant d'Installation** (`src/components/ui/PWAInstall.tsx`)
- Prompt d'installation automatique
- Enregistrement du service worker
- Gestion de l'état installé/non installé
- Bannière d'installation personnalisée

## 🎨 Génération des Icônes

### Option 1 : Avec un outil en ligne
1. Aller sur https://realfavicongenerator.net/ ou https://www.pwabuilder.com/imageGenerator
2. Upload votre logo Yurpass (minimum 512x512px)
3. Télécharger le pack d'icônes
4. Placer les icônes dans `public/icons/`

### Option 2 : Avec ImageMagick (CLI)
```bash
# Installer ImageMagick
# Sur macOS: brew install imagemagick
# Sur Ubuntu: sudo apt install imagemagick

# Générer toutes les tailles depuis un logo source
convert logo.png -resize 72x72 public/icons/icon-72x72.png
convert logo.png -resize 96x96 public/icons/icon-96x96.png
convert logo.png -resize 128x128 public/icons/icon-128x128.png
convert logo.png -resize 144x144 public/icons/icon-144x144.png
convert logo.png -resize 152x152 public/icons/icon-152x152.png
convert logo.png -resize 192x192 public/icons/icon-192x192.png
convert logo.png -resize 384x384 public/icons/icon-384x384.png
convert logo.png -resize 512x512 public/icons/icon-512x512.png
```

### Option 3 : Avec Node.js Script
```bash
npm install sharp --save-dev
```

Créer `scripts/generate-icons.js`:
```javascript
const sharp = require('sharp');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

sizes.forEach(size => {
  sharp('logo.png')
    .resize(size, size)
    .toFile(`public/icons/icon-${size}x${size}.png`)
    .then(() => console.log(`Generated icon-${size}x${size}.png`));
});
```

Puis exécuter:
```bash
node scripts/generate-icons.js
```

## 📋 Checklist PWA

- [x] Manifest.json créé et configuré
- [x] Service Worker implémenté
- [x] Métadonnées HTML ajoutées
- [x] Composant PWAInstall créé
- [ ] Icônes générées (toutes tailles)
- [ ] Testé sur mobile (iOS/Android)
- [ ] Testé l'installation
- [ ] Testé le mode offline
- [ ] Configuré les notifications push (optionnel)

## 🧪 Test PWA

### Sur Chrome/Edge Desktop
1. Ouvrir l'app: `npm run dev`
2. Aller sur http://localhost:3000
3. Ouvrir DevTools (F12)
4. Onglet "Application" > "Manifest"
5. Vérifier que le manifest est bien chargé
6. Onglet "Application" > "Service Workers"
7. Vérifier que le SW est enregistré
8. Cliquer sur l'icône d'installation dans la barre d'adresse

### Sur Mobile (Android)
1. Déployer l'app sur HTTPS (obligatoire pour PWA)
2. Ouvrir Chrome mobile
3. Aller sur votre URL
4. Menu > "Ajouter à l'écran d'accueil"
5. L'app apparaît comme app native

### Sur Mobile (iOS)
1. Déployer l'app sur HTTPS
2. Ouvrir Safari mobile
3. Aller sur votre URL
4. Bouton Partage > "Sur l'écran d'accueil"
5. L'app s'installe comme app native

## 🚀 Déploiement PWA

### Prérequis
- HTTPS obligatoire (sauf localhost)
- Service Worker doit être servi depuis la racine
- Manifest accessible

### Plateformes recommandées
- **Vercel** (recommandé) - Support PWA automatique
- **Netlify** - Excellent support PWA
- **Firebase Hosting** - Très bon support PWA

### Configuration Vercel
```json
// vercel.json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        },
        {
          "key": "Service-Worker-Allowed",
          "value": "/"
        }
      ]
    },
    {
      "source": "/manifest.json",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/manifest+json"
        }
      ]
    }
  ]
}
```

## 📊 Outils de Validation

### Lighthouse Audit
```bash
# Via Chrome DevTools
1. F12 > Lighthouse
2. Cocher "Progressive Web App"
3. "Generate report"
4. Score minimum : 90/100
```

### PWA Builder
https://www.pwabuilder.com/
- Analyser votre URL
- Vérifier les critères PWA
- Générer les icônes manquantes
- Télécharger les packages pour stores

## 🔔 Notifications Push (Optionnel)

Pour activer les notifications:

1. **Obtenir une clé VAPID** (Firebase Cloud Messaging ou web-push)
2. **Modifier le Service Worker** pour gérer les push events
3. **Demander la permission** via l'API Notifications
4. **Envoyer des notifications** depuis votre backend

Exemple code:
```javascript
// Demander permission
Notification.requestPermission().then(permission => {
  if (permission === 'granted') {
    console.log('Notification permission granted');
  }
});
```

## 🎯 Features Avancées PWA

### Background Sync
Permettre les actions en mode offline (likes, etc.)
```javascript
// Dans le Service Worker (déjà implémenté)
self.addEventListener('sync', event => {
  if (event.tag === 'sync-likes') {
    event.waitUntil(syncLikes());
  }
});
```

### Add to Homescreen
Prompt personnalisé (déjà implémenté dans PWAInstall.tsx)

### Offline Mode
Cache des pages essentielles (déjà implémenté)

## 📝 Notes Importantes

1. **HTTPS Requis**: Les PWA ne fonctionnent qu'en HTTPS (sauf localhost)
2. **Service Worker Scope**: Le SW doit être à la racine pour contrôler toute l'app
3. **Cache Strategy**: On utilise cache-first pour les performances
4. **Updates**: Le SW se met à jour automatiquement
5. **iOS Limitations**: Support PWA limité sur iOS (pas de notifications push)

## 🔗 Ressources

- [Web.dev - PWA](https://web.dev/progressive-web-apps/)
- [MDN - Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [Google Workbox](https://developers.google.com/web/tools/workbox)
- [PWA Builder](https://www.pwabuilder.com/)

---

**Créé pour Yurpass** - Nightlife Paris 🌃
