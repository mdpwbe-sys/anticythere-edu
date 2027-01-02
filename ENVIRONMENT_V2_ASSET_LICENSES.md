# ENVIRONMENT V2 — Origine et licences des actifs

## 1. Nouveaux actifs et modules introduits par Environment V2

**Aucun actif binaire externe, aucune texture téléchargée, aucun modèle 3D tiers ni aucune dépendance réseau n’a été introduit par Environment V2.**

L’ensemble des éléments nouveaux est autonome et généré localement :
- `src/env-monde.js` (ATSETOP, CC BY 4.0) : fonctions topographiques, bathymétriques, micro-marée et éclairage solaire/lunaire unifié.
- `src/ocean-fft.js` (adapté de **IanCadle/Ultra-Water**, **Licence MIT**, Copyright (c) 2026 Humpalumps ; fonctions de hachage `hash12`/`hash22` d’après **Dave Hoskins — Hash without Sine**, **Licence MIT**, Copyright (c) 2014 David Hoskins) : simulation spectrale FFT Tessendorf 4 cascades (Stockham MRT), solveur eikonal côtier `bakeShoreMap`, texture procédurale d’écume Voronoi/choux-fleurs, requête asynchrone GPU `WaterQuery` et embruns côtiers sans état.
- `src/exterieur.js` (ATSETOP, CC BY 4.0 + intégration surface océanique d’après IanCadle/Ultra-Water, MIT) : texture procédurale calcaire `DataTexture`, carte monde `DataTexture`, géométries procédurales du sanctuaire, pitons, végétation instanciée, océan radial FFT, navire, Voie lactée galactique et shaders GLSL.
- `env-lab/` (ATSETOP, CC BY 4.0) : laboratoire graphique développeur autonome (hors build public `docs/`).

## 2. Actifs existants préservés à l’identique (inchangés depuis `6a6ec45`)

| Actif | Provenance | Licence | Statut V2 |
|---|---|---|---|
| Modèles 3D `docs/modeles/*.js` (Original, R1–R5) | `taciclei` (original) + ATSETOP (R1–R5) | CC BY 4.0 / gravures séparées (`LICENCES/LISEZ-MOI.md`) | **Inchangé (SHA256 vérifié)** |
| Moteur cinématique (`local`, `pos`) | D’après `taciclei` (`LICENCES/taciclei-code-MIT.txt`) | MIT | **Inchangé** |
| Three.js (`src/three.min.js`) | Three.js authors | MIT | **Inchangé** |
| Catalogue d’étoiles (`src/etoiles.bin`) | HYG 4.1 — David Nash / Astronexus (`LICENCES/etoiles.md`) | CC BY-SA 4.0 | **Inchangé (SHA256 vérifié)** |
| Éphémérides `cosmos/horizons.js` | NASA/JPL Horizons DE441 (`cosmos/sources.sha256`) | Domaine public / NASA | **Inchangé** |
| Scans matières atelier (`src/images/matieres/`) | Poly Haven (`LICENCES/LISEZ-MOI.md`) | CC0 1.0 | **Inchangé** |
| Polices, audio de visite, traductions (`src/i18n/`) | ATSETOP / sources documentées | Voir `LICENCES/LISEZ-MOI.md` | **Inchangé** |
