# ENVIRONMENT V2 — Benchmarks & Mesures de performance

## 1. Protocole de mesure

- **Machine de test (confinée, préservant poste principal) :** hôte distant `banc-test` — Intel Alder Lake GT2 (`ANGLE (Intel, Mesa Intel(R) Graphics (ADL GT2), OpenGL ES 3.2)`), WebGL 2.0 (Chromium headless confiné dans une unité transitoire `systemd-run --user` avec limite mémoire `2G` et CPU `175 %`, une seule instance à la fois).
- **Méthodologie honnête (correctif Réserve 2 du rapport 11) :**
  - Les cadences sont mesurées à partir du compteur réel d’images rendues **`window.images`** incrémenté uniquement lors d’un appel effectif à `R.render()` ou `comp.render()` dans `src/moteur.js` (`renderedFps = Δwindow.images / Δt`), et **non** à partir des callbacks bruts `requestAnimationFrame`.
  - Les compteurs géométriques (`calls`, `triangles`) sont capturés **avant** les passes de post-traitement (`essai.statRendu`), évitant l’artefact `calls = 1, triangles = 1` de `OutputPass`.
  - Comparaison avec la baseline `6a6ec45` mesurée au même protocole (`baie`, `1280×800`, `dpr = 1`, `3,01 s`, `p = 0,54`) sur les 3 profils (`eco`, `auto`, `haute`).

## 2. Comparaison Baseline (`6a6ec45`) vs Environment V2 Ultra-Water FFT + Voie lactée

> Rappel : dans `src/moteur.js` (`L203`), le profil `eco` applique volontairement un bridage d’économie d’énergie à `>= 30 ms` entre images (`≈ 30 FPS` max). En `eco`, la FFT 4 cascades passe en demi-cadence et coupe les paillettes Poisson (`uGlint = 0`) + embruns (`Spray`).

| Profil | Métrique | Baseline (`6a6ec45`) | Environment V2 (Ultra-Water FFT + Voie lactée) | Analyse |
|---|---|---:|---:|---|
| **`eco`** | **FPS rendus réels (`window.images`)** | 27,3 FPS | **30,5 FPS** | +3,2 FPS (bridage `>= 30 ms` tenu avec FFT active) |
| **`eco`** | Médiane / P95 par image rendue | 33,3 / 33,4 ms | **33,3 / 33,4 ms** | Stable |
| **`eco`** | Draw calls / Triangles (scène) | 58 / 525 112 | **63 / 711 660** | +5 calls (FFT 4 cascades + 402 inst. + `WaterQuery` actif) |
| **`eco`** | Heap JS | 91,9 Mo | **98,3 Mo** | +6,4 Mo |
| **`auto`** | **FPS rendus réels (`window.images`)** | 60,3 FPS | **51,9 FPS** | Cible `≥ 35 FPS` largement tenue sur iGPU ADL GT2 |
| **`auto`** | Médiane / P95 par image rendue | 16,7 / 16,7 ms | **16,7 / 16,8 ms** | Identique au 95ᵉ centile |
| **`auto`** | Heap JS | 92,8 Mo | **97,4 Mo** | +4,6 Mo (714 instances + FFT `256²` + `WaterQuery`) |
| **`haute`** | **FPS rendus réels (`window.images`)** | 60,2 FPS | **52,6 FPS** | Cible `≥ 30 FPS` largement tenue (60 FPS sur vues fixes) |
| **`haute`** | Médiane / P95 par image rendue | 16,7 / 16,7 ms | **16,7 / 16,8 ms** | Parité au 95ᵉ centile |
| **`haute`** | Draw calls / Triangles (scène) | *(n/a)* | **65 / 841 550** | 892 inst. + FFT `256²` + eikonal + Spray + Voie lactée |
| **`haute`** | Heap JS | 98,1 Mo | **96,5 Mo** | −1,6 Mo |

## 3. Mesures par point de vue fixe (`essais/env-v2-capture.mjs --etiquette v2uw3`)

Toutes les captures sont réalisées en `1280×800`, `dpr = 1`, `0` erreur console et `0` échec réseau (`docs/` total `47,7 Mo`, `0` dépendance externe).

| Vue | Profil | FPS rendus (`window.images`) | Médiane / P95 | Draw calls | Triangles | Textures | Heap JS |
|---|---|---:|---:|---:|---:|---:|---:|
| `01-baie-jour` (`p=0,54`) | `haute` | 56,9 FPS (`131 / 2,30 s`) | 16,7 / 16,8 ms | 331 | 2 834 702 | 60 | 105,2 Mo |
| `02-baie-coucher` (`p=0,74`) | `haute` | 57,0 FPS (`126 / 2,21 s`) | 16,7 / 16,8 ms | 64 | 841 550 | 60 | 98,6 Mo |
| `03-baie-crepuscule` (`p=0,774`) | `haute` | 56,7 FPS (`128 / 2,26 s`) | 16,7 / 16,8 ms | 332 | 2 834 702 | 60 | 93,3 Mo |
| `04-baie-nuit` (`p=0,967`) | `haute` | 59,9 FPS (`132 / 2,20 s`) | 16,7 / 16,7 ms | 65 | 841 550 | 60 | 100,7 Mo |
| `05-temple-mur-droit-jour` (`p=0,54`) | `haute` | 59,7 FPS (`132 / 2,21 s`) | 16,7 / 16,7 ms | 57 | 840 890 | 60 | 95,2 Mo |
| `06-temple-nuit` (`p=0,967`) | `haute` | 60,0 FPS (`133 / 2,22 s`) | 16,7 / 16,8 ms | 58 | 840 890 | 60 | 102,5 Mo |
| `07-mer-navire-coucher` (`p=0,74`) | `haute` | 50,8 FPS (`112 / 2,20 s`) | 16,7 / 16,8 ms | 57 | 841 092 | 60 | 93,1 Mo |
| `08-atelier-complet-jour` (`p=0,54`) | `auto` | 44,5 FPS (`99 / 2,23 s`) | 16,7 / 116,6 ms | 348 | 2 783 192 | 60 | 94,3 Mo |
| `09-temple-oblique-jour` (`p=0,54`) | `haute` | 59,9 FPS (`132 / 2,21 s`) | 16,7 / 16,8 ms | 324 | 2 834 042 | 60 | 93,7 Mo |

## 4. Laboratoire graphique isolé (`env-lab/`)

Mesure HUD en direct dans `env-lab/` (environnement seul, `1280×800`, profil `haute`, FFT 4 cascades + eikonal + Spray actifs) :
- **Cadence :** `60,0 fps (16,7 ms)`
- **Géométrie environnement seul :** `18 draw calls`, `588,7 k triangles` (`165 k` terrain + `90 k` océan FFT + `892` instances vég./roche + embruns + sanctuaire + navire + ciel/Voie lactée).
- **Erreurs console / réseau :** `0` / `0`.

## 5. Santé banc de test Intel & compatibilité WebXR future

- **Santé banc de test Intel post-qualification complète (5 suites séquentielles, ~2 min 52 s) :**
  - RAM disponible : `8 103 Mo` / `15 584 Mo`, thermique `Package id 0 = +77,0 °C` (seuil `100 °C`).
  - Nettoyage confinement R2 : `4/4 PASS`, `0` processus résiduel, `DIRS: NONE`.
- **Budget WebXR futur (documenté, non implémenté) :** la FFT 4 cascades s’exécute une seule fois par image (indépendante du rendu stéréo gauche/droite), le maillage océanique fixe est 100 % stéréo-compatible, la Voie lactée opère en directions 3D pures (`galMat * d`), et le lens flare est déjà gardé par `R_.xr?.isPresenting`.
