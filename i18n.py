"""Catalogues de langue. i18n.py            contrôle toutes les langues construites
i18n.py sceller LANGUE   note que LANGUE correspond au français actuel. À lancer seulement après avoir revu les textes signalés.
Le français est canonique. Une traduction est périmée quand son texte français a changé depuis le dernier sceau."""
import json, re, sys, hashlib
from pathlib import Path
I = Path(__file__).resolve().parent / "src/i18n"; SCEAUX = I / "sceaux.json"
lire = lambda c: json.loads((I / f"{c}.json").read_text())
def plat(d, p=""):
    if isinstance(d, str): return {p: d}
    return {k: v for a, b in (d.items() if isinstance(d, dict) else enumerate(d)) for k, v in plat(b, f"{p}.{a}" if p else str(a)).items()}
h = lambda s: hashlib.sha256(s.encode()).hexdigest()[:12]
langues = lambda: json.loads((I / "langues.json").read_text())["langues"]
construites = lambda: [l for l in langues() if l["statut"] != "preparation"]
nombres = lambda s: sorted(re.findall(r"\d+(?:\.\d+)?", re.sub(r"(?<=\d)[,٫](?=\d)", ".", re.sub(r"\{\w+\}|\[S\d+\]", "", s))))
# un siècle s'écrit en chiffres romains ou arabes selon la langue ; un nombre peut s'écrire en lettres : signalé, pas bloquant
def controler(c, sceaux=None):
    f, t = plat(lire("fr")), plat(lire(c)); E, A = [], []
    E += [f"clé manquante : {k}" for k in f if k not in t] + [f"clé en trop : {k}" for k in t if k not in f] + [f"texte vide : {k}" for k, v in t.items() if not v.strip()]
    for k in f.keys() & t.keys():
        for nom, r in (("variable", r"\{\w+\}"), ("source", r"\[S\d+\]")):
            if sorted(re.findall(r, f[k])) != sorted(re.findall(r, t[k])): E.append(f"{nom} différente : {k}")
        if nombres(f[k]) != nombres(t[k]): A.append(f"nombres à vérifier : {k} {nombres(f[k])} / {nombres(t[k])}")
        if c != "fr" and len(f[k]) > 24 and f[k] == t[k]: E.append(f"non traduit : {k}")
    if c != "fr":
        s = (sceaux if sceaux is not None else json.loads(SCEAUX.read_text()) if SCEAUX.exists() else {}).get(c, {})
        E += [f"traduction périmée : {k}" for k in f if s.get(k) != h(f[k])]
    return E, A
if __name__ == "__main__":
    if sys.argv[1:2] == ["sceller"]:
        s = json.loads(SCEAUX.read_text()) if SCEAUX.exists() else {}; s[sys.argv[2]] = {k: h(v) for k, v in plat(lire("fr")).items()}
        SCEAUX.write_text(json.dumps(s, indent=0, sort_keys=True)); print("scellé :", sys.argv[2])
    mal = 0
    for l in construites():
        E, A = controler(l["code"]); mal += len(E); print(l["code"], l["statut"], len(plat(lire(l["code"]))), "textes,", len(E), "erreurs,", len(A), "à vérifier"); [print("  ", x) for x in E[:12] + A]
    sys.exit(bool(mal))
