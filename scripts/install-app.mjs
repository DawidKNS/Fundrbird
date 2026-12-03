/**
 * Downloads the Rolnopol application into .rolnopol/ at a PINNED version (commit)
 * and installs its dependencies. Pinning guarantees that tests run against the same
 * application code locally and in CI.
 *
 *   npm run app:install              – installs if missing or a different version is present
 *   npm run app:install -- --force   – reinstalls from scratch
 *
 * Variables: ROLNOPOL_REPO (repository URL), ROLNOPOL_REF (commit SHA).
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
  console.log(`Rolnopol ${REF.slice(0, 7)} is already installed in .rolnopol/`);
  process.exit(0);
}

console.log(`Installing Rolnopol ${REF.slice(0, 7)} from ${REPO} ...`);
rmSync(APP_DIR, { recursive: true, force: true });
mkdirSync(APP_DIR, { recursive: true });

run("git init --quiet");
run(`git remote add origin ${REPO}`);
run(`git fetch --quiet --depth 1 origin ${REF}`);
run("git -c advice.detachedHead=false checkout --quiet FETCH_HEAD");
run("npm ci --no-audit --no-fund --loglevel=error");

console.log("Done. Start the app with: npm run app:start (or automatically via npm test).");
