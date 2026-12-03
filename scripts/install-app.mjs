/**
 * Pobiera aplikację Rolnopol do katalogu .rolnopol/ w PRZYPIĘTEJ wersji (commit)
 * i instaluje jej zależności. Przypięcie wersji gwarantuje, że testy lokalnie
 * i w CI biegną zawsze na tym samym kodzie aplikacji.
 *
 *   npm run app:install              – instaluje, jeśli brak lub inna wersja
 *   npm run app:install -- --force   – instaluje od nowa
 *
 * Zmienne: ROLNOPOL_REPO (URL repozytorium), ROLNOPOL_REF (commit SHA).
 */
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = path.join(ROOT, ".rolnopol");
const REPO = process.env.ROLNOPOL_REPO || "https://github.com/jaktestowac/rolnopol.git";
const REF = process.env.ROLNOPOL_REF || "02751a9497d28817b7a0071bdc50e9d8549585ac";
const force = process.argv.includes("--force");

const run = (command, cwd = APP_DIR) => execSync(command, { cwd, stdio: "inherit" });

const installedRef = () => {
  const head = path.join(APP_DIR, ".git", "HEAD");
  return existsSync(head) ? readFileSync(head, "utf8").trim() : undefined;
};

const hasDependencies = () => existsSync(path.join(APP_DIR, "node_modules"));

if (!force && installedRef() === REF && hasDependencies()) {
  console.log(`Rolnopol ${REF.slice(0, 7)} jest już zainstalowany w .rolnopol/`);
  process.exit(0);
}

console.log(`Instaluję Rolnopol ${REF.slice(0, 7)} z ${REPO} ...`);
rmSync(APP_DIR, { recursive: true, force: true });
mkdirSync(APP_DIR, { recursive: true });

run("git init --quiet");
run(`git remote add origin ${REPO}`);
run(`git fetch --quiet --depth 1 origin ${REF}`);
run("git -c advice.detachedHead=false checkout --quiet FETCH_HEAD");
run("npm ci --no-audit --no-fund --loglevel=error");

console.log("Gotowe. Start aplikacji: npm run app:start (lub automatycznie przez npm test).");
