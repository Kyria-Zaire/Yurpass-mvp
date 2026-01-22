# Icônes PWA pour Yurpass

## 📦 Icônes Requises

Placez les icônes suivantes dans ce dossier :

- `icon-72x72.png`
- `icon-96x96.png`
- `icon-128x128.png`
- `icon-144x144.png`
- `icon-152x152.png` (Apple Touch Icon)
- `icon-192x192.png` (Android)
- `icon-384x384.png`
- `icon-512x512.png` (Splash screen)

## 🎨 Design Guidelines

### Couleurs Yurpass
- Primary: `#7c3aed` (Purple)
- Secondary: `#ec4899` (Pink)
- Background: `#000000` (Black)

### Style
- Logo simple et reconnaissable
- Bonne visibilité sur fond clair ET foncé
- Marges de sécurité (10% de chaque côté)
- Format PNG avec transparence
- Icônes carrées

### Recommandations
1. Utiliser un gradient purple-pink pour le fond
2. Logo/texte blanc au centre
3. Coins arrondis optionnels
4. Version maskable (supporte les formes variées Android)

## 🚀 Génération Rapide

Voir le fichier `PWA_SETUP.md` à la racine du projet pour les instructions de génération automatique des icônes.

### Quick Start avec ImageMagick
```bash
convert logo.png -resize 192x192 icon-192x192.png
convert logo.png -resize 512x512 icon-512x512.png
```

### Quick Start en ligne
1. https://realfavicongenerator.net/
2. Upload votre logo 512x512px
3. Télécharger le pack
4. Copier tous les fichiers ici
