// Qualification complète Environment V2 (G8) :
// 0. Contrôles physiques CPU/GPU (Soleil unifié 0°, couplage exact océan/navire eco/auto/haute, micro-marée ±0,08..±0,20 m)
// 1. Profils adaptatifs mesurés sur VRAIES images rendues (window.images + P95 + draw calls avant post-traitement) + baseline comparable
// 2. Cohérence temporelle (séquence 6 images houle + flottabilité navire + marée)
// 3. Laboratoire graphique isolé env-lab/ (caméras, 12 sous-systèmes, 10 vues diagnostiques, sans post-traitement)
// Usage : node essais/env-v2-qualif.mjs [--baseline DOSSIER] [--sortie DOSSIER]
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { dors, ouvrir, servir } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));
const RACINE = join(ICI, "..");
const DOCS = join(RACINE, "docs");
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = arg("--baseline", "");
const SORTIE = arg("--sortie", join(ICI, "sortie/env-v2-qualif"));
mkdirSync(SORTIE, { recursive: true });

const R = [], MES = { physique: {}, profils: {}, baseline: {}, sequence: [], lab: {} };
const ok = (g, n, v, d) => {
  R.push({ g, n, ok: !!v, d });
  console.log((v ? "  ok   " : "  ÉCHEC"), `[${g}]`, n, v ? "" : JSON.stringify(d));
};

// ---- 0. Preuves mathématiques CPU/GPU (sans navigateur) : Soleil 0°, couplage océan/navire, marée ----
{
  const ctx = { Math, Uint8Array, console };
  runInNewContext(readFileSync(join(RACINE, "src/env-monde.js"), "utf8") + "; globalThis.E = ENV_MONDE;", ctx);
  const E = ctx.E;
  // A. Unification Soleil : angle(soleilCiel, soleilLum) === 0° au-dessus de l'horizon, même azimut au crépuscule
  const ang = (a, b) => Math.acos(Math.min(1, Math.max(-1, a[0]*b[0] + a[1]*b[1] + a[2]*b[2]))) * 180 / Math.PI;
  const lumMidi = E.lumiereUnifiee({ p: 0.5 }, 0.5);
  const lumCoucher = E.lumiereUnifiee({ p: 0.74 }, 0.5);
  const lumHor = E.lumiereUnifiee({ p: 0.25 }, 0.5);
  const ecartMidi = ang(lumMidi.soleilCiel, lumMidi.soleilLum);
  const ecartCoucher = ang(lumCoucher.soleilCiel, lumCoucher.soleilLum);
  const azHor = Math.abs(Math.atan2(lumHor.soleilCiel[0], lumHor.soleilCiel[2]) - Math.atan2(lumHor.soleilLum[0], lumHor.soleilLum[2])) * 180 / Math.PI;
  MES.physique.soleil = { ecartMidiDeg: +ecartMidi.toFixed(6), ecartCoucherDeg: +ecartCoucher.toFixed(6), ecartAzimutHorDeg: +azHor.toFixed(6), zMidiLum: +lumMidi.soleilLum[2].toFixed(4), zMidiCiel: +lumMidi.soleilCiel[2].toFixed(4) };
  ok("G4-P1", "Soleil affiché et éclairage unifiés (0° à midi et au coucher, même signe Z, même azimut à l'horizon)",
    ecartMidi < 1e-6 && ecartCoucher < 1e-6 && azHor < 1e-6 && Math.sign(lumMidi.soleilLum[2]) === Math.sign(lumMidi.soleilCiel[2]), MES.physique.soleil);

  // B. Couplage exact océan/navire (simulation exacte du GLSL Gerstner vs CPU echantillonMer avec profCarte & U.onde)
  const fakeT = { DataTexture: class { constructor(d, w, h) { this.d = d; this.w = w; this.h = h; this.userData = {}; } }, RGBAFormat: 0, LinearFilter: 0 };
  const tex = E.carteMonde(fakeT, 384), profCarte = tex.userData.profCarte;
  const smoothstep = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const gpuGerstnerY = (x, z, t, maree, onde) => {
    const prof = profCarte(x, z);
    const att = Math.min(1, Math.max(0.06, prof / 7.5)) * onde;
    const shoal = 1 + 0.22 * Math.exp(-Math.pow((prof - 3.5) / 2.8, 2));
    const distFade = 1 - smoothstep(1600, 5200, Math.hypot(x, z));
    let dy = 0;
    for (const [wx, wz, lam, , amp, om] of E.VAGUES) {
      const k = +(2 * Math.PI / lam).toFixed(7), a = +amp.toFixed(6) * att * shoal;
      dy += a * Math.sin(k * (+wx.toFixed(6) * x + +wz.toFixed(6) * z) - +om.toFixed(6) * t);
    }
    return E.MER + maree + dy * distFade;
  };
  let maxErr = 0;
  for (const onde of [0.75, 1.0]) { // eco (0.75) et auto/haute (1.0)
    for (let ti = 0; ti <= 1200; ti++) {
      const t = ti * 0.1, q = t * 0.012 + 0.1;
      const nx = 20 + 48 * Math.sin(q), nz = -500 + 24 * Math.cos(q);
      const vx = 48 * Math.cos(q), vz = -24 * Math.sin(q), n = Math.hypot(vx, vz);
      const dx = vx / n, dz = vz / n, rx = -dz, rz = dx;
      for (const [px, pz] of [[nx + dx * 9.5, nz + dz * 9.5], [nx - dx * 9.5, nz - dz * 9.5], [nx + rx * 3.4, nz + rz * 3.4], [nx - rx * 3.4, nz - rz * 3.4]]) {
        const yCpu = E.echantillonMer(px, pz, t, 0.1, onde, profCarte).y;
        const yGpu = gpuGerstnerY(px, pz, t, 0.1, onde);
        maxErr = Math.max(maxErr, Math.abs(yCpu - yGpu));
      }
    }
  }
  MES.physique.oceanNavireMaxErrM = +maxErr.toFixed(7);
  ok("G3-P1", "couplage exact CPU/GPU océan–navire sur t=0..120 s (4 points, eco & haute, écart < 1 mm)",
    maxErr < 0.001, { maxErrM: MES.physique.oceanNavireMaxErrM });

  // C. Micro-marée : morte-eau ±0,08 m (el=0.25/0.75), vive-eau ±0,20 m (el=0/0.5)
  let maxMorte = 0, maxVive = 0;
  for (let i = 0; i < 1000; i++) {
    const p0 = i / 1000;
    maxMorte = Math.max(maxMorte, Math.abs(E.maree(p0, 0.25, true)));
    maxVive = Math.max(maxVive, Math.abs(E.maree(p0, 0.5, true)));
  }
  MES.physique.maree = { morteEauM: +maxMorte.toFixed(4), viveEauM: +maxVive.toFixed(4) };
  ok("G3-P2", "micro-marée méditerranéenne : ±0,08 m morte-eau, ±0,20 m vive-eau",
    Math.abs(maxMorte - 0.08) < 1e-4 && Math.abs(maxVive - 0.20) < 1e-4, MES.physique.maree);

  // D. Alignement galactique Voie lactée sur le catalogue réel etoiles.bin (époque -166 av. J.-C.)
  const etoiles = readFileSync(join(RACINE, "src/etoiles.bin"));
  const dv = new DataView(etoiles.buffer, etoiles.byteOffset, etoiles.byteLength);
  const zgp = [-0.749526, 0.200254, 0.630959];
  const latGal = idx => {
    const o = 22 * idx + 8; // seg2 (époque moyenne -166 av. J.-C.)
    const ra = dv.getUint16(o, true) * 2 * Math.PI / 65535;
    const dec = (dv.getUint16(o + 2, true) / 65535 - 0.5) * Math.PI;
    const vx = Math.cos(ra) * Math.cos(dec), vy = Math.sin(ra) * Math.cos(dec), vz = Math.sin(dec);
    return Math.asin(Math.max(-1, Math.min(1, vx * zgp[0] + vy * zgp[1] + vz * zgp[2]))) * 180 / Math.PI;
  };
  const bSirius = +latGal(0).toFixed(2), bArcturus = +latGal(2).toFixed(2), bAltair = +latGal(11).toFixed(2);
  MES.physique.voieLacteeEtoiles = { bSiriusDeg: bSirius, bArcturusDeg: bArcturus, bAltairDeg: bAltair };
  // Références IAU : Sirius b ≈ -8,9°, Arcturus b ≈ +69,1°, Altair b ≈ -8,9°
  ok("G4-MW1", "plan galactique précessé aligné sur etoiles.bin (Sirius/Altair ≈ -9°, Arcturus ≈ +69°)",
    Math.abs(bSirius + 8.9) < 1.2 && Math.abs(bArcturus - 69.1) < 1.2 && Math.abs(bAltair + 8.9) < 1.2,
    MES.physique.voieLacteeEtoiles);
}

async function mesurerVraiFps(p, tFix, prof) {
  await p.js(`(()=>{
    document.querySelector('#q-${prof}').click();
    if(!document.querySelector('#antique').checked) document.querySelector('#antique').click();
    essai.pauser(true);
    essai.logV=Math.log10(1/365.2422);
    const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
    Object.assign(essai.cible,{az:0,el:-.10,x:0,y:y0+650*e,z:-2100*e,d:920*e,f:46});
    Object.assign(essai.C,essai.cible);
    essai.t=${tFix};
  })()`);
  await dors(600);
  return await p.js(`new Promise(resolve=>{
    const dts=[]; let prevImg=window.images||0, prevT=performance.now(), t0=prevT, img0=prevImg;
    function step(now){
      const curImg=window.images||0;
      if(curImg>prevImg){
        const n=curImg-prevImg, dt=(now-prevT)/n;
        for(let k=0;k<n;k++) dts.push(dt);
        prevImg=curImg; prevT=now;
      }
      if(now-t0<3000) requestAnimationFrame(step);
      else {
        dts.sort((a,b)=>a-b);
        const dureeS=(now-t0)/1000, deltaImg=curImg-img0;
        const med=dts.length?dts[Math.floor(dts.length/2)]:0;
        const p95=dts.length?dts[Math.floor(dts.length*.95)]:0;
        const sr=essai.statRendu||essai.R.info.render;
        resolve({
          renderedFps:+(deltaImg/dureeS).toFixed(1),
          deltaImages:deltaImg, dureeS:+dureeS.toFixed(2),
          medMs:+med.toFixed(2), p95Ms:+p95.toFixed(2),
          calls:sr.calls, triangles:sr.triangles,
          heapMo:performance.memory?+(performance.memory.usedJSHeapSize/1048576).toFixed(1):null,
          env:window.ENV_V2?ENV_V2.info():null
        });
      }
    }
    requestAnimationFrame(step);
  })`);
}

const b = await ouvrir({ gpu: true, mem: "2G", cpu: "175%", duree: "15min" });
const Smusee = await servir(DOCS);
const Slab = await servir(RACINE);

try {
  // ---- 1. Profils adaptatifs & séquence temporelle dans le musée (docs/) ----
  {
    const p = await b.page({ l: 1280, h: 800, dpr: 1 });
    await p.aller(Smusee.url + "/fr/#explorer-r5");
    await p.attendre("window.essai?.ACT?.length && essai.vueC && window.ENV_V2 && !document.querySelector('.voile')", 45000);
    await dors(500);

    // Vérifier l'échelle métrique et la séparation des sous-systèmes
    const init = await p.js("ENV_V2.info()");
    ok("G1-G3", "ENV_V2 actif avec maillage terrain/océan subdivisé et végétation instanciée",
      init.trisTerrain > 50000 && init.trisMer > 10000 && init.instancesVeg > 200, init);

    // Profils adaptatifs : eco < auto < haute en densité d'instances + VRAIS FPS rendus (window.images)
    const tFix = (36 + (((0.54 - 0.92947800926) % 1) + 1) % 1) / 365.2422;
    for (const prof of ["eco", "auto", "haute"]) {
      MES.profils[prof] = await mesurerVraiFps(p, tFix, prof);
    }
    await p.js("essai.pauser(false)");
    ok("G7", "densité végétation adaptative : eco < auto < haute",
      MES.profils.eco.env.instancesVeg < MES.profils.auto.env.instancesVeg &&
      MES.profils.auto.env.instancesVeg < MES.profils.haute.env.instancesVeg,
      { eco: MES.profils.eco.env.instancesVeg, auto: MES.profils.auto.env.instancesVeg, haute: MES.profils.haute.env.instancesVeg });
    ok("G7", "amplitude d'onde effective navire/mer identique par profil (eco=0,75 ; auto/haute=1,0)",
      MES.profils.eco.env.ondeEffective === 0.75 && MES.profils.auto.env.ondeEffective === 1 && MES.profils.haute.env.ondeEffective === 1,
      { eco: MES.profils.eco.env.ondeEffective, auto: MES.profils.auto.env.ondeEffective, haute: MES.profils.haute.env.ondeEffective });
    // Cibles réalistes sur images réellement rendues (moteur.js bride eco à >=30 ms ≈ 30–33 FPS)
    ok("G7-P1", "FPS rendus réels (window.images) : eco ≥ 25 FPS (cible ~30), auto ≥ 35 FPS, haute ≥ 30 FPS",
      MES.profils.eco.renderedFps >= 25 && MES.profils.auto.renderedFps >= 35 && MES.profils.haute.renderedFps >= 30,
      { eco: MES.profils.eco, auto: MES.profils.auto, haute: MES.profils.haute });

    // Micro-marée méditerranéenne : bornée (±0,22 m) et synchronisée à l'heure solaire
    const marees = [];
    for (const ph of [0, 0.25, 0.5, 0.75]) {
      await p.js(`essai.t=(36+(((${ph}-0.92947800926)%1)+1)%1)/365.2422`);
      await dors(120);
      marees.push(await p.js("ENV_V2.info().maree"));
    }
    const maxMaree = Math.max(...marees.map(Math.abs));
    const varMaree = Math.max(...marees) - Math.min(...marees);
    ok("G3", "micro-marée méditerranéenne réaliste (±0,22 m) et modulée dans le cycle",
      maxMaree <= 0.22 && varMaree > 0.15, { marees, maxMaree, varMaree });

    // Séquence temporelle (6 images espacées, coucher de soleil, vue navire + houle 3D)
    await p.js(`(()=>{
      const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
      Object.assign(essai.cible,{az:-.05,el:.072,x:0,y:y0+580*e,z:-2100*e,d:920*e,f:18});
      Object.assign(essai.C,essai.cible);
      essai.t=(36+(((.74-0.92947800926)%1)+1)%1)/365.2422;
    })()`);
    await dors(400);
    for (let i = 0; i < 6; i++) {
      const s = await p.js("ENV_V2.info()");
      MES.sequence.push({ i, houle: s.houleNavire, tangage: s.tangage, roulis: s.roulis, maree: +s.maree.toFixed(3) });
      await p.photo(join(SORTIE, `seq-0${i}.png`));
      await dors(450);
    }
    const finite = MES.sequence.every(x => Number.isFinite(x.houle) && Number.isFinite(x.tangage) && Number.isFinite(x.roulis) && Math.abs(x.tangage) < 15 && Math.abs(x.roulis) < 15);
    const varie = new Set(MES.sequence.map(x => `${x.houle}|${x.tangage}|${x.roulis}`)).size >= 3;
    ok("G3-G8", "flottabilité navire 4 points stable, réaliste et dynamique sur 6 images", finite && varie, MES.sequence);

    // Voie lactée synchronisée en direct sur Cosmos.orienter (rotation 90° exacte au changement d'axe Sud -> Ouest) + comparaison Lune
    await p.js(`(()=>{
      const e=essai.ACT[0].e, y0=essai.decor.racine.position.y;
      Object.assign(essai.cible,{az:0,el:-.10,x:0,y:y0+650*e,z:-2100*e,d:920*e,f:46});
      Object.assign(essai.C,essai.cible);
      essai.pauser(false); // figer le temps simulé à minuit
      // 28 mai 205 av. J.-C. minuit à Rhodes (Nouvelle Lune : phase 0,3 %, nuit sans Lune, Centre Galactique au-dessus de la baie)
      essai.t=(30+(((.98-0.92947800926)%1)+1)%1)/365.2422;
    })()`);
    await dors(350);
    await p.photo(join(SORTIE, "nuit-sombre-voie-lactee.png"));
    const galSud = await p.js("Array.from(ENV_V2.ctrl.galMat.elements)");
    // Basculer sur l'onglet Cosmos et tourner l'axe de la baie de 90° (Sud -> Ouest)
    await p.js(`(()=>{
      document.querySelector('[data-o="cosmos"]').click();
      const s=document.querySelector('#cos-axe'); s.selectedIndex=2; s.dispatchEvent(new Event('change'));
    })()`);
    await dors(250);
    const galOuest = await p.js("Array.from(ENV_V2.ctrl.galMat.elements)");
    // Revenir à Sud (index 1), refermer le tiroir Cosmos + capturer nuit de Pleine Lune haute (11 juin 205 av. J.-C. à minuit, el ≈ 0.5)
    await p.js(`(()=>{
      const s=document.querySelector('#cos-axe'); s.selectedIndex=1; s.dispatchEvent(new Event('change'));
      document.querySelector('[data-o="cosmos"]').click();
      essai.t=(44+(((.98-0.92947800926)%1)+1)%1)/365.2422;
    })()`);
    await dors(350);
    await p.photo(join(SORTIE, "nuit-pleine-lune.png"));
    // Capturer le crépuscule nautique au même cadrage (comparaison côte à côte : nuit sans Lune / pleine Lune / crépuscule)
    await p.js(`essai.t=(30+(((.798-0.92947800926)%1)+1)%1)/365.2422`);
    await dors(350);
    await p.photo(join(SORTIE, "crepuscule-ciel.png"));
    // Vérifier que galSud et galOuest sont orthonormées et diffèrent d'une rotation exacte de 90° autour de Y (axe baie)
    const rotOk = (() => {
      const e = galSud, f = galOuest; // column-major: col0=(e0,e1,e2), col1=(e3,e4,e5), col2=(e6,e7,e8)
      // Quand l'axe baie tourne de +90° autour de Y, d_ouest = Ry(+90) d_sud => col0_ouest = -col2_sud, col1_ouest = col1_sud, col2_ouest = col0_sud (ou signe opposé)
      const err1 = Math.max(Math.abs(f[3]-e[3]), Math.abs(f[4]-e[4]), Math.abs(f[5]-e[5])); // col Y inchangée
      const dotXZ = Math.abs(e[0]*f[0]+e[1]*f[1]+e[2]*f[2]); // col X perpendiculaire (cos 90° = 0)
      const det = e[0]*(e[4]*e[8]-e[5]*e[7]) - e[3]*(e[1]*e[8]-e[2]*e[7]) + e[6]*(e[1]*e[5]-e[2]*e[4]);
      return { errY: +err1.toFixed(6), dotX90: +dotXZ.toFixed(6), det: +det.toFixed(6) };
    })();
    MES.physique.voieLacteeSync = rotOk;
    ok("G4-MW2", "Voie lactée synchronisée en temps réel sur Cosmos.orienter (orthonormée, rotation 90° exacte Sud→Ouest)",
      rotOk.errY < 1e-4 && rotOk.dotX90 < 1e-4 && Math.abs(rotOk.det - 1) < 1e-4, rotOk);

    ok("G8", "aucune erreur console ni réseau dans le musée V2", !p.erreurs.length && !p.echecs.length, { erreurs: p.erreurs, echecs: p.echecs });
    await p.fermer();
  }

  // ---- 1b. Mesure baseline comparable sur VRAIES images rendues (si --baseline fourni) ----
  if (BASE) {
    const Sbase = await servir(BASE);
    try {
      const p = await b.page({ l: 1280, h: 800, dpr: 1 });
      await p.aller(Sbase.url + "/fr/#explorer-r5");
      await p.attendre("window.essai?.ACT?.length && essai.vueC && !document.querySelector('.voile')", 45000);
      await dors(500);
      const tFix = (36 + (((0.54 - 0.92947800926) % 1) + 1) % 1) / 365.2422;
      for (const prof of ["eco", "auto", "haute"]) {
        MES.baseline[prof] = await mesurerVraiFps(p, tFix, prof);
      }
      ok("G7-P1", "mesures baseline comparables enregistrées (window.images, 3 profils)",
        MES.baseline.eco.deltaImages > 0 && MES.baseline.auto.deltaImages > 0 && MES.baseline.haute.deltaImages > 0, MES.baseline);
      await p.fermer();
    } finally {
      Sbase.fermer();
    }
  }

  // ---- 2. Laboratoire graphique isolé env-lab/ ----
  {
    const p = await b.page({ l: 1280, h: 800, dpr: 1 });
    await p.aller(Slab.url + "/env-lab/");
    await p.attendre("window.LAB?.ENV_V2 && document.querySelector('#hud dd')", 30000);
    await dors(600);

    // Capturer vue beauté jour + mur droit rapproché + sans post-traitement + vues diagnostiques clés
    await p.js("(()=>{document.querySelector('#c-play').checked=false; LAB.setP(0.54); LAB.poserCam('baie');})()");
    await dors(350);
    await p.photo(join(SORTIE, "lab-01-beaute-jour.png"));

    // Sans post-traitement (vérifier que la scène est convaincante sans Bloom)
    await p.js("(()=>{document.querySelector('#c-post').checked=false;})()");
    await dors(350);
    await p.photo(join(SORTIE, "lab-02-sans-post.png"));
    await p.js("(()=>{document.querySelector('#c-post').checked=true;})()");

    // Angle rapproché mur droit du temple (vérification structurale G1 en caméra libre)
    await p.js("LAB.poserCam('temple_droit')");
    await dors(350);
    await p.photo(join(SORTIE, "lab-03-mur-droit-proche.png"));

    // Vues diagnostiques : Normales (1), Rugosité (4), Bathymétrie (8), Déplacement Gerstner (7), Wireframe (9)
    await p.js("LAB.poserCam('navire')");
    for (const [mode, nom] of [[1, "lab-04-diag-normales.png"], [4, "lab-08-diag-rugosite.png"], [8, "lab-05-diag-bathymetrie.png"], [7, "lab-06-diag-gerstner.png"], [9, "lab-07-diag-wireframe.png"]]) {
      await p.js(`(()=>{const s=document.querySelector('#s-debug');s.value='${mode}';s.dispatchEvent(new Event('change'));})()`);
      await dors(300);
      await p.photo(join(SORTIE, nom));
    }
    // Tester tous les modes 0..9 + bascules de sous-systèmes sans erreur WebGL
    for (let m = 0; m <= 9; m++) {
      await p.js(`(()=>{const s=document.querySelector('#s-debug');s.value='${m}';s.dispatchEvent(new Event('change'));})()`);
      await dors(60);
    }
    await p.js("(()=>{const s=document.querySelector('#s-debug');s.value='0';s.dispatchEvent(new Event('change'));})()");
    const nbFlags = await p.js("document.querySelectorAll('#flags input[type=checkbox]').length");
    const hudText = await p.js("document.querySelector('#hud').innerText");
    MES.lab = { nbFlags, hudText };
    ok("G6", "laboratoire env-lab/ opérationnel (12 sous-systèmes, 10 vues diagnostiques, HUD actif)",
      nbFlags === 12 && hudText.includes("Micro-marée") && hudText.includes("Draw calls"), MES.lab);
    ok("G6", "aucune erreur console ni réseau dans env-lab/", !p.erreurs.length && !p.echecs.length, { erreurs: p.erreurs, echecs: p.echecs });
    await p.fermer();
  }
} finally {
  Smusee.fermer();
  Slab.fermer();
  await b.fermer();
}

writeFileSync(join(SORTIE, "qualif-v2-metrics.json"), JSON.stringify({ R, MES }, null, 2));
process.exit(R.some(r => !r.ok) ? 1 : 0);
