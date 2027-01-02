# ENVIRONMENT V2 — Phase 00 Baseline & Visual Forensics Audit (G0)

- **Baseline commit :** `6a6ec45b879d9ecd520035c35dfc93150fb07506` (`codex/cosmos-musee`, Cosmos R1/R2/R3 qualifié)
- **Branche isolée :** `feat/environment-v2`
- **Banc de capture :** banc de test Intel (`ANGLE (Intel, Mesa Intel(R) Graphics (ADL GT2), OpenGL ES 3.2)`, Chromium confiné `systemd-run --user`, 1280×800 dpr=1, `calme=true`)
- **Script reproductible :** `essais/env-v2-capture.mjs` (8 vues fixes : baie jour / coucher / crépuscule / nuit, téléobjectif temple & mur droit jour / nuit, mer & littoral coucher, atelier complet jour).

## 1. Architecture actuelle (V1)

- **Moteur :** Three.js WebGL2 (`src/three.min.js`, 719 567 octets), `EffectComposer` + `RenderPass` + `UnrealBloomPass(0.3, 0.55, 1.15)` + `OutputPass`, `ACESFilmicToneMapping` (exposure `1.02`), `PCFSoftShadowMap`.
- **Échelle :** L’atelier (`src/decor-antique.js`) est en millimètres (`1 u = 1 mm`) ; l’extérieur (`src/exterieur.js`) est un sous-groupe `G` scalé par `1000` (`1 u = 1 m`), mer à `MER = -38 m`, temple à `(-22, +22, -738) m` (`TR = 0.62 rad`, échelle `1.35`), navire en orbite elliptique autour de `(20, -38, -500) m`.
- **Projection lointaine (`loin(p)`) :** `gl_Position.z = gl_Position.w - 2.0 * near` pour contourner le `far = 9000` mm de la caméra d’atelier sans changer le frustum de la machine (ingénieux et à préserver !), avec `renderOrder` (`2` terrain/bâti/pitons/barque/mouettes, `3` mer, `4` voûte céleste, `5` nuage d’étoiles HYG + planètes R5 + repère DE441, `6` flamme d’autel, `9` reflet d’objectif).
- **Métriques G0 mesurées sur banc de test Intel (1280×800) :**
  - Temps de chargement initial 3D : ~2 s ; poids total atelier transféré ~10,5 Mo (dont modèles & textures atelier).
  - Frame time médian / P95 (caméra & instant fixes, profil `haute`) : **16,7 ms / 16,8 ms (59,9 FPS)** sur les 8 vues ; 33 textures GPU ; tas JS 88,8–99,3 Mo.
  - Note métrique : `EffectComposer` réinitialise `R.info.render` sur le quad final d’`OutputPass` (`calls=1, tris=1`) ; le banc V2 ajoutera une sonde avant post-traitement pour mesurer les vrais draw calls et triangles de scène.

## 2. Registre des défauts visuels et structurels

| ID | Priorité | Catégorie | Observation forensique (code + captures G0) |
|---|---|---|---|
| **D01** | **P0** | Géométrie flottante | **Mur d’enceinte droit du temple suspendu dans le vide** (`baseline-05-temple-mur-droit-jour.png`, `baseline-06-temple-nuit.png`). Dans `src/exterieur.js`, les blocs du péribole (`x = ±16`, `z ∈ [-25, 31]`, scalés `1.35` → `21,6 m × 41,85 m`) débordent de l’esplanade `esp` (`17 m × 34 m`) et sont posés à `y` constant sans échantillonner `haut(x, z)`. Ciel visible sous le mur droit. |
| **D02** | **P0** | Géométrie flottante | **Blocs tombés et cyprès du sanctuaire non ancrés au terrain** (`exterieur.js` L126–127) : 26 icosaèdres et 5 cyprès placés à `y` local fixe jusqu’à `60 m` du centre sans échantillonner `haut(wx, wz)` ; soubassement du temple limité à `-6,2 m` sans terrasse de soutènement en bord de falaise. |
| **D03** | **P0** | Éclairage / Luminosité | **Temple surexposé la nuit et délavé le jour** (`baseline-05`, `baseline-06`, `baseline-04`). La flamme d’autel (`PlaneGeometry(5, 8)` = **8 m de haut**) et sa lueur non ombrée `26/(14 + 0.16 d²)` illuminent tout le temple et la falaise en orange vif la nuit. Le jour, `MB * 1.32 * 1.14 * (lc+la)` dépasse l’énergie physique, sans AO de colonnade ni ombres propres. |
| **D04** | **P0** | Océan plat | **Mer réduite à 1 seul quad de 2 triangles** (`PlaneGeometry(90000, 16000)`). Aucun déplacement de sommet, silhouette de houle nulle, zéro réfraction/absorption physique par profondeur réelle, bandes spéculaires sinusoïdales artificielles au coucher (`baseline-02`, `baseline-03`), aucune marée. |
| **D05** | **P0** | Physique navire | **Navire découplé de l’océan** (`exterieur.js` L164) : tangage/roulis/pilonnement par simples sinus arbitraires (`sin(t*.7)`, `sin(t*.8)`, `sin(t*.63+1)`), sans lien avec le champ de vagues, sillage analytique plat, voile statique. |
| **D06** | **P1** | Cohérence lumière | **Direction solaire contradictoire** : le soleil visible dans la voûte est au fond de la baie (`-Z`), mais `U.L` fixe `+0.62` en `Z` (éclairage frontal depuis l’arrière de l’atelier), annulant le contre-jour, les volumes et la profondeur. |
| **D07** | **P1** | Ciel & atmosphère | **Dégradé artificiel au lieu de diffusion physique** (`voute(d)` à 3 couleurs, `brume` exponentielle uniforme sans diffusion de Mie ni perspective aérienne par altitude). Îles lointaines aplaties en silhouettes grises. Nuages réduits à un simple bruit `nua` sans éclairage solaire ni relief. |
| **D08** | **P1** | Végétation | **Arbres géométriques primitifs** (`ConeGeometry` à 7 faces pour les cyprès, 3 `IcosahedronGeometry` pour les pins), statiques (sans vent), absence de maquis, oliviers, graminées, éboulis et cailloux littoraux. |
| **D09** | **P1** | Terrain & PBR | **Texture rocheuse unique étirée** (`384×384`), répétition visible sur les falaises proches (`baseline-01`), absence d’éboulis en pied de falaise, d’encoches d’érosion littorale, de zones de galets/sable et de transition humide liée au niveau d’eau. |
| **D10** | **P2** | Ombres & contact | **Absence d’ombres portées et d’occlusion de contact** sur l’extérieur (temple/rocher, blocs/sol, arbres/sol, coque/eau) et absence de laboratoire graphique isolé pour inspecter chaque passe indépendamment. |
| **D11** | **P2** | Captures / Outils | Vue `07-mer-navire-coucher` en G0 cadrée légèrement trop haut (`el = -0.075` → temple au lieu du navire) ; à recadrer sur la crique et le navire pour les comparaisons G3–G8. |

## 3. Critères d’acceptation mesurables (Environment V2)

1. **Zéro géométrie flottante** vérifié en téléobjectif sous plusieurs angles (mur droit, péribole complet, terrasse, blocs, végétation).
2. **Cohérence lumineuse physique** : même vecteur soleil/lune pour ciel, nuages, falaises, temple, mer, reflets et brume ; temple calibré de jour comme de nuit (flamme d’autel à l’échelle humaine ~1,2 m, atténuation réaliste).
3. **Océan V2 réel** : maillage subdivisé avec déplacement Gerstner GPU multi-fréquences, shoaling bathymétrique, absorption Beer-Lambert, diffusion de crête, écume de déferlement/rochers et sous-système de marée micro-tidale méditerranéenne (±0,08 m morte-eau à ±0,20 m vive-eau) synchronisé à l’élongation lunaire sans altérer R5.
4. **Couplage navire–océan** : flottabilité 4 points échantillonnant le même champ de vagues que le GPU, cohérence ligne de flottaison, sillage/vague d’étrave et gonflement de voile au vent.
5. **Budget performance & non-régression** : ≥ 55 FPS (1280×800 fixe banc de test Intel) sur `eco`/`auto`, ≥ 45–59 FPS sur `haute`, tas JS maîtrisé, 0 erreur console/réseau, 0 régression Cosmos R1/R2/R3, mécanique, narration, 6 langues et `essais/construction.py`.
