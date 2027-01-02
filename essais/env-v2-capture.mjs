// Capture de baseline reproductible Environment V2 (G0) et comparaison avant/après.
// Caméras fixes, instants fixes (jour, coucher, crépuscule, nuit), angles d'inspection (temple, mur droit, côte, navire).
// Usage : node essais/env-v2-capture.mjs [--docs DOSSIER] [--sortie DOSSIER] [--etiquette baseline|v2]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dors, ouvrir, servir } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DOCS = arg("--docs", join(ICI, "../docs"));
const SORTIE = arg("--sortie", join(ICI, "sortie/env-v2-baseline"));
const ETIQ = arg("--etiquette", "baseline");
mkdirSync(SORTIE, { recursive: true });

// Heures solaires locales choisies autour d'un jour fixe (2 juin 205 av. J.-C., t ≈ 36/365) :
// phase(0) ≈ 0.929478 (Rhodes). Pour obtenir une phase solaire locale p voulue :
// t = (36 + ((p - 0.929478 + 1) % 1)) / 365
const tPourPhase = p => (36 + (((p - 0.92947800926) % 1) + 1) % 1) / 365;

const VUES = [
  // 1. Baie par défaut — Jour (13:00 solaire local, p=0.54)
  { nom: "01-baie-jour", p: 0.54, cam: "baie", profil: "haute" },
  // 2. Baie par défaut — Coucher de soleil (17:45 solaire local, p=0.74)
  { nom: "02-baie-coucher", p: 0.74, cam: "baie", profil: "haute" },
  // 3. Baie par défaut — Crépuscule (18:35 solaire local, p=0.774)
  { nom: "03-baie-crepuscule", p: 0.774, cam: "baie", profil: "haute" },
  // 4. Baie par défaut — Nuit étoilée (23:12 solaire local, p=0.967)
  { nom: "04-baie-nuit", p: 0.967, cam: "baie", profil: "haute" },
  // 5. Zoom téléobjectif sur le temple et son mur d'enceinte droit (inspection P0 mur flottant) — Jour
  { nom: "05-temple-mur-droit-jour", p: 0.54, cam: "temple", profil: "haute" },
  // 6. Zoom téléobjectif sur le temple — Nuit (inspection luminosité excessive / feu d'autel)
  { nom: "06-temple-nuit", p: 0.967, cam: "temple", profil: "haute" },
  // 7. Zoom crique, côte, mer et navire — Coucher de soleil (inspection océan / littoral / navire)
  { nom: "07-mer-navire-coucher", p: 0.74, cam: "navire", profil: "haute" },
  // 8. Vue atelier standard ("complete") — Jour (vérification non-régression machine + baie)
  { nom: "08-atelier-complet-jour", p: 0.54, cam: "atelier", profil: "auto" },
  // 9. Vue oblique droite sur le sanctuaire et son analemma (validation multi-angle P0)
  { nom: "09-temple-oblique-jour", p: 0.54, cam: "temple_oblique", profil: "haute" },
];

const b = await ouvrir({ gpu: true, mem: "2G", cpu: "175%", duree: "15min" });
const S = await servir(DOCS);
const rapport = { etiquette: ETIQ, date: new Date().toISOString(), vues: [], erreurs: [] };

try {
  const p = await b.page({ l: 1280, h: 800, dpr: 1, calme: true });
  const tLoad0 = Date.now();
  await p.aller(S.url + "/fr/#explorer-r5");
  await p.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
  await dors(600);
  rapport.chargementMs = Date.now() - tLoad0;
  rapport.octetsTransferes = p.octets();
  rapport.webgl = await p.js("(()=>{const g=essai.R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return{renderer:g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER),version:g.getParameter(g.VERSION)}})()");

  for (const v of VUES) {
    const tSim = tPourPhase(v.p);
    await p.js(`(()=>{
      document.querySelector('#q-${v.profil}').click();
      if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
      essai.pauser(false);
      essai.lumiere='cycle';
      essai.t=${tSim};
      const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
      if(${JSON.stringify(v.cam)}==='atelier'){
        essai.vue('complete',{sec:true});
      } else if(${JSON.stringify(v.cam)}==='baie'){
        Object.assign(essai.cible,{az:0,el:-.10,x:0,y:y0+650*e,z:-2100*e,d:920*e,f:46});
        Object.assign(essai.C,essai.cible);
      } else if(${JSON.stringify(v.cam)}==='temple'){
        // Depuis la baie, téléobjectif pointé droit vers le temple (-22m, +22m, -738m)
        Object.assign(essai.cible,{az:.028,el:-.035,x:-22*e,y:y0+600*e,z:-2100*e,d:920*e,f:11});
        Object.assign(essai.C,essai.cible);
      } else if(${JSON.stringify(v.cam)}==='temple_oblique'){
        // Angle latéral depuis le bord droit de la baie, cadrage serré sur le flanc droit du temple et le mur d'enceinte
        Object.assign(essai.cible,{az:-.055,el:-.022,x:220*e,y:y0+640*e,z:-2100*e,d:920*e,f:10});
        Object.assign(essai.C,essai.cible);
      } else if(${JSON.stringify(v.cam)}==='navire'){
        // Depuis la baie, regard plongeant vers la crique, le littoral, les pitons et le navire (~-500m, y=-38m)
        Object.assign(essai.cible,{az:-.05,el:.072,x:0,y:y0+580*e,z:-2100*e,d:920*e,f:18});
        Object.assign(essai.C,essai.cible);
      }
      essai.t=${tSim};
    })()`);
    await dors(500);
    // Mesurer les VRAIES images rendues (window.images, jamais de simples callbacks rAF) pendant ~2,2 s animées
    const perf = await p.js(`new Promise(resolve=>{
      const dts=[]; let prevImg=window.images||0, prevT=performance.now(), t0=prevT, img0=prevImg;
      function step(now){
        essai.t=${tSim}; // force redraw à instant fixe
        const curImg=window.images||0;
        if(curImg>prevImg){
          const n=curImg-prevImg, dt=(now-prevT)/n;
          for(let k=0;k<n;k++) dts.push(dt);
          prevImg=curImg; prevT=now;
        }
        if(now-t0<2200 || dts.length<20) requestAnimationFrame(step);
        else {
          dts.sort((a,b)=>a-b);
          const dureeS=(now-t0)/1000, deltaImg=curImg-img0;
          const med=dts[Math.floor(dts.length/2)], p95=dts[Math.floor(dts.length*.95)];
          const sr=essai.statRendu||essai.R.info.render;
          resolve({
            renderedFps:+(deltaImg/dureeS).toFixed(1),
            deltaImages:deltaImg, dureeS:+dureeS.toFixed(2),
            medMs:+med.toFixed(2), p95Ms:+p95.toFixed(2),
            calls:sr.calls, triangles:sr.triangles,
            geometries:essai.R.info.memory.geometries, textures:essai.R.info.memory.textures,
            heapMo:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,
            ciel:essai.ciel(0)
          });
        }
      }
      requestAnimationFrame(step);
    })`);
    const fichier = join(SORTIE, `${ETIQ}-${v.nom}.png`);
    await p.photo(fichier);
    rapport.vues.push({ ...v, tSim, perf, fichier: `${ETIQ}-${v.nom}.png` });
    console.log(`  captured ${v.nom} | ${perf.renderedFps} rendered fps (med ${perf.medMs}ms, p95 ${perf.p95Ms}ms, ${perf.deltaImages} imgs/${perf.dureeS}s) | calls=${perf.calls} tris=${perf.triangles} tex=${perf.textures} heap=${perf.heapMo}Mo`);
  }
  rapport.erreurs = [...p.erreurs, ...p.echecs];
  await p.fermer();
} finally {
  S.fermer();
  await b.fermer();
}

writeFileSync(join(SORTIE, `${ETIQ}-metrics.json`), JSON.stringify(rapport, null, 2));
if (rapport.erreurs.length) {
  console.error("ERREURS:", rapport.erreurs);
  process.exit(1);
}
