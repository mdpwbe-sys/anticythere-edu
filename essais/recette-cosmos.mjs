// Recette R1/R3 Cosmos + comparaison de performances à caméra et instant fixes dans Chromium confiné.
// Usage : node essais/recette-cosmos.mjs [--docs DOSSIER] [--baseline DOSSIER] [--sortie DOSSIER]
import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { dors, ouvrir, servir, verifierConfinement } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DOCS = arg("--docs", join(ICI, "../docs"));
const BASE = arg("--baseline", "");
const SORTIE = arg("--sortie", join(ICI, "sortie/cosmos-r3"));
mkdirSync(SORTIE, { recursive: true });

const R = [], MES = {};
const ok = (g, n, v, d) => {
  R.push({ g, n, ok: !!v, d });
  console.log((v ? "  ok   " : "  ÉCHEC"), `[${g}]`, n, v ? "" : JSON.stringify(d));
};

async function attendreAtelier(p, url) {
  await p.aller(url);
  await p.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
  await dors(400);
}

async function mesurerPerf(b, dossier, etiquette) {
  const S = await servir(dossier);
  const res = {};
  try {
    for (const profil of ["eco", "auto", "haute"]) {
      const p = await b.page({ l: 1280, h: 800, dpr: 1 });
      await attendreAtelier(p, S.url + "/fr/#explorer-r5");
      await p.js(`(()=>{
        document.querySelector('#q-${profil}').click();
        if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
        essai.pauser(false);
        essai.lumiere='nuit';
        essai.t=36.05/365.2422;
        essai.vue('avant',{sec:true});
      })()`);
      await dors(600);
      const avant = await p.js(`new Promise(resolve=>{
        const dts=[]; let prev=0, n=0;
        function step(ts){
          if(prev) dts.push(ts-prev);
          prev=ts; essai.t=36.05/365.2422; // force redraw at fixed instant/camera
          if(++n<45) requestAnimationFrame(step);
          else {
            dts.sort((a,b)=>a-b);
            const med=dts[Math.floor(dts.length/2)], p95=dts[Math.floor(dts.length*.95)];
            const info=essai.R.info.render;
            resolve({medMs:+med.toFixed(2), p95Ms:+p95.toFixed(2), fps:+(1000/med).toFixed(1), calls:info.calls, triangles:info.triangles, heapMo:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null});
          }
        }
        requestAnimationFrame(step);
      })`);
      // Même mesure avec tiroir Cosmos + repère DE441 sur jour de référence si disponible
      let cosmos = null;
      const aCosmos = await p.js("!!document.querySelector('[data-o=cosmos]')");
      if (aCosmos) {
        await p.js(`(()=>{
          document.querySelector('[data-o=cosmos]').click();
          document.querySelector('#cos-details').open=true;
          document.querySelector('#cos-details').dispatchEvent(new Event('toggle'));
        })()`);
        await p.attendre("window.ANTI?.cosmos?.JOURS?.length===10", 10000);
        await p.js(`(()=>{
          document.querySelector('#cos-site').selectedIndex=0;
          document.querySelector('#cos-site').dispatchEvent(new Event('change'));
          document.querySelector('#cos-axe').selectedIndex=0;
          document.querySelector('#cos-axe').dispatchEvent(new Event('change'));
          document.querySelector('#cos-corps').selectedIndex=1;
          document.querySelector('#cos-corps').dispatchEvent(new Event('change'));
          document.querySelector('#cos-repere').checked=true;
          document.querySelector('#cos-repere').dispatchEvent(new Event('change'));
          essai.t=(ANTI.cosmos.JOURS[4].j-1646664.5+6/24)/365.2422;
          document.querySelector('#cos-baie').click();
        })()`);
        await dors(600);
        cosmos = await p.js(`new Promise(resolve=>{
          const dts=[]; let prev=0, n=0;
          const tFixe=(ANTI.cosmos.JOURS[4].j-1646664.5+6/24)/365.2422;
          function step(ts){
            if(prev) dts.push(ts-prev);
            prev=ts; essai.t=tFixe;
            if(++n<45) requestAnimationFrame(step);
            else {
              dts.sort((a,b)=>a-b);
              const med=dts[Math.floor(dts.length/2)], p95=dts[Math.floor(dts.length*.95)];
              const info=essai.R.info.render;
              resolve({medMs:+med.toFixed(2), p95Ms:+p95.toFixed(2), fps:+(1000/med).toFixed(1), calls:info.calls, triangles:info.triangles, heapMo:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null});
            }
          }
          requestAnimationFrame(step);
        })`);
      }
      res[profil] = { avant, cosmos, erreurs: p.erreurs.length };
      await p.fermer();
    }
  } finally {
    S.fermer();
  }
  MES[etiquette] = res;
  return res;
}

const b = await ouvrir({ gpu: true, mem: "2G", cpu: "175%", duree: "15min" });
const S = await servir(DOCS);
try {
  const cg = verifierConfinement(b.profil, b.unite, b.pidLanceur);
  ok("R2", "confinement actif pendant R3", cg.dedans.length > 0 && cg.evades.length === 0, cg);

  // 1. Scène R1 : double repère visible (5 déc. 205 av. J.-C., 06:00 TT, Rhodes, Est, Vénus)
  {
    const p = await b.page({ l: 1280, h: 800, dpr: 1 });
    await attendreAtelier(p, S.url + "/fr/#explorer-r5");
    await p.js(`(()=>{
      if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
      essai.pauser(false);
      document.querySelector('[data-o=cosmos]').click();
      document.querySelector('#cos-details').open=true;
      document.querySelector('#cos-details').dispatchEvent(new Event('toggle'));
    })()`);
    await p.attendre("window.ANTI?.cosmos?.JOURS?.length===10", 10000);
    for(const n of [1,0]){
      await p.js(`(()=>{const e=document.querySelector('#cos-epoque');e.selectedIndex=${n};e.dispatchEvent(new Event('change'))})()`);
      await dors(350);
      const h=await p.js("({t:essai.t,date:document.querySelector('#an').textContent,local:document.querySelector('#cos-jour span').textContent,bloque:document.querySelector('#cos-date').options[1].disabled})");
      ok("Temps",n?"H178":"H205",h.bloque===!!n && h.local.startsWith(h.date) && h.date && Math.abs(h.t-(n?0:14.5/365.2422))<1e-12,h)
    }
    await p.js(`(()=>{
      document.querySelector('#cos-site').selectedIndex=0; // Rhodes
      document.querySelector('#cos-site').dispatchEvent(new Event('change'));
      document.querySelector('#cos-axe').selectedIndex=0; // Est
      document.querySelector('#cos-axe').dispatchEvent(new Event('change'));
      document.querySelector('#cos-corps').selectedIndex=1; // Vénus
      document.querySelector('#cos-corps').dispatchEvent(new Event('change'));
      essai.t=(ANTI.cosmos.JOURS[4].j-1646664.5+6/24)/365.2422;
      document.querySelector('#cos-baie').click();
    })()`);
    await dors(900);
    const avant = await p.js(`(()=>{
      let cat=null; essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)cat=o});
      return {
        catVis: cat?.visible, refVis: cat?.userData?.ref?.visible,
        mecPos: Array.from(cat.geometry.attributes.position.array.slice(3,6)),
        legHidden: document.querySelector('#cos-legende').hidden,
        champ: document.querySelector('#cos-champ').textContent,
        ecart: document.querySelector('#cos-ecart').textContent
      };
    })()`);
    ok("R1", "marqueur DE441 inactif par défaut", avant.catVis === true && avant.refVis === false && avant.legHidden === true && avant.champ === "", avant);

    await p.js("(()=>{document.querySelector('#cos-repere').checked=true;document.querySelector('#cos-repere').dispatchEvent(new Event('change'))})()");
    await dors(500);
    const apres = await p.js(`(()=>{
      let cat=null; essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)cat=o});
      return {
        catVis: cat?.visible, refVis: cat?.userData?.ref?.visible,
        mecPos: Array.from(cat.geometry.attributes.position.array.slice(3,6)),
        refPos: Array.from(cat.userData.ref.geometry.attributes.position.array.slice(0,3)),
        legHidden: document.querySelector('#cos-legende').hidden,
        legText: document.querySelector('#cos-legende').innerText,
        champ: document.querySelector('#cos-champ').textContent
      };
    })()`);
    ok("R1", "marqueur DE441 actif sur jour de référence, visible dans la baie, mécanique inchangée",
      apres.refVis === true && !apres.legHidden && /visible dans la baie/i.test(apres.champ) &&
      JSON.stringify(apres.mecPos) === JSON.stringify(avant.mecPos), apres);
    await p.photo(join(SORTIE, "r3-r1-dual-rhodes-5dec205-venus.png"));
    await p.js("document.querySelector('#tiroir').scrollTop=document.querySelector('#tiroir').scrollHeight");
    await dors(200);
    await p.photo(join(SORTIE, "r3-r1-tiroir-legende.png"));

    // Tourner l'axe vers Ouest -> Vénus à l'Est passe hors champ explicite
    await p.js("(()=>{document.querySelector('#cos-axe').selectedIndex=2;document.querySelector('#cos-axe').dispatchEvent(new Event('change'))})()");
    await dors(400);
    const horsAxe = await p.js("document.querySelector('#cos-champ').textContent");
    ok("R1", "changement d'axe signale hors champ explicite", /hors champ/i.test(horsAxe), horsAxe);

    // 12 mai 205 av. J.-C., 21:20 TT, Rhodes, Ouest, Vénus -> DE441 visible dans la baie
    await p.js("essai.t=(ANTI.cosmos.JOURS[0].j-1646664.5+(21+20/60)/24)/365.2422");
    await dors(500);
    const mai = await p.js("({champ:document.querySelector('#cos-champ').textContent, ecart:document.querySelector('#cos-ecart').textContent})");
    ok("R1", "12 mai 205 21:20 TT Rhodes Ouest Vénus visible", /visible dans la baie/i.test(mai.champ), mai);
    await p.photo(join(SORTIE, "r3-r1-rhodes-12mai205-venus.png"));

    // 12 mai 205 02:00 TT -> sous l'horizon
    await p.js("essai.t=(ANTI.cosmos.JOURS[0].j-1646664.5+2/24)/365.2422");
    await dors(400);
    const horiz = await p.js(`(()=>{
      let cat=null; essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)cat=o});
      return { refVis: cat?.userData?.ref?.visible, champ: document.querySelector('#cos-champ').textContent };
    })()`);
    ok("R1", "planète sous l'horizon -> marqueur masqué et hors champ (sous l'horizon)", horiz.refVis === false && horiz.champ.includes("horizon"), horiz);

    // Hors des 10 jours : 2 juin 205 à 23 h 12 locales (t = 36.05/365.2422), Athènes, Sud, Mars
    await p.js(`(()=>{
      document.querySelector('#cos-site').selectedIndex=1; // Athènes
      document.querySelector('#cos-site').dispatchEvent(new Event('change'));
      document.querySelector('#cos-axe').selectedIndex=1; // Sud
      document.querySelector('#cos-axe').dispatchEvent(new Event('change'));
      document.querySelector('#cos-corps').selectedIndex=2; // Mars
      document.querySelector('#cos-corps').dispatchEvent(new Event('change'));
      essai.t=36.05/365.2422;
    })()`);
    await dors(600);
    const horsDomaine = await p.js(`(()=>{
      let cat=null; essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)cat=o});
      return {
        refVis: cat?.userData?.ref?.visible,
        legHidden: document.querySelector('#cos-legende').hidden,
        ecart: document.querySelector('#cos-ecart').textContent,
        champ: document.querySelector('#cos-champ').textContent
      };
    })()`);
    ok("R1", "hors des 10 jours : aucune position inventée, marqueur & légende masqués",
      horsDomaine.refVis === false && horsDomaine.legHidden === true && horsDomaine.ecart.includes("Hors des dix jours") && horsDomaine.champ === "", horsDomaine);
    await p.photo(join(SORTIE, "r3-athenes-2juin205-mars-desktop.png"));

    // 22 décembre 178 à 09:34 TT (éclipse annulaire, plein jour) + 3 sites en pause
    await p.js(`(()=>{
      document.querySelector('#cos-corps').selectedIndex=1; // Vénus (au-dessus de l'horizon à 09:34 TT, mais de jour)
      document.querySelector('#cos-corps').dispatchEvent(new Event('change'));
      document.querySelector('#cos-date').selectedIndex=9; // 22/12/178
      document.querySelector('#cos-date').dispatchEvent(new Event('change'));
    })()`);
    await dors(500);
    const sites178 = [];
    for (let idx = 0; idx < 3; idx++) {
      await p.js(`(()=>{document.querySelector('#cos-site').selectedIndex=${idx};document.querySelector('#cos-site').dispatchEvent(new Event('change'))})()`);
      await dors(300);
      sites178.push(await p.js(`({
        t: essai.t,
        posVenus: essai.pos(essai.t).t_venus,
        jour: document.querySelector('#cos-jour span').textContent,
        champ: document.querySelector('#cos-champ').textContent,
        local: document.querySelector('#cos-local').textContent
      })`));
    }
    ok("R3", "22 déc. 178 : 3 sites changent heure/verdict sans modifier t ni pos(t)",
      sites178[0].t === sites178[1].t && sites178[1].t === sites178[2].t &&
      sites178[0].posVenus === sites178[2].posVenus &&
      sites178[0].jour !== sites178[1].jour && sites178[1].jour !== sites178[2].jour &&
      sites178[0].local.includes("indéterminée") &&
      sites178[1].local.includes("Aucun chevauchement") &&
      sites178[2].local.includes("Aucun chevauchement") &&
      sites178[0].champ.toLowerCase().includes("masqué de jour"), sites178);

    // 3 profils : vérifier drawRange eco (1105) vs haute (2870)
    await p.js("(()=>{essai.lumiere='nuit';essai.t=36.05/365.2422;document.querySelector('#q-eco').click()})()");
    await dors(400);
    const ecoCount = await p.js("(()=>{let c=null;essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)c=o});return c?.geometry?.drawRange?.count})()");
    await p.js("document.querySelector('#q-haute').click()");
    await dors(400);
    const hauteCount = await p.js("(()=>{let c=null;essai.decor.racine.traverse(o=>{if(o.isPoints&&o.userData?.ref)c=o});return c?.geometry?.drawRange?.count})()");
    ok("R3", "profils eco (1105) et haute (2870) respectent le budget d'étoiles", ecoCount === 1105 && hauteCount === 2870, { ecoCount, hauteCount });
    ok("R3", "aucune erreur console ni réseau desktop", !p.erreurs.length && !p.echecs.length, { erreurs: p.erreurs, echecs: p.echecs });
    await p.fermer();
  }

  // 2. Mobile 393x852 (FR) : accès par barre dépliée + R1 dual + Mars
  {
    const p = await b.page({ l: 393, h: 852, mobile: true, dpr: 2 });
    await attendreAtelier(p, S.url + "/fr/#explorer-r5");
    await p.js(`(()=>{
      if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
      essai.pauser(false);
      document.querySelector('#plus').click();
      document.querySelector('[data-o=cosmos]').click();
      document.querySelector('#cos-details').open=true;
      document.querySelector('#cos-details').dispatchEvent(new Event('toggle'));
    })()`);
    await p.attendre("window.ANTI?.cosmos?.JOURS?.length===10", 10000);
    await p.js(`(()=>{
      document.querySelector('#cos-site').selectedIndex=0;
      document.querySelector('#cos-site').dispatchEvent(new Event('change'));
      document.querySelector('#cos-axe').selectedIndex=0;
      document.querySelector('#cos-axe').dispatchEvent(new Event('change'));
      document.querySelector('#cos-corps').selectedIndex=1;
      document.querySelector('#cos-corps').dispatchEvent(new Event('change'));
      document.querySelector('#cos-repere').checked=true;
      document.querySelector('#cos-repere').dispatchEvent(new Event('change'));
      essai.t=(ANTI.cosmos.JOURS[4].j-1646664.5+6/24)/365.2422;
      document.querySelector('#cos-baie').click();
    })()`);
    await dors(700);
    const mob = await p.js("({scrollW:document.documentElement.scrollWidth, innerW:innerWidth, champ:document.querySelector('#cos-champ').textContent, legHidden:document.querySelector('#cos-legende').hidden})");
    ok("R3", "mobile 393x852 sans débordement horizontal + R1 visible", mob.scrollW <= mob.innerW && !mob.legHidden && /visible/i.test(mob.champ), mob);
    await p.photo(join(SORTIE, "r3-r1-mobile-393.png"));
    ok("R3", "aucune erreur console mobile", !p.erreurs.length && !p.echecs.length, { erreurs: p.erreurs, echecs: p.echecs });
    await p.fermer();
  }

  // 3. Les 6 langues dans le tiroir Cosmos + libellés R1 traduits
  {
    const p = await b.page({ l: 1280, h: 800, dpr: 1 });
    await attendreAtelier(p, S.url + "/fr/#explorer-r5");
    await p.js(`(()=>{
      essai.pauser(false);
      document.querySelector('[data-o=cosmos]').click();
      document.querySelector('#cos-details').open=true;
      document.querySelector('#cos-details').dispatchEvent(new Event('toggle'));
    })()`);
    await p.attendre("window.ANTI?.cosmos?.JOURS?.length===10", 10000);
    await p.js("(()=>{document.querySelector('#cos-repere').checked=true;document.querySelector('#cos-repere').dispatchEvent(new Event('change'));essai.t=(ANTI.cosmos.JOURS[4].j-1646664.5+6/24)/365.2422;document.querySelector('#cos-axe').selectedIndex=0;document.querySelector('#cos-axe').dispatchEvent(new Event('change'));document.querySelector('#cos-baie').click()})()");
    await dors(400);
    const vuesLang = {};
    for (const code of ["fr", "en", "de", "es", "nl", "el"]) {
      if (code !== "fr") {
        await p.js(`document.querySelector('#langue-atelier a[hreflang=${code}]').click()`);
        await p.attendre(`essai.X.code==='${code}'`, 10000);
        await dors(250);
      }
      vuesLang[code] = await p.js("({repere:document.querySelector('#cos-repere + span').textContent, leg:document.querySelector('#cos-legende').innerText, champ:document.querySelector('#cos-champ').textContent, scrollW:document.documentElement.scrollWidth, innerW:innerWidth})");
    }
    const distincts = new Set(Object.values(vuesLang).map(v => v.repere)).size === 6;
    const tousNonVides = Object.values(vuesLang).every(v => v.repere && v.leg && v.champ && v.scrollW <= v.innerW);
    ok("R3", "6 langues Cosmos + R1 distinctes, non vides et sans débordement", distincts && tousNonVides, vuesLang);
    ok("R3", "aucune erreur console sur changement de langues", !p.erreurs.length && !p.echecs.length, { erreurs: p.erreurs, echecs: p.echecs });
    await p.fermer();
  }

  // 4. Performance comparative à caméra/instant fixes
  await mesurerPerf(b, DOCS, "cosmos_r1");
  if (BASE) await mesurerPerf(b, BASE, "baseline_b561a0b");
  ok("R3", "mesures de performance enregistrées", !!MES.cosmos_r1 && (!BASE || !!MES.baseline_b561a0b), MES);
} finally {
  S.fermer();
  await b.fermer();
}

writeFileSync(join(SORTIE, "resultats-cosmos-r3.json"), JSON.stringify({ R, MES }, null, 2));
console.log("\n=== PERF COMPARATIVE ===");
console.log(JSON.stringify(MES, null, 2));
process.exit(R.some(r => !r.ok) ? 1 : 0);
