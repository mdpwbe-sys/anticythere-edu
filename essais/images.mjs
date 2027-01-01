// Images du site, tirées de la scène elle-même. node essais/images.mjs, puis python3 construire.py
import { servir, ouvrir, dors } from "./nav.mjs";
const I = new URL("../src/images/", import.meta.url).pathname, s = await servir(new URL("../docs", import.meta.url).pathname), b = await ouvrir();
const scene = async (o, v) => { const p = await b.page(o); await p.aller(s.url + "/fr/#explorer-" + v); await p.attendre("window.essai?.ACT?.length&&essai.vueC");
  await p.js("essai.pauser(false);document.querySelectorAll('#haut,#barre,#legende').forEach(e=>e.style.visibility='hidden');for(const i of ['cotes','noms'])document.querySelector('#'+i).checked=false;document.querySelector('canvas').blur();essai.LIBRE.y=0;essai.LIBRE.h=innerHeight"); return p; };
const prendre = async (p, c, t, f, q) => { await p.js(`essai.t=${t};Object.assign(essai.cible,${JSON.stringify(c)});Object.assign(essai.C,essai.cible)`); await dors(700); await p.photo(I + f, q); };
const SOIR = (.2 + .255) / 365 * 1 + 0, AUBE = .972 / 365;
for (const capturer of [
  (async () => { const p = await scene({ l: 1920, h: 1080 }, "r5"); await prendre(p, { az: -.38, el: .13, d: 1010, x: -150, y: -42, z: 19, f: 32 }, AUBE, "accueil.jpg", 80); await p.fermer(); }),
  (async () => { const p = await scene({ l: 800, h: 1300 }, "r5"); await prendre(p, { az: -.38, el: .13, d: 1180, x: -10, y: -185, z: 19, f: 34 }, AUBE, "accueil-mobile.jpg", 78); await p.fermer(); }),
  (async () => { const p = await scene({ l: 1200, h: 630 }, "r5"); await prendre(p, { az: -.38, el: .13, d: 760, x: -60, y: -12, z: 19, f: 32 }, AUBE, "partage.jpg", 84); await p.fermer(); }),
  (async () => { const p = await scene({ l: 960, h: 720 }, "original"); for (const v of ["original", "r1", "r2", "r3", "r4", "r5"]) { await p.js(`essai.montrer('${v}')`); await p.js("essai.LIBRE.y=0;essai.LIBRE.h=innerHeight;essai.LIBRE.w=innerWidth"); await prendre(p, v === "r1" || v === "r2" ? { az: 2.72, el: .14, d: 780, x: 0, y: -12, z: 0, f: 32 } : { az: -.3, el: .1, d: 780, x: 0, y: -12, z: 19, f: 32 }, .0005, v + ".jpg", 80); } await p.fermer(); })]) await capturer();
await b.fermer(); s.fermer(); process.exit();
