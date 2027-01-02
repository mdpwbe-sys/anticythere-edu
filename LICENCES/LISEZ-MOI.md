# Licences et provenance

Projet éducatif gratuit et non commercial. **Il n'y a pas de licence unique** : chaque contribution garde la sienne. Ce document est une analyse d'ATSETOP, pas un avis juridique.

## En bref : que puis-je réutiliser ?
| Élément | Licence |
|---|---|
| Modèles Original, R1, R2 | CC BY 4.0 |
| Modèles R3, R4, R5 **sans leurs gravures** | CC BY 4.0 |
| Gravures de la R3 : zodiaque, mois égyptiens, parapegme | CC BY-SA 4.0 |
| Gravures de la R4 et de la R5 corrigées d'après *Almagest* | CC BY-NC 4.0, **pas d'usage commercial** |
| Autres gravures | CC BY 4.0, d'après Jones 2020, Freeth 2014, Freeth et al. 2021 |
| Cartes de chêne et de grès du décor | CC0 1.0, Poly Haven |
| Code et textes du site, reste du décor, narration | CC BY 4.0, ATSETOP |
| Lois de mouvement, three.js | MIT |
| Polices | SIL OFL 1.1 |

Un fichier `r4.js` ou `r5.js` entier, une image ou une vidéo où ces gravures se lisent : suivez la condition la plus stricte, donc **pas d'usage commercial**.

## Trois couches dans une gravure
1. **Le texte antique.** Écrit il y a environ deux mille ans : domaine public. Les lettres que l'on voit sur les fragments n'appartiennent à personne.
2. **La lecture et la restitution modernes.** Déchiffrer, compléter un mot perdu, placer une lettre à son degré : c'est le travail des éditeurs. Selon les pays, il peut être protégé. Dans le doute, nous le traitons comme protégé et suivons la licence publiée.
3. **Notre contribution.** Mise en page, gravure en 3D, choix des lignes, chiffres 1 à 4 du cadran callippique, calculs : ATSETOP, CC BY 4.0. Elle ne change pas la licence de la couche 2.

## Gravures, une par une
| Gravure | R3 | R4 et R5 |
|---|---|---|
| Noms du zodiaque | Wikipédia | mêmes noms, relus sur [A] |
| Lettres-index du zodiaque | 11, déduites du parapegme | 24, placées d'après [A] |
| Mois égyptiens | Wikipédia | [A] : ΕΠΕΙΦ au lieu de ΕΠΙΦΙ |
| Parapegme, plaques haute et basse | Wikipédia, recoupé avec *Current Epigraphy*, 24/09/2008 | corrigé d'après [A] : ordre des lignes, verbes, jours |
| Mois corinthiens, années, jeux, exeligmos | Jones 2020 | Jones 2020, contrôlés sur [B] |
| Jours sautés du calendrier | absents | [B] : 8 lus, 14 calculés par la règle |
| Éclipses : mois, astre, heure | Freeth 2014 | corrigées d'après [B] : cases 8, 13, 61, 67, 72, 119, 120, 125, et marques jour ou nuit |
| Noms des planètes | édition du couvercle arrière | inchangés |
| Couvercle arrière | lignes II.3 à II.24 : Jones 2020 ; lignes I.15 à I.30 : Freeth et al. 2021 | cinq lignes corrigées d'après [C] |
| Callippique Α à Δ | ajout ATSETOP, hypothèse | inchangé |
| Couvercle avant | non gravé | non gravé |

- **[A]** Bitsakis, Jones. *The Front Dial and Parapegma Inscriptions*. Almagest 7(1), 2016, 68–137. [10.1484/J.ALMAGEST.5.110734](https://doi.org/10.1484/J.ALMAGEST.5.110734), CC BY-NC 4.0
- **[B]** Anastasiou, Bitsakis, Jones, Steele, Zafeiropoulou. *The Back Dial and Back Plate Inscriptions*, 138–215. [10.1484/J.ALMAGEST.5.110735](https://doi.org/10.1484/J.ALMAGEST.5.110735), CC BY-NC 4.0
- **[C]** Bitsakis, Jones. *The Back Cover Inscription*, 216–249. [10.1484/J.ALMAGEST.5.110736](https://doi.org/10.1484/J.ALMAGEST.5.110736), CC BY-NC 4.0
- **Wikipédia** : « Antikythera mechanism », [révision 1394212234](https://en.wikipedia.org/w/index.php?oldid=1394212234) du 31/12/2026, CC BY-SA 4.0. Le passage du parapegme est le même dans la révision précédente.
- **Jones 2020** : [ISAW Papers 17](https://dlib.nyu.edu/awdl/isaw/isaw-papers/17/), CC BY 4.0. **Freeth 2014** : [PLoS ONE 9(7) e103275](https://doi.org/10.1371/journal.pone.0103275), CC BY 4.0. **Freeth et al. 2021** : [Scientific Reports 11, 5821](https://doi.org/10.1038/s41598-021-84310-w), CC BY 4.0.

Modifications par rapport aux éditions : texte en capitales sans accents ni signes éditoriaux, lacunes montrées par des points, choix de lignes, espaces réduites.

## Autres éléments
| Élément | Auteur | Source, révision | Licence | Modifié |
|---|---|---|---|---|
| Géométrie de `original.js` | taciclei | [antikythera-mechanism](https://github.com/taciclei/antikythera-mechanism), `b202f29` | CC BY 4.0 | Non ; coordonnées arrondies à 1/65 535 de chaque pièce |
| Géométrie de `r1.js` à `r5.js` | taciclei, puis ATSETOP | même source | CC BY 4.0 | Oui : montage, curseurs, cadrans, boîtier, impression |
| Lois de mouvement, `src/moteur.js` | taciclei, réécrites par ATSETOP | `build/am/kinematics.py` | MIT | Oui |
| Texte sur les papyrus du décor | extrait du couvercle arrière | voir plus haut | comme la gravure | Oui |
| Décor, paysage, ciel, textures et sons | ATSETOP | calculés par `src/decor-antique.js`, `exterieur.js`, `surface.js`, `son.js` ; aucun fichier extérieur | CC BY 4.0 | |
| Océan spectral FFT et shaders adaptés | Humpalumps / IanCadle ; David Hoskins (fonctions de hachage) | [Ultra-Water](https://github.com/IanCadle/Ultra-Water), [Hash without Sine](https://www.shadertoy.com/view/4djSRW) | [MIT](ultra-water-MIT.txt) | Oui, adaptation locale ATSETOP |
| Narration de la visite | ATSETOP | voix de synthèse, [Qwen3-TTS 1.7B](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign) (Apache 2.0), dessinée d'après une description écrite ; aucune personne réelle imitée ; fichiers `src/voix/` | CC BY 4.0 | |
| `src/three.min.js` | auteurs de three.js | 0.180.0 | MIT | Assemblé |
| `src/polices/texte.woff2` | The Commissioner Project Authors | [Google Fonts](https://github.com/google/fonts/tree/main/ofl/commissioner) | SIL OFL 1.1 | Réduite |
| `src/polices/titre.woff2` | Greek Font Society | [Google Fonts](https://github.com/google/fonts/tree/main/ofl/gfsdidot) | SIL OFL 1.1 | Réduite et renommée « Anticythere Titre », car le nom d'origine est réservé |

Aucune photo de musée, aucun scan moderne, aucun fichier d'impression n'est inclus. Les couleurs de certitude viennent du modèle de taciclei.

## Textures photographiques de l’atelier

Les fichiers de `src/images/matieres/` proviennent des jeux de textures de [Poly Haven sous CC0](https://polyhaven.com/license).

- `chene-*` reprend [Oak Wood Planks](https://polyhaven.com/a/oak_wood_planks) de Dimitrios Savva.
- `gres-*` reprend [Sandstone Blocks 05](https://polyhaven.com/a/sandstone_blocks_05) de Rob Tuytel.

Les originaux JPEG ont été redimensionnés et recompressés. Les suffixes numériques indiquent la résolution de l’albédo, `n` désigne la normale OpenGL et `r` la rugosité. Les cartes sont distribuées avec le site. Les autres détails de surface sont calculés localement.
