# ENVIRONMENT V2 — Plan de retour arrière (Rollback)

## Point de référence gelé

- **Branche stable Cosmos qualifiée :** `codex/cosmos-musee`
- **Commit exact de repli :** `6a6ec45b879d9ecd520035c35dfc93150fb07506` (build public validé par Dot en `d01a5d5`, correctif test-only `ExecStopPost` en `6a6ec45`)
- **Production distante :** jamais modifiée durant tout le cycle Environment V2 (HOLD explicite).

## Procédure de rollback immédiat (sans perte)

1. Revenir sur la branche qualifiée :
   ```bash
   git checkout codex/cosmos-musee
   ```
2. Vérifier l’intégrité exacte du build et des contrôles :
   ```bash
   git rev-parse HEAD   # doit afficher 6a6ec45b879d9ecd520035c35dfc93150fb07506
   node cosmos/analyse.mjs && node essais/cosmos.mjs
   python3 -B essais/construction.py
   ```
3. Aucun fichier des modèles (`docs/modeles/`), de la mécanique, de l’audio, des polices, des traductions (`src/i18n/`) ou du catalogue d’étoiles (`src/etoiles.bin`) n’est modifié par Environment V2 ; le retour à `codex/cosmos-musee` restaure l’environnement V1 à l’octet près en moins de 2 secondes.
