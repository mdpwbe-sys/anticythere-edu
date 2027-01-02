// Laboratoire graphique isolé Environment V2 — exécute exactement ENV_MONDE et exterieur().
"use strict";
const TAU = 2 * Math.PI, DEG = 180 / Math.PI;
const borne = (v, a, b) => Math.max(a, Math.min(b, v));
const lisse = (a, z, x) => { const k = borne((x - a) / (z - a), 0, 1); return k * k * (3 - 2 * k); };
const cielDe = p => { const h = -Math.cos(TAU * p); return { p, jour: lisse(-.15, .4, h), crep: Math.exp(-(((h - .02) / .3) ** 2)), nuit: 1 - lisse(-.4, .05, h), astre: 1 }; };

// Stub minimal de Cosmos pour l'isolation du laboratoire graphique (les étoiles complètes restent dans l'atelier).
window.Cosmos = {
  catalogue(T) { const g = new T.Points(new T.BufferGeometry(), new T.PointsMaterial()); g.visible = false; return g; },
  orienter() {}
};

const $ = s => document.querySelector(s);
const cont = $("#scene");
const R = new THREE.WebGLRenderer({ antialias: true });
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.02;
cont.append(R.domElement);

const S = new THREE.Scene();
S.background = new THREE.Color(0x0b0705);
const cam = new THREE.PerspectiveCamera(46, 1, 8, 9000);
const racine = new THREE.Group();
S.add(racine);

const uni = { t: { value: 0 }, j: { value: new THREE.Vector4(1, 0, 0, 1) }, p0: { value: .54 }, el: { value: .5 } };
const majDehors = exterieur(racine, false, uni);

const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
const comp = new THREE.EffectComposer(R, rt);
const rp = new THREE.RenderPass(S, cam);
const origRender = rp.render.bind(rp);
let calls = 0, tris = 0;
rp.render = (...a) => { R.info.autoReset = false; R.info.reset(); origRender(...a); calls = R.info.render.calls; tris = R.info.render.triangles; R.info.autoReset = true; };
comp.addPass(rp);
const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(4, 4), .24, .48, 1.25);
comp.addPass(bloom);
comp.addPass(new THREE.OutputPass());

// Caméra orbitale / libre en mètres (convertie en mm dans le repère de racine).
const CAMS = {
  baie:         { pos: [0, .65, -1.18], cible: [0, -14, -420], fov: 46 },
  temple:       { pos: [0, .65, -1.18], cible: [-22, 22, -738], fov: 12 },
  temple_droit: { pos: [140, 26, -610], cible: [-10, 20, -738], fov: 28 },
  navire:       { pos: [10, 4, -340],   cible: [20, -34, -500], fov: 26 },
  survol:       { pos: [-190, 140, -180], cible: [-10, -12, -620], fov: 42 },
  rivage:       { pos: [-38, -28, -260], cible: [28, -36, -500], fov: 36 }
};
const camEtat = { pos: new THREE.Vector3(), cible: new THREE.Vector3(), fov: 46 };
function poserCam(nom) {
  const k = CAMS[nom]; if (!k) return;
  camEtat.pos.set(...k.pos); camEtat.cible.set(...k.cible); camEtat.fov = k.fov;
  cam.fov = k.fov; cam.updateProjectionMatrix();
}
poserCam("baie");

// Orbite souris / molette
let drag = null;
R.domElement.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY, b: e.button }; R.domElement.setPointerCapture(e.pointerId); });
R.domElement.addEventListener("pointerup", () => drag = null);
R.domElement.addEventListener("pointermove", e => {
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
  const off = camEtat.pos.clone().sub(camEtat.cible);
  if (drag.b === 2 || e.shiftKey) {
    const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(-dx * off.length() * .001);
    const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1).multiplyScalar(dy * off.length() * .001);
    camEtat.pos.add(right).add(up); camEtat.cible.add(right).add(up);
  } else {
    const sph = new THREE.Spherical().setFromVector3(off);
    sph.theta -= dx * .005; sph.phi = borne(sph.phi - dy * .005, .06, Math.PI - .06);
    camEtat.pos.copy(camEtat.cible).add(new THREE.Vector3().setFromSpherical(sph));
  }
});
R.domElement.addEventListener("wheel", e => {
  e.preventDefault();
  const off = camEtat.pos.clone().sub(camEtat.cible).multiplyScalar(Math.exp(e.deltaY * .001));
  if (off.length() > 4 && off.length() < 3500) camEtat.pos.copy(camEtat.cible).add(off);
}, { passive: false });
R.domElement.addEventListener("contextmenu", e => e.preventDefault());

// Liaison UI
const FLAGS = [
  ["terrain", "Terrain"], ["vegetation", "Végétation"], ["oceanDisp", "Houle 3D"],
  ["foam", "Écume & sillage"], ["tides", "Micro-marée"], ["shipPhysics", "Navire 4 pts"],
  ["atmosphere", "Rayleigh / Mie"], ["clouds", "Nuages"], ["shadows", "Ombres relief"],
  ["ao", "AO contact"], ["reflections", "Fresnel"], ["volumetrics", "Volumétrie"]
];
const flagsEl = $("#flags");
for (const [k, nom] of FLAGS) {
  const l = document.createElement("label"), i = document.createElement("input");
  i.type = "checkbox"; i.checked = ENV_V2.ctrl.flags[k];
  i.onchange = () => { ENV_V2.ctrl.flags[k] = i.checked; ENV_V2.appliquer(); };
  l.append(i, nom); flagsEl.append(l);
}

$("#cams").onclick = e => { const b = e.target.closest("[data-cam]"); if (b) poserCam(b.dataset.cam); };
const setP = v => { $("#s-p").value = v; const mn = Math.round(v * 1440); $("#o-p").textContent = String(Math.floor(mn / 60) % 24).padStart(2, "0") + ":" + String(mn % 60).padStart(2, "0"); };
$("#heures").onclick = e => { const b = e.target.closest("[data-p]"); if (b) setP(+b.dataset.p); };
$("#s-p").oninput = e => setP(+e.target.value);
$("#s-el").oninput = e => { $("#o-el").textContent = (+e.target.value).toFixed(2); };
$("#s-debug").onchange = e => { ENV_V2.ctrl.debug = +e.target.value; ENV_V2.appliquer(); };
$("#s-qual").onchange = e => {
  const v = e.target.value;
  ENV_V2.qualite(v === "cinematic" ? "haute" : v);
  ENV_V2.ctrl.config.forceVol = v !== "eco";
  redim(v);
};
$("#s-vent").oninput = e => { ENV_V2.ctrl.config.wind = +e.target.value; $("#o-vent").textContent = (+e.target.value).toFixed(2); ENV_V2.appliquer(); };
$("#s-onde").oninput = e => { ENV_V2.ctrl.config.waveScale = +e.target.value; $("#o-onde").textContent = (+e.target.value).toFixed(2); ENV_V2.appliquer(); };
$("#s-brume").oninput = e => { ENV_V2.ctrl.config.mist = +e.target.value; $("#o-brume").textContent = (+e.target.value).toFixed(2); ENV_V2.appliquer(); };
$("#s-exp").oninput = e => { R.toneMappingExposure = +e.target.value; $("#o-exp").textContent = (+e.target.value).toFixed(2); };
$("#c-aces").onchange = e => { R.toneMapping = e.target.checked ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping; };

function redim(mode = $("#s-qual").value) {
  const w = Math.max(320, innerWidth - 300), h = innerHeight;
  const dpr = mode === "eco" ? 0.75 : mode === "auto" ? Math.min(1.5, devicePixelRatio) : mode === "cinematic" ? Math.min(2, devicePixelRatio) : Math.min(1.75, devicePixelRatio);
  R.setPixelRatio(dpr); R.setSize(w, h);
  cam.aspect = w / h; cam.updateProjectionMatrix();
  comp.setPixelRatio(dpr); comp.setSize(w, h);
}
addEventListener("resize", () => redim());
redim();

let tSim = 0, last = performance.now(), frames = 0, hudT = 0, fps = 0;
function boucle(now) {
  requestAnimationFrame(boucle);
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  if ($("#c-play").checked) tSim += dt;
  const p = +$("#s-p").value, el = +$("#s-el").value, J = cielDe(p);
  uni.t.value = tSim; uni.p0.value = p; uni.el.value = el;
  uni.j.value.set(J.jour, J.crep, J.nuit, J.astre);
  majDehors(tSim, J, el);

  cam.position.copy(camEtat.pos).multiplyScalar(1000);
  cam.lookAt(camEtat.cible.clone().multiplyScalar(1000));
  cam.updateMatrixWorld();

  if ($("#c-post").checked && ENV_V2.ctrl.debug === 0) {
    comp.render();
  } else {
    R.info.autoReset = false; R.info.reset();
    R.render(S, cam);
    calls = R.info.render.calls; tris = R.info.render.triangles;
    R.info.autoReset = true;
  }

  frames++;
  if (now - hudT > 400) {
    fps = frames * 1000 / (now - hudT); frames = 0; hudT = now;
    const inf = ENV_V2.info();
    $("#hud").innerHTML = [
      ["FPS / Image", `${fps.toFixed(1)} fps (${(1000 / Math.max(fps, 1)).toFixed(1)} ms)`],
      ["Draw calls / Tris", `${calls} / ${(tris / 1000).toFixed(1)} k`],
      ["Terrain / Océan", `${(inf.trisTerrain / 1000).toFixed(0)} k / ${(inf.trisMer / 1000).toFixed(0)} k`],
      ["Instances vég./roche", `${inf.instancesVeg}`],
      ["Micro-marée", `${inf.maree >= 0 ? "+" : ""}${(inf.maree * 100).toFixed(1)} cm`],
      ["Navire (houle)", `${inf.houleNavire >= 0 ? "+" : ""}${inf.houleNavire} m`],
      ["Tangage / Roulis", `${inf.tangage}° / ${inf.roulis}°`]
    ].map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("");
  }
}
requestAnimationFrame(boucle);

window.LAB = { poserCam, setP, ENV_V2, R, comp, bloom, cam };
