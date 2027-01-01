"""Construit le site. construire.py [DOSSIER_FABRICATION]
Le moteur 3D, les lois de mouvement et les modèles viennent du dépôt de fabrication, sans copie modifiée ici. Ce dépôt n'apporte que le décor et l'habillage."""
import sys, shutil, subprocess
from pathlib import Path
I = Path(__file__).resolve().parent; F = Path(sys.argv[1]) if len(sys.argv) > 1 else I.parent / "fabrication-3d-rc"; P = I / "docs"; P.mkdir(exist_ok=True)
subprocess.run([sys.executable, "-B", F / "pieces/anticythere/outils/versions-page.py", F / "studio12/web/three.min.js", P / "index.html", I / "decor-antique.js"], check=True)
h = (P / "index.html").read_text()
for a, b in (('"anticythere/"+cle', '"modeles/"+cle'), ("<title>Anticythère, toutes les versions</title>", '<title>La machine d\'Anticythère, dans un atelier antique</title><meta name="description" content="La machine d\'Anticythère en 3D, à sa vraie taille, avec ses vrais rapports d\'engrenages. Simulation éducative."><meta name="robots" content="noindex"><link rel="icon" href="data:,">'),
             ('<span id="credit"></span>', '<span id="credit"></span> <a href="credits.html" style="color:#d3a443">Crédits et sources</a>.')):
    assert h.count(a) == 1, a; h = h.replace(a, b)
(P / "index.html").write_text(h.replace("NEPTUNE", "notre imprimante")); shutil.copy(I / "credits.html", P); (P / ".nojekyll").touch(); shutil.rmtree(P / "modeles", ignore_errors=True); (P / "modeles").mkdir()
for f in sorted((F / "apercu/anticythere/atelier/anticythere").glob("*.js")): shutil.copy(f, P / "modeles")
print(sum(f.stat().st_size for f in P.rglob("*") if f.is_file()) // 10**6, "Mo")
