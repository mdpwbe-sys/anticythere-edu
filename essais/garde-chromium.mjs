// Processus principal de l'unité systemd. Le tube appartient au pilote : même
// après un SIGKILL de celui-ci, sa fermeture arrête tout le groupe de contrôle.
import {spawn} from "node:child_process";
const chromium = spawn("/usr/lib/chromium/chromium", process.argv.slice(2), {stdio:["ignore","ignore","inherit"]});
chromium.once("exit", code => process.exit(code ?? 1));
process.stdin.on("end", () => process.exit(0));
process.stdin.resume();
