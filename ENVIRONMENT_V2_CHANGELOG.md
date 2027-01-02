# ENVIRONMENT V2 — Journal des modifications (`feat/environment-v2`)

Point de départ / rollback : branche `codex/cosmos-musee` au commit `6a6ec45b879d9ecd520035c35dfc93150fb07506`.

## Étape G0 — Audit forensique & cadrage (`1148cb5`)

- Création des documents fondateurs :
  - `ENVIRONMENT_V2_AUDIT.md` (registre des défauts P0/P1/P2 dont le mur droit flottant du temple D01 et la sur-exposition nocturne).
  - `ENVIRONMENT_V2_ART_DIRECTION.md` (palette méditerranéenne égéenne, distinction attestation / reconstruction).
  - `ENVIRONMENT_V2_ROADMAP.md` (plan séquentiel G0 → G9).
  - `ENVIRONMENT_V2_ROLLBACK.md` (procédure de retour instantané vers `6a6ec45`).
- Ajout du harnais déterministe `essais/env-v2-capture.mjs` (caméras fixes, instants simulés fixes, métriques JSON).

## Étapes G1 à G5 — Reconstruction physique, géométrique et atmosphérique (`131f9fd`)

- **`src/env-monde.js` (nouveau noyau partagé, inclus avant `src/exterieur.js` dans `construire.py`) :**
  - Terrain karstique stratifié multi-échelles (`haut`, `terre`, `pente`), esplanade `esp()` alignée exactement sur le repère du sanctuaire (`TX = -22`, `TZ = -738`, `TR = +0,62 rad`, échelle `1,35`).
  - Carte monde `384×384 RGBA` (`carteMonde`) encodant distance côte, altitude, bathymétrie `0..34 m` et variation de sol.
  - Spectre directionnel Gerstner 6 ondes (`VAGUES`), fonction d’échantillonnage `echantillonMer`, modèle de micro-marée méditerranéenne séparé (`maree`) et calcul unifié `lumiereUnifiee`.
- **`src/exterieur.js` (reconstruction complète de l’environnement) :**
  - **G1 :** Correction définitive du mur droit suspendu du temple (podium d’*analemma* et contreforts ancrés dans la roche, ancrage individuel des blocs du péribole et des cyprès sur `haut(wx, wz)`), calibration nocturne (flamme d’autel ramenée de ~8 m à ~1,4 m, atténuation locale, albédo marbre/calcaire recalibré, AO architecturale).
  - **G2 :** Maillage terrain 165 k triangles (falaise stratifiée, éboulis, encoche marine, plage de poche, bande intertidale humide, pitons sculptés), texture PBR triplanaire 512×512 anti-tiling, et 892 instances GPU (`InstancedMesh` : cyprès, pins d’Alep, maquis, blocs d’éboulis) animées au vent.
  - **G3 :** Océan Physique V2 sur maillage radial subdivisé (58,6 k triangles), déplacement Gerstner GPU 6 ondes, shoaling/atténuation bathymétrique, absorption Beer-Lambert, caustiques peu profondes, SSS des crêtes, Fresnel, écume de déferlement + anneaux rocheux + sillage de Kelvin, flottabilité navire 4 points (heave/pitch/roll) et voile déformée au vent.
  - **G4–G5 :** Ciel Rayleigh + Mie + Ozone, nuages stratifiés 2 couches auto-ombrés, perspective aérienne dépendante de l’altitude, ombres analytiques du relief (`ombreRelief` 5 pas), brume côtière discrète et garde stéréo WebXR sur le lens flare.

## Étapes G6 à G7 — Graphe de rendu, profils adaptatifs, laboratoire & préparation WebXR (`1268f38`)

- **`src/moteur.js` :** recalibration de `UnrealBloomPass(0.24, 0.48, 1.25)` pour préserver la netteté et éviter les halos excessifs.
- **`src/exterieur.js` :** adaptation dynamique des profils de qualité (`eco` 45 % = 402 instances, `auto` 80 % = 714 instances, `haute` 100 % = 892 instances) et API d’inspection `window.ENV_V2`.
- **`env-lab/` (nouveau laboratoire graphique isolé, hors interface visiteur) :** `index.html`, `lab.js`, `style.css`, `README.md` — 6 caméras préréglées + orbite libre, 12 sous-systèmes commutables, 10 vues diagnostiques (normales, profondeur, albédo, rugosité, AO, éclairage seul, ombres, Gerstner, bathymétrie, filaire), bascule Bloom/ACES, HUD temps réel.
- **Documentation & qualification :** `ENVIRONMENT_V2_RENDER_GRAPH.md` (incluant compatibilité et blocages WebXR futurs), `ENVIRONMENT_V2_PHYSICS.md`, `ENVIRONMENT_V2_ASSET_LICENSES.md`, `essais/env-v2-qualif.mjs`.

## Étapes G8 à G9 — Clôture des réserves du rapport 11 (Dot) & qualification finale (commit final)

- **Réserve 1 (P1 — Soleil/éclairage) :** unification stricte `soleilLum === soleilCiel` dans `src/env-monde.js` (`0,000000°` d’écart à midi, au coucher et à l’horizon ; suppression de la branche à signe `Z` inversé et du bornage rasant).
- **Réserve 2 (P1 — Mesure FPS & draw calls) :** bascule des benchmarks (`essais/env-v2-capture.mjs`, `essais/env-v2-qualif.mjs`) sur les vraies images rendues (`window.images`) et ajout de `essai.statRendu` avant post-traitement dans `src/moteur.js` et `src/commandes.js`, avec comparaison directe contre la baseline `6a6ec45`.
- **Réserve 3 (P1 — Couplage océan–navire en `eco`) :** partage de `U.onde.value` (`0,75` en `eco`, `1,0` en `auto`/`haute`), échantillonnage bilinéaire CPU `profCarte()` identique au GPU `carteMonde`, bornes `[0,06, 1]` et `distFade` unifiés (écart mesuré `0,0000091 m` sur `t = 0..120 s`).
- **Réserve 4 (P2 — Micro-marée) :** correction de la documentation et des assertions (`±0,08 m` morte-eau, `±0,20 m` vive-eau) dans `ENVIRONMENT_V2_PHYSICS.md`, `ENVIRONMENT_V2_ART_DIRECTION.md`, `ENVIRONMENT_V2_AUDIT.md`, `essais/env-v2-qualif.mjs`.
- **Correctif `env-lab/index.html` :** ajout du `<link rel="icon" href="../src/icone.svg">` (suppression du 404 favicon).
- **Livrables G9 (`c1b408f`) :** `ENVIRONMENT_V2_BENCHMARKS.md`, `ENVIRONMENT_V2_ACCEPTANCE.md`, `ENVIRONMENT_V2_CHANGELOG.md`, dossier de contre-recette archivé pour Dot.

## Étape G9+ — Voie lactée galactique synchronisée & Océan spectral FFT Ultra-Water (MIT)

- **Checkpoint intermédiaire conservé (`f5bbddf`) :** mer mouvementée 3 échelles procédurale + déferlement/écume/ressac + Voie lactée synchronisée Cosmos (point de repli intermédiaire avant FFT).
- **Voie lactée diffuse galactique (`src/exterieur.js`, 0 draw call supplémentaire) :**
  - Base galactique précessée à l’époque `-166 av. J.-C.` (`M_EQ_GAL`) alignée sur `src/etoiles.bin` (`G4-MW1` : Sirius `-8,28°`, Arcturus `+69,01°`, Altair `-8,74°`) et synchronisée en direct sur `Cosmos.orienter` (`galMat = M_EQ_GAL · cadreᵀ`, `G4-MW2` : rotation 90° exacte Sud→Ouest, `errY = 0, dotX90 = 0, det = 1`).
  - Triple atténuation physique vérifiée : crépuscule/jour, Lune (phase + hauteur + halo proche), extinction/brume d’horizon.
- **Intégration `IanCadle/Ultra-Water` (MIT) dans `src/ocean-fft.js` + `src/exterieur.js` :**
  - Simulation FFT spectrale Tessendorf 4 cascades (`280 / 52 / 10,5 / 2,0 m`, `256²` desktop / `128²` mobile, demi-cadence en `eco`) calibrée Meltem égéen à l’échelle de la baie.
  - Solveur eikonal côtier `bakeShoreMap` sur la bathymétrie réelle d’Anticythère : ralentissement, compression, réfraction autour des pitons et falaises, lèvres de déferlement plongeantes et abri sous le vent.
  - Texture procédurale Voronoi/choux-fleurs (`bakeFoamTexture`), écume advectée en 2 phases, jupes d’impact pitons, sillage Kelvin du navire, embruns GPU sans état (`Spray`, hors `eco`), et ressac irrégulier découvrant la roche humide luisante (`mr`).
  - Optique égéenne saphir-turquoise (Beer-Lambert + caustiques + SSS crêtes + Fresnel Lagarde + paillettes Poisson hors `eco`) et flottabilité navire 4 points sur requête GPU asynchrone PBO (`WaterQuery`).
  - Qualification complète sur banc de test Intel : `env-v2-qualif` **14/14**, `recette-cosmos` **15/15**, `confinement` **4/4**, `construction.py` **14/14**, `30,5 / 51,9 / 52,6 FPS` rendus réels (`eco / auto / haute`), `60,0 FPS` dans `env-lab/`.
  - Attribution MIT documentée dans `ENVIRONMENT_V2_ASSET_LICENSES.md` et `construire.py`.
- **Distinction braises / étoiles (`src/decor-antique.js`) :** braises des lampadaires réduites en taille et en course (`170–265 mm`), forme irrégulière allongée orange-cuivre → rouge sombre strictement confinée autour des deux flammes ; poussière d’atelier écartée de l’axe de la fenêtre et atténuée à zéro la nuit pour ne jamais mimer des étoiles dans la voûte céleste.
