"""Construit le site dans docs/. construire.py [--public] [--sortie DOSSIER]
Tout vient de ce dépôt : src/ pour la page, le moteur et les textes, docs/modeles/ pour les six modèles, vérifiés et jamais réécrits.
Sans --public, chaque page porte noindex. Avec --public, seules les langues au statut canonique ou relue s'ouvrent aux moteurs de recherche."""
import sys, json, re, html, shutil, hashlib, base64, zlib
from pathlib import Path
import i18n
I = Path(__file__).resolve().parent; S = I / "src"; A = sys.argv[1:]; PUBLIC = "--public" in A; P = Path(A[A.index("--sortie") + 1]) if "--sortie" in A else I / "docs"
SITE = "https://anticythere.atsetop.be"; MOD = I / "docs/modeles"; ORDRE = ["original", "r1", "r2", "r3", "r4", "r5"]; P.mkdir(exist_ok=True, parents=True)
for l in (S / "modeles.sha256").read_text().splitlines():
    s, n = l.split(); assert hashlib.sha256((MOD / n).read_bytes()).hexdigest() == s, f"{n} a changé : arrêt"
def pieces(c):
    """Empreinte de chaque pièce d'une version : sommets, triangles et gravures, tels que la page les lit."""
    t = (MOD / f"{c}.js").read_text(); t = t[t.index(",") + 1:]; d, e = json.JSONDecoder().raw_decode(t); b = zlib.decompress(base64.b64decode(t[t.index('"', e) + 1:t.rindex('"')])); o = 0; R = {}
    for p in d["pieces"]: n = p["n"] * 6 + p["m"] * 4; R[p["nom"]] = hashlib.sha256(b[o:o + n] + json.dumps([p["lo"], p["ec"], p["g"]]).encode()).hexdigest(); o += n
    assert o == len(b); return R
E_ = {c: pieces(c) for c in ORDRE}; assert [len(E_[c]) for c in ORDRE] == [228, 122, 124, 134, 134, 134]; assert sum(E_["r4"][n] == E_["r5"][n] for n in E_["r5"]) == 122
change = {b: [n for n in E_[b] if E_[a].get(n) != E_[b][n]] for a, b in zip(ORDRE, ORDRE[1:]) if b != "r1"}      # R1 : presque tout est refait, rien à mettre en évidence
app = P / "app"; shutil.rmtree(app, ignore_errors=True); (app / "polices").mkdir(parents=True)
js = "/* Anticythère Edu, ATSETOP, CC BY 4.0. Moteur et lois de mouvement d'après taciclei (MIT). Océan FFT d'après IanCadle/Ultra-Water (MIT). Voir LICENCES. */\nwindow.ANTI.change=" + json.dumps(change, separators=(",", ":")) + ";\n" + "\n".join((S / f).read_text() for f in ("surface.js", "saisons.js", "env-monde.js", "ocean-fft.js", "exterieur.js", "decor-antique.js", "son.js", "moteur.js", "visite.js", "cosmos.js", "commandes.js"))
assert "http://" not in js and "https://" not in js, "aucun appel extérieur dans le moteur"
noms = re.findall(r"^(?:async )?function (\w+)", js, re.M); doubles = {n for n in noms if noms.count(n) > 1}
assert not doubles, f"deux fonctions du même nom : {doubles}"      # la seconde écraserait la première sans rien dire
(app / "atelier.js").write_text(js)
# Le banc et le musée partagent calculs et relevés. Les lois viennent du modèle courant.
lab = I / "cosmos"
reference = "(()=>{const R5={pos,get ecl(){return D.ecl}};\n" + (lab / "labo.js").read_text() + (lab / "horizons.js").read_text() + "Object.assign(Ciel.sites,Cosmos.sites);window.ANTI.cosmos={Ciel,JOURS}})();"
(app / "cosmos.js").write_text(reference)
shutil.copy(S / "etoiles.bin", app)
shutil.copy(I / "LICENCES/etoiles.md", app)
lexique = json.loads((S / "cosmos.json").read_text())
for f in ("three.min.js", "style.css", "accueil.js", "icone.svg"): shutil.copy(S / f, app)
for f in (S / "polices").iterdir(): shutil.copy(f, app / "polices")
VOIX = json.loads((S / "voix/voix.json").read_text()) if (S / "voix").exists() else {}       # durée de chaque chapitre, et début de la deuxième phrase
if VOIX: shutil.copytree(S / "voix", app / "voix", ignore=shutil.ignore_patterns("voix.json"))
if (S / "images").exists(): shutil.copytree(S / "images", app / "images")
V = "v=" + hashlib.sha256(b"".join((app / f).read_bytes() for f in ("atelier.js", "cosmos.js", "etoiles.bin", "three.min.js", "style.css", "accueil.js"))).hexdigest()[:10]
if P != I / "docs": shutil.copytree(MOD, P / "modeles", dirs_exist_ok=True)
L = i18n.construites(); TOUTES = i18n.langues(); ouverte = lambda l: PUBLIC and l["statut"] in ("canonique", "relue"); e = html.escape
SRC = json.loads((S / "sources.json").read_text()); PL = json.loads((S / "plateaux.json").read_text()); num = {s["id"]: i + 1 for i, s in enumerate(SRC)}; tpl = (S / "page.html").read_text(); OG = {"fr": "fr_FR", "en": "en_GB", "el": "el_GR", "nl": "nl_BE", "de": "de_DE", "es": "es_ES"}
assert set(ORDRE) == set(i18n.lire("fr")["versions"])
for l in L:
    c = l["code"]; X = i18n.lire(c); err, _ = i18n.controler(c); assert not err, (c, err[:5]); u, m = X["ui"], X["musee"]; dec = lambda x: str(x).replace(".", l["virgule"])
    ref = lambda s: re.sub(r" ?\[(S\d+)\]", lambda k: f'<a class="ref" href="#{k[1]}" aria-label="{e(m["q_titre"])} {num[k[1]]}">{num[k[1]]}</a>', e(s, False))
    lier = lambda s: re.sub(r" (?=[?!:;»])|(?<=«) ", "\u00a0", s) if c == "fr" else s       # pas de ponctuation seule en début de ligne
    pli = lambda t, P, ouvert=False: f'<details{" open" if ouvert else ""}><summary>{e(lier(t))}</summary>' + "".join(f"<p>{ref(lier(x))}</p>" for x in P) + "</details>"
    depot = f'<a href="{next(s["url"] for s in SRC if s["id"] == "S14")}">{e(u["projet_taciclei"])}</a>'
    menu = f'<details class="langues"><summary data-code="{c}" aria-label="{e(u["langue"])} : {l["nom"]}">{l["nom"]}</summary><div>' + (f'<input type="search" placeholder="{e(u["chercher_langue"])}" aria-label="{e(u["chercher_langue"])}">' if len(L) > 6 else "") + "".join(f'<a href="../{o["code"]}/" hreflang="{o["code"]}" lang="{o["code"]}" dir="{o.get("sens", "ltr")}" data-nom="{o["fr"]}"{" aria-current=page" if o is l else ""}>{o["nom"]}</a>' for o in L) + "</div></details>"
    B = {"code": c, "sens": l.get("sens", "ltr"), "V": V, "SITE": SITE, "TITRE": e(re.split("[,،:]", X["meta"]["titre"])[0]), "OGLOC": OG.get(c, c.replace("-", "_")), "LANGUES": menu,
         "ROBOTS": "" if ouverte(l) else '<meta name="robots" content="noindex">',
         "HREFLANG": "".join(f'<link rel="alternate" hreflang="{o["code"]}" href="{SITE}/{o["code"]}/">' for o in L if ouverte(o)) + (f'<link rel="alternate" hreflang="x-default" href="{SITE}/">' if PUBLIC else "") if ouverte(l) else "",
         "STATUT": f'<p class="avis">{e(u["statut_ia"])}</p>' if l["statut"] == "ia" else "",
         "VERSIONS": "".join(f'<li id="{v}"><img src="../app/images/{v}.jpg" alt="{e(X["versions"][v]["nom"])}" width="960" height="720" loading="lazy"><div><h3><b>{e(X["versions"][v]["nom"])}</b> {e(X["versions"][v]["titre"])}</h3><dl><dt>{e(m["e_p"])}</dt><dd>{e(X["versions"][v]["p"])}</dd><dt>{e(m["e_c"])}</dt><dd>{e(X["versions"][v]["c"])}</dd><dt>{e(m["e_r"])}</dt><dd>{e(X["versions"][v]["r"])}</dd></dl><a href="#explorer-{v}">{e(m["e_voir"].replace("{v}", X["versions"][v]["nom"]))}</a>{depot if v == "original" else ""}</div></li>' for v in ORDRE),
         "ENCYCLOPEDIE": "".join(f'<div class="theme"><h3>{e(m[g])}</h3><div class="plis">' + "".join(pli(*X["ency"][i], ouvert=i == 0) for i in r) + "</div></div>" for g, r in (("n_g1", range(4)), ("n_g2", range(4, 6)), ("n_g3", range(6, 9)), ("n_g4", range(9, 10)))),
         "QUESTIONS": "".join(pli(*x) for x in X["faq"]),
         "PLATEAUX": "".join(f'<tr{"" if p["numerique"] == "accepte" else " class=non"}><th scope="row">{p["id"]}</th><td>{dec(p["buse_mm"])} mm</td><td class="p" dir="ltr">{", ".join(p["pieces"])}</td><td>{dec(p["duree_h"])} h</td><td>{dec(p["masse_g"])} g</td><td>{e(m["ok"] if p["numerique"] == "accepte" else m["non"])}</td><td>{e(m["jamais"])}</td></tr>' for p in PL["plateaux"]),
         "REFS": "".join(f'<li id="{s["id"]}"><span lang="en" dir="ltr">{e(s["texte"])}</span> <a href="{s["url"]}" dir="ltr">{s["url"].split("//")[1]}</a></li>' for s in SRC),
         "PREPARATION": f'<details><summary>{e(u["en_preparation"])} ({len(TOUTES) - len(L)})</summary><p>' + ", ".join(f'<bdi lang="{o["code"]}">{o["nom"]}</bdi>' for o in TOUTES if o["statut"] == "preparation") + "</p></details>" if len(TOUTES) > len(L) else ""}
    B["TEXTES"] = json.dumps({"code": c, "cosmos": lexique.get(c, lexique["en"]), "virgule": l["virgule"], **{k: X[k] for k in ("ui", "groupes", "astres", "indicateurs", "cadrans", "pieces", "versions", "film")}, **({"narration": VOIX[c]} if c in VOIX else {})}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
    h = re.sub(r"\{\{([\w.]+)\}\}", lambda k: B[k[1]] if k[1] in B else (ref if k[1].startswith("musee.") else e)(X[k[1].split(".")[0]][k[1].split(".")[1]]), tpl)
    (P / c).mkdir(exist_ok=True); (P / c / "index.html").write_text(h)
codes = json.dumps([l["code"] for l in L]); rob = "" if PUBLIC else '<meta name="robots" content="noindex">'
(P / "index.html").write_text(f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Anticythère · Antikythera · Αντικύθηρα</title>{rob}<link rel="canonical" href="{SITE}/"><meta property="og:title" content="Anticythère · Antikythera · Αντικύθηρα"><meta property="og:image" content="{SITE}/app/images/partage.jpg"><meta property="og:url" content="{SITE}/"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="app/icone.svg"><link rel="stylesheet" href="app/style.css?{V}"></head><body class="bloc"><h1>Anticythère · Antikythera · Αντικύθηρα</h1><ul>{"".join(f'<li><a href="{l["code"]}/" hreflang="{l["code"]}" lang="{l["code"]}">{l["nom"]}</a></li>' for l in L)}</ul>
<script>(()=>{{const L={codes};let c;try{{c=localStorage.getItem("langue")}}catch{{}}if(!L.includes(c))c=(navigator.languages||[navigator.language]).map(n=>L.find(l=>n.toLowerCase()===l.toLowerCase())||L.find(l=>n.slice(0,2)===l)).find(Boolean)||"en";location.replace(c+"/"+location.hash)}})()</script></body></html>''')
(P / "credits.html").write_text(f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Crédits</title><meta http-equiv="refresh" content="0;url=fr/#sources"></head><body><p><a href="fr/#sources">Crédits et sources</a></p><p>Antikythera Mechanism reconstruction by taciclei, CC BY 4.0. R1–R5 geometry: ATSETOP, CC BY 4.0. Engravings of R3–R5: separate licences, some non-commercial, see licences/LISEZ-MOI.md. three.js, MIT.</p></body></html>')
(P / "404.html").write_text(f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>404</title><link rel="stylesheet" href="/app/style.css"></head><body class="bloc"><h1>404</h1><p><a href="/">Anticythère · Antikythera · Αντικύθηρα</a></p></body></html>')
(P / "robots.txt").write_text("User-agent: *\nAllow: /\n" + (f"Sitemap: {SITE}/sitemap.xml\n" if PUBLIC else ""))       # noindex est dans les pages : les bloquer ici empêcherait de le lire
(P / "sitemap.xml").unlink(missing_ok=True)
if PUBLIC: (P / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(f"<url><loc>{SITE}/{l['code']}/</loc></url>" for l in L if ouverte(l)) + "</urlset>")
# Enquête scientifique et glossaire V3, sans dépendance distante.
science=P/"science";science.mkdir(exist_ok=True)
(science/"index.html").write_text((S/"science.html").read_text().replace("{{ROBOTS}}",rob).replace("{{SITE}}",SITE).replace("{{V}}",V))
shutil.copy(I/"SCIENTIFIC-FINDINGS.md",science/"rapport.md")
for f in ("205-10.txt","205-301.txt","178-10.txt","178-301.txt","resultats.json"):shutil.copy(I/"etude-saros"/f,science/f)
(science/"SHA256SUMS").write_text("".join(f"{hashlib.sha256((science/f).read_bytes()).hexdigest()}  {f}\n" for f in ("rapport.md","205-10.txt","205-301.txt","178-10.txt","178-301.txt","resultats.json")))
if PUBLIC:
    sm=P/"sitemap.xml";sm.write_text(sm.read_text().replace("</urlset>",f"<url><loc>{SITE}/science/</loc></url></urlset>"))
shutil.copy(S / "plateaux.json", P); shutil.rmtree(P / "licences", ignore_errors=True); shutil.copytree(I / "LICENCES", P / "licences") if (I / "LICENCES").exists() else None; (P / ".nojekyll").touch()
print("public" if PUBLIC else "aperçu, noindex", "|", " ".join(l["code"] for l in L), "|", round(sum(f.stat().st_size for f in P.rglob("*") if f.is_file()) / 1e6, 1), "Mo")
