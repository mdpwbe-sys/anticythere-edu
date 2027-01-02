# ATSETOP Anticythère Edu V3

[Enquête scientifique et glossaire](https://anticythere.atsetop.be/science/) · [Journal scientifique](SCIENTIFIC-FINDINGS.md) · [Notes V3](RELEASE-V3.md). La version V3 concerne le musée ; la reconstruction mécanique reste R5.

La machine d'Anticythère en 3D, dans un petit musée numérique gratuit et non commercial, https://anticythere.atsetop.be : une visite guidée et racontée, une encyclopédie, six versions à comparer, des réponses aux questions et des sources. Aucun serveur, aucun compte, aucune mesure d'audience.

*The Antikythera Mechanism in 3D: a narrated guided tour, an encyclopedia, six versions to compare, questions and answers, and sources. No server, no account, no tracking.*

![L'atelier](src/images/partage.jpg)

Ce modèle est une reconstruction moderne, pas l'objet antique. **Rien n'est encore imprimé.** Les fichiers de `docs/modeles/` servent à l'affichage : ils ne sont pas imprimables.

## Le projet
Le but est de construire ensemble une machine qui fonctionne, à partir de la reconstruction libre de [taciclei](https://github.com/taciclei/antikythera-mechanism). ATSETOP l'adapte à l'impression 3D, version après version. Notre [fork](https://github.com/mdpwbe-sys/antikythera-mechanism) de son dépôt garde le lien avec l'original et servira à lui proposer des corrections. Chacun pourra un jour imprimer un plateau, le mesurer et partager son résultat.

**Où en est-on ?** 37 plateaux sur 39 passent le contrôle numérique. La fabrication à plusieurs n'est pas ouverte, et les fichiers à imprimer ne sont pas encore publiés.

**Aider dès maintenant :** signaler une erreur, relire une traduction, améliorer le code ou proposer une source. Voir `CONTRIBUTING.md`.

*Goal: build a working machine together, from taciclei's open reconstruction. Printing is not open yet; you can already report errors, review translations, improve the code or suggest sources.*

## Construire
Python 3, sans dépendance.

```
python3 i18n.py           # contrôle les langues
python3 construire.py --public   # écrit docs/ ; sans --public : aperçu, noindex
node essais/essais.mjs    # essais dans Chromium
```

`docs/` est généré, sauf `docs/modeles/` et `docs/CNAME`. Ne corrigez jamais une page de `docs/` à la main. `construire.py` vérifie l'empreinte des six modèles et s'arrête si l'un d'eux a changé.

## Contenu
| Fichier | Rôle |
|---|---|
| `src/page.html`, `style.css`, `accueil.js` | La page du musée, lisible sans 3D |
| `src/moteur.js` | Modèles, mouvement, caméra, temps |
| `src/decor-antique.js` | L'atelier imaginaire et sa lumière |
| `src/exterieur.js`, `surface.js`, `son.js` | Le paysage, les matières et l'ambiance sonore, calculés |
| `src/visite.js`, `commandes.js` | La visite guidée, sa narration et les boutons |
| `src/voix/` | La narration, un fichier par chapitre et par langue |
| `src/i18n/` | Les textes, un fichier par langue |
| `src/plateaux.json` | Les 39 plateaux de la R5 et leur statut |

## Langues
Français, anglais, grec, néerlandais, allemand, espagnol. Sauf le français, ce sont des traductions assistées par IA **que personne n'a encore relues**. Le registre `src/i18n/langues.json` prévoit 31 langues. Pour en ajouter une, voir `CONTRIBUTING.md`.

## Crédits et licences
*Antikythera Mechanism reconstruction by taciclei*, CC BY 4.0, modifié par ATSETOP (R1 à R5).

**Il n'y a pas de licence unique.** La géométrie est sous CC BY 4.0. Une partie des gravures de la R4 et de la R5 suit *Almagest* 7(1), sous CC BY-NC 4.0 : pas d'usage commercial. Détail : `LICENCES/LISEZ-MOI.md`.

## Contact
ATSETOP, contact@atsetop.be
