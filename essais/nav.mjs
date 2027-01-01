// Pilote minimal de Chromium par son protocole de débogage, et serveur de fichiers local. Aucune dépendance.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFile, stat, mkdtemp, rm } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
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

export async function ouvrir({ gpu = true, args = [] } = {}) {
  const profil = await mkdtemp(join(tmpdir(), "anti-"));
  const p = spawn("chromium", ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profil}`, "--no-first-run", "--mute-audio", "--hide-scrollbars", "--disable-background-timer-throttling",
    ...(gpu ? ["--use-angle=gl", "--ignore-gpu-blocklist", "--enable-gpu"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"]), ...args, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const ws = await new Promise((ok, ko) => { let t = ""; p.stderr.on("data", d => { t += d; const m = t.match(/ws:\/\/\S+/); if (m) ok(m[0]); }); p.on("exit", () => ko(Error(t))); setTimeout(() => ko(Error("chromium muet\n" + t)), 20000); });
  const W = new WebSocket(ws); await new Promise(ok => W.onopen = ok);
  let n = 0; const att = new Map, ecoutes = new Set;
  W.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, ko] = att.get(m.id); att.delete(m.id); m.error ? ko(Error(m.error.message)) : ok(m.result); } else for (const f of ecoutes) f(m); };
  const envoyer = (method, params = {}, sessionId) => new Promise((ok, ko) => { att.set(++n, [ok, ko]); W.send(JSON.stringify({ id: n, method, params, sessionId })); });
  return {
    async page({ l = 1440, h = 900, mobile = false, dpr = 1, calme = false, langue = "fr", sombre = false } = {}) {
      const { browserContextId } = await envoyer("Target.createBrowserContext");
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
        fermer: () => envoyer("Target.closeTarget", { targetId }) };
    },
    async fermer() { W.close(); p.kill(); await dors(400); await rm(profil, { recursive: true, force: true }).catch(() => {}); }
  };
}
