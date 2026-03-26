# Fairwai — Formulaire Onboarding Partenaire

Formulaire d'onboarding marque blanche pour les partenaires Fairwai. 3 étapes, validation complète, intégration Google Drive via Apps Script.

---

## Structure

```
├── index.html          # Formulaire HTML standalone (tout-en-un)
├── apps-script.gs      # Google Apps Script à déployer
└── README.md
```

---

## Fonctionnalités

- **3 étapes** : Plateforme · Identité visuelle · Emails
- Validation des champs à chaque étape (format, poids, dimensions des fichiers)
- Color pickers synchronisés
- Navigation libre entre les étapes
- Écran de succès après envoi
- Envoi vers Google Drive : dossier par partenaire + fiche récap Google Doc

---

## Déploiement

### 1. Formulaire HTML

Le fichier `index.html` est standalone (aucune dépendance externe hormis Google Fonts).  
Il peut être hébergé sur **GitHub Pages**, **Netlify**, **Vercel** ou tout serveur statique.

**GitHub Pages :**
1. Pushez ce repo sur GitHub
2. Settings → Pages → Source : `main` / `root`
3. Votre formulaire est accessible sur `https://votre-org.github.io/nom-du-repo`

---

### 2. Google Apps Script

1. Allez sur [script.google.com](https://script.google.com) → **Nouveau projet**
2. Collez le contenu de `apps-script.gs`
3. Remplacez `VOTRE_ID_DOSSIER_DRIVE_ICI` par l'ID de votre dossier Drive partagé Fairwai  
   *(visible dans l'URL Drive : `drive.google.com/drive/folders/CECI_EST_L_ID`)*
4. **Déployer > Nouveau déploiement > Application Web**
   - Exécuter en tant que : **Moi**
   - Accès : **Tout le monde**
5. Copiez l'URL générée

---

### 3. Connecter le formulaire au script

Dans `index.html`, remplacez :

```js
var SCRIPT_URL = 'VOTRE_URL_APPS_SCRIPT_ICI';
```

par l'URL copiée à l'étape précédente.

---

## Ce qui se crée dans Google Drive à chaque soumission

```
📁 Dossier Fairwai partagé
└── 📁 NomPartenaire — 2025-01-15
    ├── 🖼️ Logo carré
    ├── 🖼️ Logo horizontal
    ├── 🖼️ Image bot visioconférence
    ├── 🖼️ Image page de connexion
    └── 📄 NomPartenaire — Fiche de configuration (Google Doc)
```

---

## Personnalisation

| Élément | Où modifier |
|---|---|
| Couleurs UI | Variables CSS `:root` dans `index.html` |
| Textes & labels | Directement dans le HTML |
| Email de notification équipe | Bloc commenté dans `apps-script.gs` |
| Nom du dossier partenaire | Ligne `folderName` dans `apps-script.gs` |

---

## Stack

- HTML / CSS / JS vanilla (aucun framework)
- Google Fonts (Playfair Display, Syne, DM Sans)
- Google Apps Script
- Google Drive API (via Apps Script)
