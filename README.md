# VibnGO – front (React Native · prototype de test utilisateur)

Application mobile **VibnGO** en **React Native (Expo)**, avec des **données mockées** (fichiers JSON), pour la phase de test utilisateur : une seule destination ouverte à la création (**Rome**), aucun appel réseau, aucune persistance (**rafraîchir ou relancer l'app = déconnexion**).

Le même code tourne sur **iOS, Android et web** (react-native-web). Le design suit les maquettes Figma (30 PDF, dossier local `public/pages/` — **jamais commité**, voir `.gitignore`).

## Lancer

```bash
npm install
npx expo start          # QR code → Expo Go (iOS / Android), ou touches i / a / w
npm run web             # version navigateur, cadre de téléphone 393 × 852
```

Vérifications : `npm run typecheck` · `npm test` (logique : scoring, itinéraires, créneaux, création) · `npm run export:web` puis `npm run e2e` (parcours fonctionnels sur le build web).

> **Honnêteté sur ce qui a été vérifié** : types, tests unitaires, export web et parcours Playwright sur la version web ont été exécutés. **Le rendu natif iOS/Android n'a pas pu être exécuté** dans l'environnement de développement : à valider sur appareil avec Expo Go avant les tests (polices, glisser-déposer, sélecteur de photos, bouton retour Android).

## Déployer la version web (GitHub Pages)

`.github/workflows/deploy.yml` : à chaque push sur `develop`, typecheck + tests + `expo export -p web` (sous-chemin `/vibngo-front`) puis publication. Un garde-fou fait échouer le build si un PDF se retrouve dans `dist/`.
Réglages GitHub (une fois) : *Settings → Pages → Source : GitHub Actions*, et autoriser `develop` dans *Environments → github-pages*.

## Construire une app installable (hors Expo Go)

`npx eas build -p android --profile preview` / `-p ios` (compte Expo requis). Identifiants : `fr.vibngo.app`.

## Les 6 parcours de test

1. Inscription → 12 questions → pays → profil voyageur → destinations → itinéraire de Rome → enregistrement.
2. **Créer un itinéraire** : formulaire de critères (destination, dates, budget, départ/retour + transport, villes intermédiaires, participants, hébergement) → **Générer avec Vibi / sans Vibi** (plus de conversation) → validation. Quitter en cours de création demande confirmation.
3. **Changer un paramètre** (Profil → ⚙ Paramètres → accordéons : géolocalisation, notifications…).
4. **Consulter l'itinéraire en cours** (Accueil / Mes voyages → *Ouvrir le voyage*) ; chaque étape a un menu ⋮ (changer / reporter / retarder) ; *Infos pratiques* regroupe vol, réservations, rappels et carte.
5. **S'inscrire à une activité proposée par un ami** (Communauté → invitation).
6. **Rechercher et sauvegarder un hôtel à Rome** (Explorer → Lieux → Hébergements).

## Structure

- `src/ui/` : couche de compatibilité « façon web » (primitives `Div/Span/Btn…` avec `className` Tailwind via twrnc, routeur en mémoire, overlays, icônes) ;
- `src/pages/`, `src/components/` : écrans ; `src/lib/` : logique testée ; `src/state/` : store zustand ; `src/mocks/` : données JSON ;
- `e2e/` : parcours Playwright sur le build web.
