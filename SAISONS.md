# Heritage Engine · saisons de l’atelier

## Audit et limites

Dans 9795f4c, Cosmos donnait déjà le jour julien TT, la latitude, le temps solaire moyen local et le temps sidéral. Le moteur utilisait une sinusoïde journalière constante. Le Soleil graphique et la lumière de env-monde.js suivaient cette courbe. Dans exterieur.js, couleurs, seuils de nuages et vent ne tenaient pas compte du jour de l’année. Les vagues et les mouvements de feuillage disposent de leur propre temps court pour l’animation.

Le changement conserve t comme seule date. Le fichier src/saisons.js expose profils, soleil(jd, lat, theta), climat(profil, longitudeSolaire) et calcul(instant). Les dates sont en JD TT, les angles en degrés et la durée du jour en heures. Les villes sélectionnent un site d’observation et un climat, sans remplacer le paysage grec. Les cinq sites fonctionnent aussi pour les comparaisons DE441 dans le musée. Le banc 2D reste inchangé.

## Calcul astronomique

Approximation de la longitude solaire de date par anomalie moyenne et équation du centre, puis déclinaison et angle horaire à partir du temps sidéral déjà calculé. Voir la présentation des [équations solaires NWP SAF](https://nwp-saf.eumetsat.int/site/download/documentation/rad_sim/user_documentation/RadSim_UserGuide.pdf#page=74). Jour géométrique entre passages du centre au niveau de l’horizon, sans réfraction, rayon solaire ni masque du relief. Les trajectoires graphiques conservent leur projection stylisée. Le disque et ses lumières partagent la hauteur saisonnière. Les modes Jour et Nuit forcés restent des réglages de présentation.

|Site|Solstice de juin|Solstice de décembre|
|---|---:|---:|
|Rhodes|14,52 h|9,48 h|
|Athènes|14,68 h|9,32 h|
|Ambracie|14,80 h|9,20 h|
|Alexandrie|14,06 h|9,94 h|
|Syracuse|14,59 h|9,41 h|

Aux deux équinoxes géométriques les cinq sites donnent 12 h. La comparaison de 130 longitudes solaires avec les dix jours de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) du laboratoire donne un écart maximal de 0,00310° arrondi par excès. La sélection des jours et les incertitudes sur la rotation terrestre interdisent d’extrapoler cette précision à toute la chronologie. La boucle pédagogique des 76 ans reste une réinitialisation de la date, sans correction artificielle des rouages.

## Interprétation climatique

Moyenne thermique, amplitude, réserve d’eau et renforcement estival du vent sont des paramètres artistiques des profils. Les courbes continues illustrent un été méditerranéen sec, un hiver plus humide et une floraison printanière, avec un renforcement estival possible en Égée inspiré des [vents étésiens](https://www.bankofgreece.gr/RelatedDocuments/chapter_I.pdf#page=36). Aucun relevé quotidien antique ou attribution historique. La température indiquée est un ordre de grandeur saisonnier. Humidité, sécheresse, nuages et floraison sont des indices sans unité.

La végétation et la floraison passent par les matériaux des instances et des plateaux. Brume, assombrissement de la roche, nébulosité, voiles, feuillage, moutonnement et rugosité marine utilisent les mêmes coefficients lissés. Le spectre FFT et la bathymétrie restent ceux du candidat. Le vent module les petites vagues non résolues et l’écume, sans régénérer les cascades ni changer la flottabilité. Pas de scène dupliquée, texture supplémentaire, nouvelle caméra, API distante ou dépendance XR. Le filtre visuel est distinct de la date calculée.

## Reproduction

- Lancer `node essais/saisons.mjs`, `node essais/cosmos.mjs` et `node cosmos/analyse.mjs`.
- Générer les fichiers statiques avec `python3 -B construire.py --public`. Cette commande ne les publie pas.
- Sur banc de test Intel uniquement, avec garde thermique et un seul navigateur confiné à la fois, utiliser essais/recette-cosmos.mjs, essais/env-v2-qualif.mjs et essais/recette-saisons.mjs. Le dernier compare quatre jours proches des longitudes cardinales à la même heure moyenne locale et les cinq sites à t constant.
- La simulation de format mobile ne qualifie ni un iPhone physique ni un casque WebXR.
