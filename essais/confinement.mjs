// Qualification R2 du confinement Chromium (cgroup systemd + nettoyage normal, exception, SIGTERM, SIGKILL).
// Une seule instance à la fois. Usage : node essais/confinement.mjs
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dors, ouvrir, verifierConfinement } from "./nav.mjs";

const ICI = fileURLToPath(new URL(".", import.meta.url));

function scopesActifs() {
  const r = spawnSync("systemctl", ["--user", "list-units", "app-org.chromium*", "--no-legend", "--plain"], { encoding: "utf8" });
  return new Set((r.stdout || "").split("\n").map(l => l.trim().split(/\s+/)[0]).filter(Boolean));
}

function unitesRecette() {
  const r = spawnSync("systemctl", ["--user", "list-units", "anti-recette-*", "--no-legend", "--plain"], { encoding: "utf8" });
  return (r.stdout || "").split("\n").map(l => l.trim().split(/\s+/)[0]).filter(Boolean);
}

function pidsProfil(profil) {
  const res = [];
  for (const nom of readdirSync("/proc")) {
    if (!/^\d+$/.test(nom)) continue;
    try {
      const cmd = readFileSync(`/proc/${nom}/cmdline`, "utf8");
      if (cmd.includes(profil)) res.push({ pid: +nom, cgroup: readFileSync(`/proc/${nom}/cgroup`, "utf8").trim() });
    } catch {}
  }
  return res;
}

async function attendrePropre(profil, unite, scopesAvant, ms = 6000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const pids = pidsProfil(profil);
    const unites = unitesRecette().filter(u => u === unite);
    const dir = existsSync(profil);
    if (!pids.length && !unites.length && !dir) break;
    await dors(150);
  }
  const pids = pidsProfil(profil);
  const unites = unitesRecette().filter(u => u === unite);
  const nouveauxScopes = [...scopesActifs()].filter(s => !scopesAvant.has(s));
  const dir = existsSync(profil);
  return { pids, unites, nouveauxScopes, dir };
}

const rapport = { hote: (spawnSync("hostname", { encoding: "utf8" }).stdout || "").trim(), cas: [] };
const scopesInit = scopesActifs();

// Cas 1 : sortie normale (mode GPU/WebGL si dispo, ou sans-GPU selon variable d'env)
{
  const gpu = process.env.CONFINEMENT_GPU !== "0";
  const b = await ouvrir({ gpu, mem: "1G", cpu: "150%", duree: "2min" });
  const { profil, unite } = b;
  const p = await b.page({ l: 800, h: 600 });
  await p.aller("about:blank");
  const webgl = await p.js("(()=>{try{const c=document.createElement('canvas'),g=c.getContext('webgl2')||c.getContext('webgl');if(!g)return null;const e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)}catch{return null}})()");
  const cg = verifierConfinement(profil, unite, b.pidLanceur);
  const nouveauxScopesPendant = [...scopesActifs()].filter(s => !scopesInit.has(s));
  await b.fermer();
  const apres = await attendrePropre(profil, unite, scopesInit);
  assert.ok(cg.dedans.length > 0 && cg.evades.length === 0, "Cas 1 cgroup: " + JSON.stringify(cg));
  assert.equal(nouveauxScopesPendant.length, 0, "Cas 1 scopes pendant: " + JSON.stringify(nouveauxScopesPendant));
  assert.equal(apres.pids.length, 0, "Cas 1 pids apres: " + JSON.stringify(apres.pids));
  assert.equal(apres.unites.length, 0, "Cas 1 unites apres: " + JSON.stringify(apres.unites));
  assert.equal(apres.dir, false, "Cas 1 profil apres");
  rapport.cas.push({ nom: "normal", gpu, webgl, unite, nbPidsDedans: cg.dedans.length, evades: cg.evades.length, nouveauxScopesPendant, apres, ok: true });
}

// Cas 2 : exception en cours de session (try/finally)
{
  let profil = "", unite = "", cg = null;
  const b = await ouvrir({ gpu: false, args: ["--disable-3d-apis"], mem: "1G", cpu: "150%", duree: "2min" });
  profil = b.profil; unite = b.unite;
  try {
    const p = await b.page({ l: 800, h: 600 });
    await p.aller("about:blank");
    cg = verifierConfinement(profil, unite, b.pidLanceur);
    throw new Error("exception-simulee-r2");
  } catch (e) {
    assert.equal(e.message, "exception-simulee-r2");
  } finally {
    await b.fermer();
  }
  const apres = await attendrePropre(profil, unite, scopesInit);
  assert.ok(cg.dedans.length > 0 && cg.evades.length === 0, "Cas 2 cgroup");
  assert.equal(apres.pids.length, 0);
  assert.equal(apres.unites.length, 0);
  assert.equal(apres.nouveauxScopes.length, 0);
  assert.equal(apres.dir, false);
  rapport.cas.push({ nom: "exception", unite, nbPidsDedans: cg.dedans.length, evades: cg.evades.length, apres, ok: true });
}

// Cas 3 et 4 : SIGTERM puis SIGKILL envoyés au processus pilote enfant
for (const sig of ["SIGTERM", "SIGKILL"]) {
  const script = `
    import { ouvrir, verifierConfinement } from ${JSON.stringify(ICI + "nav.mjs")};
    const b = await ouvrir({ gpu: false, args: ["--disable-3d-apis"], mem: "1G", cpu: "150%", duree: "2min" });
    const p = await b.page({ l: 800, h: 600 });
    await p.aller("about:blank");
    const cg = verifierConfinement(b.profil, b.unite, b.pidLanceur);
    console.log(JSON.stringify({ profil: b.profil, unite: b.unite, dedans: cg.dedans.length, evades: cg.evades.length }));
    setInterval(() => {}, 1000);
  `;
  const child = spawn(process.execPath, ["--input-type=module", "-e", script], { stdio: ["ignore", "pipe", "pipe"] });
  let out = "", err = "";
  const info = await new Promise((ok, ko) => {
    const t = setTimeout(() => ko(new Error(sig + " timeout: " + err)), 25000);
    child.stderr.on("data", d => err += d);
    child.stdout.on("data", d => {
      out += d;
      const line = out.split("\n").find(l => l.trim().startsWith("{"));
      if (line) { clearTimeout(t); ok(JSON.parse(line)); }
    });
    child.once("exit", code => { clearTimeout(t); ko(new Error(sig + " exit prematuré " + code + " " + err)); });
  });
  assert.ok(info.dedans > 0 && info.evades === 0, sig + " cgroup: " + JSON.stringify(info));
  const nouveauxScopesPendant = [...scopesActifs()].filter(s => !scopesInit.has(s));
  assert.equal(nouveauxScopesPendant.length, 0, sig + " scopes pendant");
  child.kill(sig);
  await new Promise(r => child.once("close", r));
  const apres = await attendrePropre(info.profil, info.unite, scopesInit, 8000);
  assert.equal(apres.pids.length, 0, sig + " pids apres: " + JSON.stringify(apres.pids));
  assert.equal(apres.unites.length, 0, sig + " unites apres: " + JSON.stringify(apres.unites));
  assert.equal(apres.nouveauxScopes.length, 0, sig + " scopes apres: " + JSON.stringify(apres.nouveauxScopes));
  assert.equal(apres.dir, false, sig + " profil apres");
  rapport.cas.push({ nom: sig, unite: info.unite, nbPidsDedans: info.dedans, evades: info.evades, nouveauxScopesPendant, apres, ok: true });
}

console.log(JSON.stringify(rapport, null, 2));
