// Pilote minimal de Chromium par son protocole de débogage, et serveur de fichiers local. Aucune dépendance.
import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:http";
import { readdirSync, readFileSync, rmSync } from "node:fs";
import { readFile, stat, mkdtemp, mkdir, rm } from "node:fs/promises";
import { basename, extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml" };
export const dors = ms => new Promise(r => setTimeout(r, ms));

// reglages.retard(chemin) -> ms ; reglages.panne(chemin) -> true pour répondre 503
export async function servir(dossier, reglages = {}) {
  const demandes = [];
  const s = createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
    demandes.push(p);
    if (reglages.retard) await dors(reglages.retard(p) || 0);
    if (reglages.panne?.(p)) { r.writeHead(503); return r.end(); }
    try {
      let f = join(dossier, normalize(p));
      if ((await stat(f)).isDirectory()) f = join(f, "index.html");
      const b = await readFile(f);
      const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || "");       // l'audio se lit par morceaux, comme sur GitHub Pages
      if (m) { const a = +m[1], z = Math.min(b.length - 1, m[2] ? +m[2] : b.length - 1); r.writeHead(206, { "content-type": TYPES[extname(f)] || (f.endsWith(".m4a") ? "audio/mp4" : "application/octet-stream"), "content-range": `bytes ${a}-${z}/${b.length}`, "accept-ranges": "bytes" }); return r.end(b.subarray(a, z + 1)); }
      r.writeHead(200, { "content-type": TYPES[extname(f)] || "application/octet-stream" });
      r.end(b);
    } catch { r.writeHead(404); r.end("404"); }
  });
  await new Promise(ok => s.listen(0, "127.0.0.1", ok));
  return { url: `http://127.0.0.1:${s.address().port}`, demandes, fermer: () => s.close(), reglages };
}

export function verifierConfinement(profil, unite, ignorerPid = 0) {
  const dedans = [], evades = [];
  for (const nom of readdirSync("/proc")) {
    if (!/^\d+$/.test(nom)) continue;
    const pid = +nom;
    if (pid === ignorerPid || pid === process.pid) continue;
    try {
      const cmd = readFileSync(`/proc/${nom}/cmdline`, "utf8");
      if (!cmd.includes(profil)) continue;
      const cg = readFileSync(`/proc/${nom}/cgroup`, "utf8").trim();
      const entree = { pid, cgroup: cg, comm: readFileSync(`/proc/${nom}/comm`, "utf8").trim() };
      if (cg.endsWith("/" + unite)) dedans.push(entree);
      else evades.push(entree);
    } catch {}
  }
  return { dedans, evades };
}

export async function ouvrir({ gpu = true, args = [], mem = "3G", cpu = "200%", duree = "30min" } = {}) {
  const baseTmp = resolve(tmpdir());
  const profil = resolve(await mkdtemp(join(baseTmp, "anti-")));
  if (!profil.startsWith(baseTmp + "/") || !basename(profil).startsWith("anti-")) {
    throw Error("Chemin de profil temporaire invalide : " + profil);
  }
  const xdg = join(profil, "xdg");
  await mkdir(xdg, { mode: 0o700 });
  // Le groupe de contrôle du service contient tous les processus Chromium (browser, GPU, rendu).
  // Neutraliser D-Bus de session et XDG_RUNTIME_DIR empêche Chromium de migrer hors du cgroup
  // vers un scope app-org.chromium.Chromium-*.scope. ExecStopPost garantit le nettoyage du profil
  // temporaire même en cas de SIGKILL du pilote.
  const unite = "anti-recette-" + basename(profil) + ".service";
  const p = spawn("systemd-run", ["--user", "--quiet", "--wait", "--pipe", "--collect", "--unit=" + unite,
    "-p", "KillMode=control-group", "-p", "TimeoutStopSec=5s", "-p", `ExecStopPost=/usr/bin/rm -rf -- ${profil}`, "-p", `MemoryMax=${mem}`,
    "-p", `CPUQuota=${cpu}`, "-p", `RuntimeMaxSec=${duree}`,
    "-E", "DBUS_SESSION_BUS_ADDRESS=unix:path=/dev/null",
    "-E", `XDG_RUNTIME_DIR=${xdg}`,
    "-E", `ANTI_PROFIL=${profil}`,
    process.execPath, fileURLToPath(new URL("./garde-chromium.mjs", import.meta.url)),
    "--disable-extensions", "--disable-background-networking", "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--mute-audio", "--hide-scrollbars", "--disable-background-timer-throttling",
    ...(gpu ? ["--use-angle=gl", "--ignore-gpu-blocklist", "--enable-gpu"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]), ...args, "about:blank"], { stdio: ["pipe", "ignore", "pipe"] });
  let W, contexte, n = 0, fini = false;
  const att = new Map, ecoutes = new Set;
  const stop = () => {
    if (!fini) spawnSync("systemctl", ["--user", "stop", unite], { timeout: 10000, stdio: "ignore" });
  };
  const sortie = new Promise(resolve => p.once("close", () => { fini = true; resolve(); }));
  const signal = () => {
    stop();
    try { rmSync(profil, { recursive: true, force: true }); } catch {}
    process.exit(130);
  };
  process.once("exit", stop);
  for (const nom of ["SIGINT", "SIGTERM", "SIGHUP"]) process.once(nom, signal);
  async function fermer() {
    try {
      if (W?.readyState === WebSocket.OPEN) {
        W.send(JSON.stringify({ id: ++n, method: "Browser.close" }));
        await Promise.race([sortie, dors(2500)]);
      }
    } finally {
      stop(); W?.close();
      await Promise.race([sortie, dors(2000)]);
      if (!fini) throw Error("Fermeture de Chromium non confirmée : " + unite);
      process.off("exit", stop);
      for (const nom of ["SIGINT", "SIGTERM", "SIGHUP"]) process.off(nom, signal);
      await rm(profil, { recursive: true, force: true });
    }
  }
  try {
    await new Promise((ok, ko) => {
      let t = "";
      const timer = setTimeout(() => ko(Error("Chromium muet " + t)), 20000);
      timer.unref();
      p.once("error", ko);
      p.once("exit", () => ko(Error(t)));
      p.stderr.on("data", d => {
        if (W) return;
        t = (t + d).slice(-4096);
        const m = t.match(/ws:\/\/[^\s]+/);
        if (!m) return;
        W = new WebSocket(m[0]);
        W.onopen = () => { clearTimeout(timer); ok(); };
        W.onerror = () => ko(Error("Connexion Chromium impossible"));
      });
    });
    const etatCg = verifierConfinement(profil, unite, p.pid);
    if (!etatCg.dedans.length || etatCg.evades.length) {
      throw Error(`Confinement Chromium non confirmé (${unite}) : dedans=${etatCg.dedans.length}, evades=${JSON.stringify(etatCg.evades)}`);
    }
  } catch (e) { await fermer(); throw e; }
  W.onclose = () => {
    for (const [,ko] of att.values()) ko(Error("Chromium fermé"));
    att.clear();
  };
  async function fermerPage(id = contexte) {
    if (!id || id !== contexte) return;
    await envoyer("Target.disposeBrowserContext", {browserContextId: id});
    contexte = null; ecoutes.clear();
  }
  W.onmessage = e => { const m = JSON.parse(e.data); if (m.id && att.has(m.id)) { const [ok, ko] = att.get(m.id); att.delete(m.id); m.error ? ko(Error(m.error.message)) : ok(m.result); } else for (const f of ecoutes) f(m); };
  const envoyer = (method, params = {}, sessionId) => new Promise((ok, ko) => { if (W.readyState !== WebSocket.OPEN) return ko(Error("Chromium fermé")); att.set(++n, [ok, ko]); W.send(JSON.stringify({ id: n, method, params, sessionId })); });
  return {
    async page({ l = 1440, h = 900, mobile = false, dpr = 1, calme = false, langue = "fr", sombre = false } = {}) {
      await fermerPage();
      const { browserContextId } = await envoyer("Target.createBrowserContext", {disposeOnDetach: true});
      contexte = browserContextId;
      const { targetId } = await envoyer("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId } = await envoyer("Target.attachToTarget", { targetId, flatten: true });
      const c = (m, q) => envoyer(m, q, sessionId), erreurs = [], echecs = []; let octets = 0;
      ecoutes.add(m => { if (m.sessionId !== sessionId) return; if (m.method === "Runtime.exceptionThrown") erreurs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text); if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") erreurs.push(m.params.args.map(a => a.value || a.description).join(" ")); if (m.method === "Network.loadingFinished") octets += m.params.encodedDataLength; if (m.method === "Network.responseReceived" && m.params.response.status >= 400) echecs.push(m.params.response.status + " " + m.params.response.url); });
      await c("Page.enable"); await c("Runtime.enable"); await c("Network.enable");
      const taille = (l, h, mobile, dpr) => c("Emulation.setDeviceMetricsOverride", { width: l, height: h, deviceScaleFactor: dpr, mobile });
      await taille(l, h, mobile, dpr); if (mobile) await c("Emulation.setTouchEmulationEnabled", { enabled: true });
      if (calme) await c("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
      await c("Emulation.setLocaleOverride", { locale: langue }).catch(() => {});
      await c("Network.setUserAgentOverride", { userAgent: "Mozilla/5.0 Chrome/159 essai", acceptLanguage: langue });
      const js = async (e) => { const r = await c("Runtime.evaluate", { expression: e, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw Error((r.exceptionDetails.exception?.description || r.exceptionDetails.text) + "\n  " + e.slice(0, 200)); return r.result.value; };
      const attendre = async (e, ms = 60000) => { const t0 = Date.now(); for (;;) { if (await js(`!!(${e})`).catch(() => false)) return Date.now() - t0; if (Date.now() - t0 > ms) throw Error("délai dépassé : " + e); await dors(60); } };
      return { c, js, attendre, taille, erreurs, echecs, octets: () => octets, aller: url => c("Page.navigate", { url }),
        photo: async (f, q = 82) => { const { data } = await c("Page.captureScreenshot", { format: f.endsWith("png") ? "png" : "jpeg", ...(f.endsWith("png") ? {} : { quality: q }) }); await (await import("node:fs/promises")).writeFile(f, Buffer.from(data, "base64")); },
        touche: async (key, code = key, k = 0, mods = 0) => { for (const type of ["keyDown", "keyUp"]) await c("Input.dispatchKeyEvent", { type, key, code, windowsVirtualKeyCode: k, modifiers: mods, ...(type === "keyDown" && key === "Enter" ? { text: "\r" } : {}) }); },
        clic: async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await c("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); },
        fermer: () => fermerPage(browserContextId) };
    },
    fermerPage, fermer, unite, profil, pidLanceur: p.pid
  };
}
