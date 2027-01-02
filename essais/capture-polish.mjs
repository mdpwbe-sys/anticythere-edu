// Captures avant/après du polish final : balcon hellénistique (ras du rebord, vers le bas, panoramique, nuit, mobile),
// pitons ancrés + déferlement/écume/embruns + mouettes articulées en mouvement.
// Usage : node essais/capture-polish.mjs --etiquette avant|apres [--sortie DOSSIER]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dors, ouvrir, servir } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const ETIQ = arg("--etiquette", "apres");
const DOCS = arg("--docs", join(ICI, "../docs"));
const SORTIE = arg("--sortie", join(ICI, "sortie/polish"));
mkdirSync(SORTIE, { recursive: true });

const tJour = (36 + (((0.54 - 0.92947800926) % 1) + 1) % 1) / 365;
const tNuit = (44 + (((0.98 - 0.92947800926) % 1) + 1) % 1) / 365;

const VUES = [
  // 1. Debout à hauteur d'homme SUR le balcon (z = -2850 mm, y = +860 mm = 1,64 m du sol), vue dégagée sur la baie
  { nom: "01-balcon-ras-rebord-jour", t: tJour, cam: (e, y0) => ({ az: 0, el: 0.14, x: 0, y: y0 + 860 * e, z: -2860 * e, d: 12 * e, f: 52 }) },
  // 2. Penché vers le bas depuis le balcon (vérifie dalle, parapet plein, falaise et vagues brisantes directement dessous)
  { nom: "02-balcon-vers-bas-jour", t: tJour, cam: (e, y0) => ({ az: 0.04, el: 0.92, x: 0, y: y0 + 860 * e, z: -3020 * e, d: 12 * e, f: 56 }) },
  // 3. Panoramique gauche extrême depuis le balcon (vérifie continuité falaise/mer/façade à +82° sans bord coupé)
  { nom: "03-balcon-panoramique-jour", t: tJour, cam: (e, y0) => ({ az: 1.38, el: 0.14, x: 400 * e, y: y0 + 860 * e, z: -2920 * e, d: 12 * e, f: 58 }) },
  // 4. Balcon et baie de nuit à hauteur d'homme + lampes du navire & reflets dans l'eau
  { nom: "04-balcon-nuit", t: tNuit, cam: (e, y0) => ({ az: -1.36, el: 0.14, x: -400 * e, y: y0 + 860 * e, z: -2920 * e, d: 12 * e, f: 58 }) },
  // 4b. Zoom nocturne navire (lampes à huile abritées + reflet tremblant dans l'eau)
  { nom: "04b-navire-lampes-nuit", t: tNuit, cam: (e, y0) => ({ az: -0.055, el: 0.08, x: 0, y: y0 + 560 * e, z: -2100 * e, d: 920 * e, f: 16 }) },
  // 5. Pitons proches + vagues + écume + mouettes (zoom jour)
  { nom: "05-piton-vagues-mouettes", t: tJour, cam: (e, y0) => ({ az: 0.115, el: 0.105, x: 0, y: y0 + 520 * e, z: -2100 * e, d: 920 * e, f: 16 }) },
];

const b = await ouvrir({ gpu: true, mem: "2G", cpu: "175%", duree: "10min" });
const S = await servir(DOCS);
const rapport = { etiquette: ETIQ, vues: [], erreurs: [] };

try {
  // Desktop 1280×800
  const p = await b.page({ l: 1280, h: 800, dpr: 1 });
  await p.aller(S.url + "/fr/#explorer-r5");
  await p.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
  await p.js("document.querySelector('#q-haute')?.click(); if(!document.querySelector('#antique').checked) document.querySelector('#antique').click(); essai.pauser(false);");
  await dors(500);

  for (const v of VUES) {
    await p.js(`(()=>{
      const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
      const c=(${v.cam.toString()})(e, y0);
      Object.assign(essai.cible, c); Object.assign(essai.C, c);
      essai.t=${v.t};
    })()`);
    await dors(450);
    const out = join(SORTIE, `${ETIQ}-${v.nom}.png`);
    await p.photo(out);
    rapport.vues.push(out);
  }

  // Contrôle en mouvement (2 images espacées de 1,4 s sur le piton + mouettes)
  await p.js(`(()=>{
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    Object.assign(essai.cible, { az: 0.08, el: 0.095, x: 0, y: y0 + 520 * e, z: -2100 * e, d: 920 * e, f: 22 });
    Object.assign(essai.C, essai.cible);
    essai.t=${tJour};
  })()`);
  await dors(400);
  await p.photo(join(SORTIE, `${ETIQ}-06-mouvement-a.png`));
  await dors(1400);
  await p.photo(join(SORTIE, `${ETIQ}-07-mouvement-b.png`));
  rapport.erreurs.push(...p.erreurs);
  await p.fermer();

  // Mobile 390×844 dpr 2 : vue balcon / baie
  const pm = await b.page({ l: 390, h: 844, mobile: true, dpr: 2 });
  await pm.aller(S.url + "/fr/#explorer-r5");
  await pm.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
  await pm.js(`(()=>{
    if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
    essai.pauser(false);
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    Object.assign(essai.cible, { az: 0, el: 0.24, x: 0, y: y0 - 180 * e, z: -2750 * e, d: 1000 * e, f: 52 });
    Object.assign(essai.C, essai.cible);
    essai.t=${tJour};
  })()`);
  await dors(500);
  await pm.photo(join(SORTIE, `${ETIQ}-08-balcon-mobile.png`));
  rapport.erreurs.push(...pm.erreurs);
  await pm.fermer();
} finally {
  S.fermer();
  await b.fermer();
}

writeFileSync(join(SORTIE, `${ETIQ}-rapport.json`), JSON.stringify(rapport, null, 2));
console.log(JSON.stringify({ etiquette: ETIQ, captures: rapport.vues.length + 3, erreurs: rapport.erreurs.length }));
process.exit(rapport.erreurs.length ? 1 : 0);
