# Laboratoire graphique Environment V2 (`env-lab/`)

Banc développeur isolé pour inspecter et diagnostiquer chaque sous-système d’Environment V2 hors ligne, sans impacter l’interface publique du musée.

## Utilisation

Servir la racine du dépôt en HTTP local (ex. `python3 -m http.server 8080`) et ouvrir `/env-lab/`.

## Capacités

- Exécute directement `src/env-monde.js` et `src/exterieur.js` (même physique, mêmes shaders et mêmes graines que le musée).
- Caméra libre orbitale + 6 angles prédéfinis (dont **Mur droit** et **Navire & mer**).
- Contrôles individuels des 12 sous-systèmes + post-traitement HDR Bloom + tone mapping ACES Filmic.
- 10 vues diagnostiques (Beauté, Normales, Profondeur, Albédo, Rugosité, AO, Éclairage seul, Déplacement Gerstner, Bathymétrie, Filaire).
- 4 profils de qualité (`Discovery`, `Immersive`, `Ultra`, `Cinematic`) + télémétrie temps réel (FPS, draw calls, triangles, marée, tangage/roulis navire).
