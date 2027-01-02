// Processus principal de l'unité systemd. Le tube appartient au pilote : même
// après un SIGKILL de celui-ci, sa fermeture arrête Chromium et nettoie le profil,
// puis systemd (KillMode=control-group) garantit l'arrêt de tout le groupe.
import { spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { basename } from "node:path";

const profil = process.env.ANTI_PROFIL || "";
const nettoyer = () => {
  if (profil && basename(profil).startsWith("anti-")) {
    try { rmSync(profil, { recursive: true, force: true }); } catch {}
  }
};

const chromium = spawn("/usr/lib/chromium/chromium", process.argv.slice(2), { stdio: ["ignore", "ignore", "inherit"] });
let fini = false, enArret = false, timer = null;
chromium.once("exit", code => {
  fini = true;
  if (timer) clearTimeout(timer);
  if (enArret) nettoyer();
  process.exit(enArret ? 0 : (code ?? 1));
});

function arreter() {
  if (enArret) return;
  enArret = true;
  if (fini) { nettoyer(); process.exit(0); }
  try { chromium.kill("SIGTERM"); } catch {}
  timer = setTimeout(() => {
    if (!fini) try { chromium.kill("SIGKILL"); } catch {}
  }, 2000);
  timer.unref();
}

process.stdin.on("end", arreter);
process.once("SIGTERM", arreter);
process.once("SIGINT", arreter);
process.stdin.resume();
