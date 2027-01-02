# ENVIRONMENT V2 — Modèles physiques, océan, marée, navire et atmosphère

## 1. Géologie et bathymétrie (`src/env-monde.js`)

- **Relief karstique stratifié :** fonction déterministe continue `haut(x, z)` combinant distance signée à la côte `s`, gradins calcaires sub-horizontaux (`sin(21·p + 4·br)`), talus d’éboulis en pied de falaise (`s ∈ [0, 8 m]`), encoche d’érosion marine (`s ∈ [-0.5, 2.8 m]`), et crêtes multifractales (`ridge`) sur les îles égéennes lointaines (`1,4–3,8 km`).
- **Esplanade du sanctuaire :** alignée exactement sur la matrice du temple (`TX = -22`, `TZ = -738`, `TR = +0.62 rad`, échelle `1,35`), avec ancrage individuel de chaque bloc du péribole et contreforts d’*analemma* descendant dans le rocher (`min(-0.9, solLocal - 2.2)`).
- **Carte monde `384×384 RGBA` (`carteMonde`) :** précalculée au chargement sur le domaine `x ∈ [-480, +480] m`, `z ∈ [-1180, +40] m` :
  - `R` : distance signée à la côte `s` ;
  - `G` : altitude relief (utilisée par les ombres portées analytiques 5 pas `ombreRelief`) ;
  - `B` : bathymétrie positive `prof ∈ [0, 34 m]` ;
  - `A` : variation d’humidité / sol.

## 2. Océan Physique V2 — Simulation spectrale FFT 4 cascades & déferlement eikonal (`src/ocean-fft.js` + `src/exterieur.js`)

Adapté de **`IanCadle/Ultra-Water` (Licence MIT)** et couplé au site d’Anticythère :

- **FFT spectrale Tessendorf 4 cascades (`OCEAN_FFT.createSim`) :**
  - 4 cascades calibrées à l’échelle de la baie égéenne (**`280 / 52 / 10,5 / 2,0 m`**, ratios non entiers sans alignement de tuiles), empilées dans un atlas `N×4N` (`256²` desktop, `128²` mobile/léger, demi-cadence en profil `eco`) résolu par IFFT Stockham MRT (`RGBA16F` mipmappé).
  - Spectre JONSWAP + houle directionnelle (`cos-2s`) calibré Meltem égéen (`windSpeed = 7,4 m/s`, `fetch = 65 km`, `waveScale = 0,48`, `swellScale = 0,42`, `choppiness = 0,86`), avec dispersion gravito-capillaire (`ω² = g·k + (σ/ρ)·k³`) sur la cascade `2,0 m` et boucle sans dérive fp32 (`300 s`).
  - **Pentes & variance LEAN `(sx, sz, sx², sz²)`** : les mipmaps fournissent directement la variance sous-pixel + reste de Cox–Munk + anti-aliasing géométrique de Kaplanyan → rugosité physique `alpha`, Fresnel sensible à la rugosité (Lagarde), risées de vent (`wind slicks`) et paillettes solaires/lunaires Poisson (`uGlint`, désactivées en `eco`).
- **Solveur eikonal côtier (`bakeShoreMap`) :**
  - Précalculé une fois au démarrage sur la bathymétrie réelle d’Anticythère (`ENV_MONDE.terre`/`haut`/`profondeur`, domaine `1120×1120 m` centré sur la baie) : distance signée exacte EDT, temps de trajet `τ` (`|∇τ| = 1/c`, `c = √(g·depth)`), direction de réfraction `dir`, convergence des tubes de rayons + loi de Green, et abri sous le vent (`surf`) autour des falaises et pitons.
  - Les vagues ralentissent, se compriment, contournent les pitons, cambrent et déferlent (`uShoreWave = (0,42 m, 16 m)`) avec lèvre plongeante translucide et pelage irrégulier.
- **Écume multicouche Voronoi/choux-fleurs & embruns (`bakeFoamTexture`, `createSpray`) :**
  - Moutons au large pilotés par le Jacobien FFT (`t0, t1, t2`) avec récupération temporelle, déferlantes advectées en 2 phases à la vitesse de phase `c = ω/k`, dentelle résiduelle dérivante, jupes d’impact + traînées sous le vent autour des 4 pitons, sillage en V de Kelvin du navire, et embruns balistiques GPU sur les déferlantes (hors `eco`).
- **Optique égéenne & ressac sur roche :**
  - Absorption sélective de Beer-Lambert (`exp(-vec3(0.42, 0.068, 0.036) * depth)`), transition saphir profond → turquoise-aigue-marine en crique et sur les hauts-fonds calcaires, caustiques animées, SSS émeraude dans les crêtes fines rétroéclairées, et ressac irrégulier sur les falaises/pitons découvrant temporairement la roche humide luisante (`mr`).

## 3. Sous-système de micro-marée méditerranéenne (séparé des vagues)

- **Formule d’équilibre semi-diurne :**
  $$\eta_{\text{marée}}(p_0, \text{el}) = 0{,}14 \cos(4\pi(p_0 - \text{el})) + 0{,}06 \cos(4\pi p_0)\;\text{[m]}$$
  synchronisée sur l’heure solaire locale `p0` et l’élongation lunaire `el` fournies par le moteur existant (aucune altération de R5 ni de `Cosmos`).
- **Amplitude réaliste :** **±0,08 m en morte-eau** (quadratures `el = 0,25 / 0,75`) à **±0,20 m en vive-eau** (syzygies `el = 0 / 0,5`), cohérente avec le régime micro-tidal de la mer Égée. Ce niveau pilote à la fois la cote moyenne de la surface d’eau (`MER + maree`), la bande rocheuse intertidale humide et le niveau d’équilibre du navire.
- **Limite scientifique documentée :** il s’agit d’une approximation d’équilibre pédagogique, et non d’une prédiction marégraphique locale historique (qui dépend de la bathymétrie régionale, des constantes harmoniques locales et de la pression barométrique).

## 4. Couplage physique navire–océan (4 points — `WaterQuery` GPU PBO)

- À chaque image, les **4 points de coque** (proue `+9,5 m`, poupe `-9,5 m`, tribord `+3,4 m`, bâbord `-3,4 m`) sont soumis à `oceanFFT.query` (`WaterQuery` asynchrone PBO `readRenderTargetPixelsAsync`, sans blocage GPU), qui évalue **exactement** le même champ GPU `waterAt(q, vec3(0))` (4 cascades FFT + ondes côtières eikonales + inversion horizontale 4 pas + même `uOndeEch` en `eco`/`auto`/`haute`) que le maillage océanique rendu.
- Sur les 1–2 premières images avant le premier retour PBO (ou en test CPU hors WebGL), le secours `ENV_MONDE.echantillonMer` garantit une continuité immédiate (écart CPU/GPU Gerstner vérifié `< 0,02 mm`).
- Attitude amortie : pilonnement (moyenne des 4 points − `0,18 m`), tangage (`atan2(hProue - hPoupe, 19) * 0,82`), roulis (`atan2(hBabord - hTribord, 6,8) * 0,75`).

## 5. Atmosphère physique, Voie lactée galactique & ombres relief

- **Direction solaire unifiée (`ENV_MONDE.lumiereUnifiee`) :** un unique vecteur unitaire `soleilLum === soleilCiel` pilote à la fois le disque solaire dans la voûte céleste, les nuages, le spéculaire océanique, l’éclairage direct du relief/temple/végétation/navire et les ombres portées (`0,000000°` d’écart angulaire en tout point du cycle).
- **Ciel Rayleigh + Mie + Ozone :** masse d’air optique de Kasten-Young, diffusion Rayleigh dépendante de la hauteur, fonction de phase de Henyey-Greenstein (`g1 = 0,82`, `g2 = 0,96`), teinte crépusculaire et perspective aérienne modulée par l’altitude `exp(-alt/280)` sur les îles lointaines.
- **Voie lactée diffuse orientée et synchronisée (`voieLactee`, 0 draw call supplémentaire) :**
  - Base galactique IAU précessée à l’époque hellénistique moyenne (`-166 av. J.-C.`, `M_EQ_GAL`) alignée sur `src/etoiles.bin` (Sirius `b = -8,28°`, Arcturus `+69,01°`, Altair `-8,74°`) et multipliée en temps réel par la transposée exacte de `catalogue.material.uniforms.cadre` issue de `Cosmos.orienter` (`galMat = M_EQ_GAL · cadreᵀ`, rotation 90° exacte au changement d’axe Sud→Ouest, `errY = 0, dotX90 = 0, det = 1`).
  - Bande galactique diffuse avec bulbe Sagittaire–Scorpion, nuages du Cygne/Carène, Grand Rift sombre de poussières interstellaires, et **triple atténuation physique** : crépuscule/jour (`j.x`, `j.y`, `j.z`), Lune (phase `pl`, hauteur `Lm.y` et halo angulaire proche), et extinction/brume d’horizon (`d.y`, `brumeK`).
- **Nuages stratifiés :** double couche (cumulus + cirrus) avec auto-ombrage 2 pas vers `uSunCiel` et bordure argentée Mie.
- **Ombres portées du relief (`ombreRelief`) :** lancer de rayon 5 pas dans la carte d’altitude `carte.g` vers la direction solaire/lunaire unifiée (`uSunLum` / `uMoonCiel`, avec seuil rasant `dir.y < 0.03`).
