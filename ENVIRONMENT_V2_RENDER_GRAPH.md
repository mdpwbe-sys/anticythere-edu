# ENVIRONMENT V2 — Graphe de rendu modulaire & compatibilité WebXR (Phase 15–17)

## 1. Architecture de la boucle par image

La mise à jour de simulation est strictement séparée du rendu par œil :

1. **Simulation (1× par frame, avant rendu) :**
   - Horloge mécanique compensée (`avancerTemps`) + astronomie Cosmos (`Cosmos.projeter`, `Cosmos.instant`).
   - Lumière unifiée (`ENV_MONDE.lumiereUnifiee(J, el)` → `uSunLum`, `uSunCiel`, `uMoonCiel`, irradiances `lc`, `lmc`, `la`, `lb`).
   - Sous-système de micro-marée méditerranéenne (`ENV_MONDE.maree(p0, el)` → uniforme `maree`).
   - Solveur de flottabilité navire 4 points (`ENV_MONDE.echantillonMer` ×4 → pose `navGroup`, matrice `uNav`, vecteur sillage `nef` / `nefVel`).
   - Qualité adaptative (densité `InstancedMesh`, volumétrie, amplitude d’ondes selon `eco` / `auto` / `haute`).

2. **Graphe de rendu ordonné (Three.js WebGL2, HDR `HalfFloatType`) :**

| Passe | `renderOrder` | Tampons / Mode | Rôle & contenu |
|---|---:|---|---|
| **P0 · Ombres atelier** | — | ShadowMap `PCFSoftShadowMap` (1024/2048) | Ombre portée directionnelle de la machine et de l’établi (mise à jour conditionnelle sur mouvement). |
| **P1 · Intérieur & machine** | `0..1` | Couleur HDR + Depth | Machine d’Anticythère (PBR + `SURFACE` triplanaire) et salle-bibliothèque (grès, chêne, papyrus, vases, lampes). |
| **P2 · Géométrie extérieure opaque** | `2` | Couleur HDR + Depth (`loin()`) | Terrain karstique stratifié, 4 pitons sculptés, sanctuaire dorique + *analemma*, végétation & rochers instanciés (`InstancedMesh`), coque & voile du navire, mouettes. Chaque shader évalue : albédo PBR, normales triplanaires, AO de contact, ombres relief 5 pas (`ombreRelief`), éclairage direct soleil/lune + voûte + rebond mer + feu d’autel, perspective aérienne & brume côtière. |
| **P3 · Océan physique V2** | `3` | Couleur HDR + Depth (`loin()`) | Maillage radial subdivisé avec déplacement Gerstner 6 ondes GPU + shoaling bathymétrique, normales capillaires 7 octaves filtrées par `fwidth`, absorption Beer-Lambert, caustiques peu profondes, diffusion sous-surfacique de crête (SSS), Fresnel sur la voûte Rayleigh/Mie, scintillement GGX soleil/lune, écume côtière + sillage Kelvin + vague d’étrave. |
| **P4 · Voûte céleste & atmosphère** | `4` | Couleur HDR (`z = 0.999999·w`) | Diffusion Rayleigh + Mie (Henyey-Greenstein) + ozone crépusculaire, nuages stratifiés avec auto-ombrage 2 pas et frange Mie, disque solaire, Lune cratérisée en phase réelle, rayons rasants subtils. |
| **P5 · Ciel Cosmos (HYG + R5 + DE441)** | `5` | Additif / Alpha, `depthTest: true`, `depthWrite: false` (`z = 0.9999985·w`) | 2 865 étoiles HYG 4.1 (1 100 en `eco`), 5 repères mécaniques R5, marqueur facultatif DE441 (losange cyan, 10 jours uniquement). |
| **P6 · Flammes & particules** | `5..6` | Additif, `depthWrite: false` | Flammes des lampes/torches intérieures et flamme sacrificielle de l’autel (~1,4 m), poussières/étincelles atelier. |
| **P7 · Reflet d’objectif** | `9` | Additif, `depthTest: false` | Reflet solaire discret masqué par la baie et la machine ; **automatiquement coupé en diagnostic et en WebXR (`R.xr.isPresenting`)**. |
| **P8 · Post-traitement HDR** | — | `EffectComposer` (`HalfFloatType`, MSAA 0/2/4×) | `RenderPass` → `UnrealBloomPass(0.24, 0.48, 1.25)` → `OutputPass` (`ACESFilmicToneMapping`, exposition `1.02`). En `eco`, rendu direct sans `EffectComposer` (la scène reste équilibrée même sans post-traitement). |

## 2. Profils de qualité adaptatifs & budget WebXR (G7)

| Profil | Cible | DPR | MSAA | Végétation | Volumétrie | Post-traitement |
|---|---|---|---|---|---|---|
| **Discovery (`eco`)** | Mobile / faible GPU / référence budget Quest | ≤ 1,0–1,5 | 0× | 45 % instances | Coupée (sauf labo) | Direct (sans Bloom) |
| **Immersive (`auto`)** | Bureau / portable standard | ≤ 1,5–2,0 | 2–4× | 80 % instances | Active | HDR Bloom + ACES |
| **Ultra (`haute`)** | GPU dédié (RTX 3090 / desktop) | ≤ 2,0–3,0 | 4× | 100 % instances | Active | HDR Bloom + ACES |
| **Cinematic (`env-lab`)** | Laboratoire développeur / capture | Max natif | 4× | 100 % instances | Active | HDR Bloom + ACES |

## 3. Compatibilité architecturale WebXR (préparation sans implémentation)

### Acquis déjà compatibles WebXR
- **Échelle métrique réelle préservée** : salle en millimètres (`1 u = 1 mm`), monde extérieur en mètres (`G.scale = 1000`), horizon naturellement à hauteur d’yeux.
- **Shaders par œil (zéro hypothèse monoscopique)** : `loin(p)` et `ffAutel` déduisent la position caméra via `inverse(modelViewMatrix)` et projettent via `projectionMatrix` de la caméra active (œil gauche / œil droit). `coqueMat` et `voileMat` appliquent `uNav * inverse(modelViewMatrix)`.
- **Simulation séparée du rendu** : `majDehors(t, J, el)` s’exécute une seule fois par image avant le rendu.
- **Raycasting & interaction conservés** : `THREE.Raycaster` et le maillage des pièces restent standard.
- **Sécurité confort stéréo** : le reflet d’objectif plein écran (`reflet-soleil`) est automatiquement désactivé si `R.xr.isPresenting`.

### Points d’attention / blocages futurs documentés pour WebXR
1. **`EffectComposer` en stéréo WebXR :** Three.js `EffectComposer` ne gère pas nativement le rendu stéréo multi-vues WebXR sans adaptation (rendu direct WebXR sans composer — déjà validé par notre chemin `eco` — ou migration future vers WebGPURenderer / multiview post-processing).
2. **Projection `loin()` en stéréoscopie :** `gl_Position.z = gl_Position.w - 2.0 * near` place l’extérieur à la profondeur infinie du depth buffer : à > 40 m (falaises, mer, temple), la disparité binoculaire réelle est < 0,09° (quasi nulle, donc confortable), mais un futur mode « survol VR proche » nécessitera d’augmenter `cam.far` ou de passer à un rendu 2 passes (monde lointain puis atelier) si l’utilisateur sort physiquement de l’atelier.
3. **Interfaces DOM HTML (tiroir Cosmos, étiquettes 2D, barre) :** en WebXR immersif, les superpositions HTML ne s’affichent pas sans `dom-overlay` (limité en VR) ; une future interface VR devra projeter les fiches scientifiques Cosmos/DE441 dans un panneau *world-space* (canvas/mesh 3D) consommant les mêmes données JSON.
4. **Budget frame-time autonome (Meta Quest / Pico 72–90 Hz = 11–13,8 ms pour 2 yeux) :** le profil `Discovery (eco)` (sans Bloom, 45 % végétation, 1 100 étoiles) fournit la base cible ; il faudra en outre réduire les segments océan/terrain sur GPU mobile XR (`leger = true`) et surveiller le fill-rate du shader d’eau sur les deux yeux.
5. **PCVR Linux (poste principal · RTX 3090) :** dépendra du runtime OpenXR Linux (WiVRn / Monado / SteamVR) et de la prise en charge WebXR du navigateur cible sous Wayland/Hyprland.
