# Contribuer

## Relire ou ajouter une langue
Une traduction relue par une personne qui parle la langue est l'aide la plus utile aujourd'hui.

1. Copiez `src/i18n/fr.json` vers `src/i18n/CODE.json` et traduisez les valeurs, jamais les clés.
2. Gardez les nombres, `{variables}`, références `[S05]`, DOI et noms de version. Une hypothèse doit rester une hypothèse. Les inscriptions antiques ne se traduisent pas.
3. Suivez `src/i18n/GLOSSAIRE.md`.
4. Dans `src/i18n/langues.json`, passez le statut à `ia` ou `relue`. `relue` demande une relecture humaine complète ; indiquez qui l'a faite dans votre proposition.
5. Lancez `python3 i18n.py sceller CODE`, puis `python3 i18n.py`.

Quand un texte français change, les traductions concernées sont signalées comme périmées et la construction s'arrête.

## Essayer un plateau
**La campagne n'est pas ouverte.** Aucun fichier imprimable n'est publié. Quand elle ouvrira, chacun pourra adopter un plateau et publier son résultat, réussi ou non. A03 et A19 ne sont pas validés et n'en feront pas partie.

Ne publiez ni adresse, ni visage, ni numéro de série. Un essai raté est un résultat utile.

## Corriger un fait historique
Indiquez la source, avec la page ou le DOI. Précisez si elle atteste, reconstruit ou suppose.
