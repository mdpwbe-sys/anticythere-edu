// Capture rapprochée déterministe des rouleaux de papyrus (bibliothèque + établi) pour comparaison avant/après.
// Usage : node essais/capture-rouleaux.mjs --etiquette avant|apres [--sortie DOSSIER]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dors, ouvrir, servir } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const DOCS = join(ICI, "..", "docs");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ETIQ = arg("--etiquette", "avant");
const SORTIE = arg("--sortie", join(ICI, "sortie/rouleaux"));
mkdirSync(SORTIE, { recursive: true });

const S = await servir(DOCS);
const b = await ouvrir({ gpu: true, mem: "2G", cpu: "175%", duree: "5min" });
try {
  const p = await b.page({ l: 1280, h: 800, dpr: 1 });
  await p.aller(S.url + "/fr/#explorer-r5");
  await p.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
  await dors(500);
  await p.js(`(()=>{
    document.querySelector('#q-haute').click();
    if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
    essai.pauser(false);
    // Jour lumineux (12h30) pour une lecture nette de la matière papyrus dans l'atelier
    essai.t=(36+(((.54-0.92947800926)%1)+1)%1)/365;
  })()`);
  await dors(500);

  // Vue 1 : Gros plan oblique sur les casiers de la bibliothèque avant-gauche (x ≈ -1400, y ≈ +220, z ≈ -1660)
  await p.js(`(()=>{
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    // Cible dans les casiers avant-gauche à hauteur des yeux, caméra légèrement oblique pour voir spirales, fibres, bords et étiquettes
    Object.assign(essai.cible,{az:-0.34,el:0.08,x:-1310*e,y:y0+235*e,z:-1640*e,d:470*e,f:34});
    Object.assign(essai.C,essai.cible);
  })()`);
  await dors(450);
  await p.photo(join(SORTIE, `${ETIQ}-01-bibliotheque-proche.png`));

  // Vue 2 : Très gros plan sur 4 casiers (spirales, liens en lin, étiquettes grecques, rouleaux partiellement déroulés)
  await p.js(`(()=>{
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    Object.assign(essai.cible,{az:-0.26,el:0.05,x:-1240*e,y:y0+165*e,z:-1620*e,d:290*e,f:32});
    Object.assign(essai.C,essai.cible);
  })()`);
  await dors(450);
  await p.photo(join(SORTIE, `${ETIQ}-02-casiers-detail.png`));

  // Vue 3 : Gros plan sur les 3 rouleaux empilés sur l'établi
  await p.js(`(()=>{
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    Object.assign(essai.cible,{az:0.48,el:0.32,x:-620*e,y:y0+32*e,z:-180*e,d:260*e,f:34});
    Object.assign(essai.C,essai.cible);
  })()`);
  await dors(450);
  await p.photo(join(SORTIE, `${ETIQ}-03-etabli-rouleaux.png`));

  if (p.erreurs.length || p.echecs.length) {
    console.error("ERREURS:", p.erreurs, p.echecs);
    process.exitCode = 1;
  }
  await p.fermer();
} finally {
  S.fermer();
  await b.fermer();
}
