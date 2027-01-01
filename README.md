# ATSETOP Anticythère Edu

La machine d'Anticythère en 3D, dans un petit musée numérique gratuit et non commercial, https://anticythere.atsetop.be : une visite guidée, six versions à comparer, des sources. Aucun serveur, aucun compte, aucune mesure d'audience.

*The Antikythera Mechanism in 3D: a guided tour, six versions to compare, and sources. No server, no account, no tracking.*

![L'atelier](src/images/partage.jpg)

Ce modèle est une reconstruction moderne, pas l'objet antique. **Rien n'est encore imprimé.** Les fichiers de `docs/modeles/` servent à l'affichage : ils ne sont pas imprimables.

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
| `src/visite.js`, `commandes.js` | La visite guidée et les boutons |
| `src/i18n/` | Les textes, un fichier par langue |
| `src/plateaux.json` | Les 39 plateaux de la R5 et leur statut |

## Langues
Français, anglais, grec, néerlandais, allemand, espagnol. Sauf le français, ce sont des traductions assistées par IA **que personne n'a encore relues**. Le registre `src/i18n/langues.json` prévoit 31 langues. Pour en ajouter une, voir `CONTRIBUTING.md`.

## Crédits et licences
*Antikythera Mechanism reconstruction by taciclei*, CC BY 4.0, modifié par ATSETOP (R1 à R5).

**Il n'y a pas de licence unique.** La géométrie est sous CC BY 4.0. Une partie des gravures de la R4 et de la R5 suit *Almagest* 7(1), sous CC BY-NC 4.0 : pas d'usage commercial. Détail : `LICENCES/LISEZ-MOI.md`.
