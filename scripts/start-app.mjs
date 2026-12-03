/**
 * Uruchamia lokalną kopię aplikacji (.rolnopol/) w trybie testowym.
 * Używany przez webServer w playwright.config.ts, można też ręcznie: npm run app:start
 *
 * NODE_ENV=test to wbudowany w Rolnopol tryb dla automatyzacji:
 *  - przywraca bazę JSON do stanu bazowego przy starcie (powtarzalne dane),
 *  - wyłącza rate limiting (testy równoległe nie dostają 429),
 *  - zapisuje dane natychmiast (bez opóźnień zapisu).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = path.join(ROOT, ".rolnopol");

if (!existsSync(path.join(APP_DIR, "node_modules"))) {
  console.error("Brak aplikacji w .rolnopol/ – uruchom najpierw: npm run app:install");
  process.exit(1);
}

const port = process.env.PORT || new URL(process.env.BASE_URL || "http://localhost:3000").port;

// --log-file: logi aplikacji trafiają do logs/rolnopol.log zamiast do konsoli testów
// (aplikacja loguje oczekiwane błędy, np. odrzucone logowania, co zaśmieca wynik testów).
const logToFile = process.argv.includes("--log-file");
const logFile = path.join(ROOT, "logs", "rolnopol.log");
let output = "inherit";
if (logToFile) {
  mkdirSync(path.dirname(logFile), { recursive: true });
  output = openSync(logFile, "w");
  console.log(`Logi aplikacji: ${path.relative(ROOT, logFile)}`);
}

const app = spawn(process.execPath, ["api/index.js"], {
  cwd: APP_DIR,
  stdio: ["ignore", output, output],
  env: { ...process.env, NODE_ENV: "test", PORT: port || "3000" },
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => app.kill(signal));
}
app.on("exit", (code) => process.exit(code ?? 0));
