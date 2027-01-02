# Journal scientifique d’Anticythère Edu

## 2027-01-02 — Le décalage solaire et la compensation lunaire

Question issue du [laboratoire Cosmos](cosmos/README.md). À midi TT le 12 mai 205 av. J.-C., les écarts du Soleil vrai et de la Lune atteignent −31,08° et −30,89°. Leur différence vaut +0,19°. La bille de phase utilise le Soleil **moyen**, ce qui porte son erreur à +2,00°. Ce bon accord ponctuel résiste-t-il à 223 lunaisons ?

### Protocole reproductible

Base cebe45f. Exécuter depuis la racine `node cosmos/analyse.mjs`, puis `node etude-saros/analyse.mjs | diff -u etude-saros/resultats.json -`. Le premier contrôle la reconstruction. Le second lit les mêmes lois dans un contexte isolé et recoupe les dix dates témoins à 0,00001° près. Aucun réglage d’engrenage, de phase initiale ou de rendu.

Les quatre séries de [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) DE441 donnent les longitudes écliptiques apparentes de date au géocentre (31, Soleil 10, Lune 301). Jours juliens TT, calendrier julien proleptique. H205 place t = 0 le 28 avril −204 (JD 1646664,5), H178 le 22 décembre −177 (JD 1656763,5), à 0 h TT. Les dates testent deux origines conventionnelles. Les articles proposent des réglages plus complexes.

6 586 mesures quotidiennes par fenêtre, de J0 à J6585 inclus. Dernière colonne séparée à J6585,32, durée moyenne du [Saros selon la NASA](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros.html), par interpolation angulaire linéaire entre J6585 et J6586. Cette approximation ne date aucune éclipse. Les résidus signés R5 moins Horizons sont ramenés dans [−180°,180°[. Aucune série ne franchit la coupure. Phase = élongation orientée, sans latitude, et non fraction éclairée. Le seuil descriptif de 5° ne représente aucune tolérance antique.

| Origine et jours par tour | Soleil vrai min à max | Phase RMS | Jours à ±5° | Phase finale ≈ |
|---|---:|---:|---:|---:|
| H205, 365 | −33,46 à −26,93° | 30,89° | 10,04 % | +58,8° |
| H178, 365 | +90,61 à +101,36° | 36,80° | 7,03 % | +61,2° |
| H205, 365,2422 | −33,60 à −31,02° | 2,34° | 97,15 % | −1,3° |
| H178, 365,2422 | +90,52 à +97,00° | 10,63° | 32,33 % | +1,0° |

RMS désigne la racine de la moyenne des carrés. Voir les [résultats détaillés](etude-saros/resultats.json) pour les longitudes lunaires, les extrema et les premières et dernières fenêtres de 365 jours.

### Contre-expériences et résultats négatifs

1. **Origine angulaire.** R5 démarre mathématiquement à b = 0°. En H205 le Soleil apparent est déjà à 33,35°. L’écart solaire vrai moyen passe de −32,15° à −28,08° entre les premières et dernières fenêtres. Ajouter un secteur zodiacal de 30° aux deux aiguilles laisse une erreur solaire RMS de 1,50° et conserve exactement l’erreur de phase. Le script vérifie cette identité chaque jour. Aucune preuve d’une graduation décalée.
2. **Précession.** Le contrôle facultatif `python3 etude-saros/reperes.py` (pyerfa, numpy) projette une direction de latitude nulle du repère écliptique moyen de date vers J2000, modèle IAU 2006. La longitude augmente de 30,63° en H205 et 30,25° en H178. Passer seulement la référence moderne en J2000 aggraverait le déficit H205. Cette estimation géométrique néglige la nutation. Aucun repère J2000 établi pour les aiguilles.
3. **Échelle du temps.** Le moteur adopte 365 jours par tour. La relation métonique donne 223 × 19 × 365 / 235 = 6 580,87 jours, soit 4,45 jours d’avance sur le Saros moyen, environ 54° de phase moyenne. En H205 l’erreur moyenne passe de +0,77° à +52,17°. À titre diagnostique uniquement, injecter les mêmes instants divisés par 365,2422 (année tropicale approximative, aucune optimisation) donne 6 585,24 jours par tour de Saros. La dérive vient en grande partie de la conversion numérique du temps. La différence entre les deux signatures subsiste, même si leurs points finaux se ressemblent.
4. **Sans remise à zéro.** Sur exactement les dates de H178, conserver le départ H205 à 365 jours donne une phase RMS de 111,02° et un écart solaire moyen de −23,50°. Le choix du zéro change fortement le résultat. Les fenêtres indépendantes diffèrent aussi par l’état orbital réel de la Lune.

### Ce que contraignent les inscriptions

[Carman et Evans](https://doi.org/10.1007/s00407-014-0145-5) et [Jones, §§78, 90, 108, 153](https://dlib.nyu.edu/awdl/isaw/isaw-papers/17/) étayent 205 pour la série d’éclipses du cadran du Saros. La première opposition du 12 mai et l’origine calendaire vers la conjonction du 23 août sont distinctes. Les indices du calendrier métonique et des Jeux complètent cette chronologie. [Voulgaris et al.](https://arxiv.org/abs/2203.15045) proposent une initialisation en décembre 178 autour d’une éclipse annulaire et du solstice. Le laboratoire retrouve l’éclipse, mais le Soleil reste à 269,073° à la fin du 23 décembre TT. La convention de jour mérite vérification.

Les indices épigraphiques examinés favorisent 205 pour la séquence inscrite. Ils ne fixent ni le zéro de notre reconstruction, ni une date unique de mise en service. Les scores numériques ne départagent pas à eux seuls les propositions historiques. Aucune découverte archéologique revendiquée.

### Conservation et suite

Les fichiers texte ont une longitude en degrés par ligne. Pour refaire l’acquisition hors production, copier collecte.py dans un répertoire neuf et lancer `python3 collecte.py brut` depuis celui-ci. Conserver les réponses et leurs empreintes séparément. Chaque nouvelle entrée devra préciser hypothèse, données, version, critère, résultat et limites. Prochaine contre-épreuve proposée pour Dot, confronter les glyphes conservés et les heures inscrites aux deux calendriers avec les mêmes règles, en séparant les restitutions des lectures certaines.

## 2027-01-02 — Validation de la conversion temporelle du musée

Décision de simulation. Le repère astronomique par défaut H205 est le **12 mai 205 av. J.-C. à 12 h TT**, JD 1646679. Midi reprend le témoin du laboratoire, sans prétendre dater exactement l’opposition. Le premier mois a commencé le 28 avril à 0 h TT. Le 12 mai ne remet donc pas les engrenages à zéro. H178 conserve son origine au 22 décembre 178 à 0 h TT, JD 1656763,5. Ces deux conventions restent hypothétiques.

### Vérification avant intégration

Dans les deux séries DE441 déjà archivées, repérer chaque franchissement de 360° à 0° de la longitude solaire apparente. Par interpolation linéaire sur le jour, l’instant vaut d + (360 − λ[d]) / (360 + λ[d+1] − λ[d]). Chaque série contient 18 passages. Diviser la distance entre le dernier et le premier par 17 donne 365,242116 jours en H205 et 365,242336 jours en H178. Ce contrôle interne sur les équinoxes justifie l’approximation commune de 365,2422 jours à l’échelle étudiée. La durée réelle varie. Aucun ajustement aux résidus lunaires.

- Entraînement inchangé, t en tours. Les rapports donnent 19 × 365,2422 / 235 = 29,5302204 jours par lunaison moyenne, et 223 lunaisons en 6 585,23915 jours. Écart de −0,08085 jour, environ −1 h 56 min par rapport à 6 585,32 jours.
- Horloge du musée, JD TT = JD d’ouverture + (t − t d’ouverture) × 365,2422. Pour H205, t d’ouverture = 14,5 / 365,2422. Pour H178, t d’ouverture = 0. La rotation terrestre et les saisons utilisent la date absolue. La date de frise est locale. La longitude du lieu ne modifie pas les aiguilles.
- Le calendrier civil égyptien reste gradué en 365 divisions. Le laboratoire historique autonome garde ses valeurs par défaut pour reproduire l’expérience initiale. Le musée transmet explicitement sa durée d’année au comparateur.

### Contre-épreuve après intégration

Lancer `node essais/cosmos.mjs`. Le moteur progresse d’un jour TT par pas depuis le début de chaque première lunaison, avec un dernier pas de 0,32 jour. Le test contrôle chaque date, les passages solaires, les statistiques et la phase finale contre les résultats archivés en 90a6660. Les 6 586 dates quotidiennes donnent 6 398 jours dans ±5° pour H205 (RMS 2,34492°), 2 129 pour H178 (RMS 10,63267°). Les écarts finaux interpolés sont respectivement −1,30° et +1,04°. Les erreurs de longitude absolue subsistent. Aucune correction angulaire.

Les contrôles portent sur les fenêtres du journal. Ils ne valident ni la datation de l’objet ni les horaires inscrits. La comparaison épigraphique détaillée reste hors de cette finalisation. Voir [COSMOS.md](COSMOS.md) pour l’approximation stellaire après le dernier échantillon et la convention de retour après 76 tours.

### Mission 16, clôture P0 — traçabilité et contrôle indépendant

Version logicielle scellée c2bc223. Retour possible par extraction de l’arbre 90a6660 dans une copie isolée. Aucun changement de fabrication. Les séries H205 et H178 ont les mêmes conditions mécaniques initiales à t = 0, les mêmes jours relatifs et la même métrique. Les sujets historiques ne sont pas symétriques pour autant. Une opposition et une conjonction ne constituent pas le même événement. L’ouverture à midi est une convention d’interface, exclue du choix des fenêtres statistiques.

Seconde méthode de contrôle, indépendante du fichier DE441 du projet. [Jean Meeus, *Astronomical Algorithms*, chap. 27, table 27.A, p. 178](https://auass.com/wp-content/uploads/2021/01/Astronomical-Algorithms.pdf#page=186). Utiliser le polynôme du JDE0 de mars, années astronomiques, sans les termes périodiques de date précise. Les dix-huit printemps des deux fenêtres vont de −203 à −186 et de −176 à −159.

```python
def mars(an):
    y = an / 1000
    return 1721139.29189 + 365242.13740*y + .06134*y**2 + .00111*y**3 - .00071*y**4

for an in [-203, -176]:
    print((mars(an + 17) - mars(an)) / 17)
```

Résultats lissés de 365,242114 et 365,242117 jours. Ce sont des intervalles moyens entre équinoxes de mars, distincts de l’année tropicale moyenne sur toutes les longitudes. Ils corroborent l’échelle de conversion à environ huit secondes par tour. Ils ne justifient pas de dater une éclipse à cette précision.

Les séries proviennent de [Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html), centre 500@399, pas 1 jour TT, corps 10 et 301, paramètres complets dans [collecte.py](etude-saros/collecte.py). Les réponses originales et leurs empreintes sont conservées dans le dossier Ouchen 15-SAROS-90a6660. Les empreintes des données extraites, du banc et du moteur figurent dans le dossier de contre-recette 17. Le [banc](etude-saros/analyse.mjs) compare le Soleil vrai reconstitué au Soleil apparent et calcule la phase avec le Soleil moyen mécanique. La branche de contrôle phaseVraie substitue le Soleil vrai. La comparaison astronomique reste géocentrique. Aucune longitude géographique n’est déduite des résidus.

| Question | Statut à la clôture |
|---|---|
| Époque astronomique | H205 hypothétique par défaut, H178 alternative |
| Fabrication | Date non établie par ces essais |
| Latitude de configuration | Lieux simulés, aucune identification |
| Commanditaire | Indéterminé |
| Atelier | Indéterminé |
| Itinéraire du navire | Non étudié dans P0 |
| Date du naufrage | Hors de la portée de l’horloge |
| Saison du naufrage | Aucune inférence à partir du climat simulé |

Le volet P1 de la mission 16 reste au carnet de suivi. Aucune conclusion de provenance n’est intégrée au musée.
