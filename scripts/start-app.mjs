/**
 * Starts the local copy of the application (.rolnopol/) in test mode.
 * Used by webServer in playwright.config.ts; can also be run manually: npm run app:start
 *
 * NODE_ENV=test is Rolnopol's built-in mode for test automation:
 *  - restores the JSON database to its base state on startup (repeatable data),
 *  - disables rate limiting (parallel tests do not get 429),
 *  - writes data immediately (no write debounce).
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = path.join(ROOT, ".rolnopol");

if (!existsSync(path.join(APP_DIR, "node_modules"))) {
  console.error("Application not found in .rolnopol/ – run first: npm run app:install");
  process.exit(1);
}

const port = process.env.PORT || new URL(process.env.BASE_URL || "http://localhost:3000").port;

// --log-file: application logs go to logs/rolnopol.log instead of the test console
// (the app logs expected errors, e.g. rejected logins, which clutters test output).
const logToFile = process.argv.includes("--log-file");
const logFile = path.join(ROOT, "logs", "rolnopol.log");
let output = "inherit";
if (logToFile) {
  mkdirSync(path.dirname(logFile), { recursive: true });
  output = openSync(logFile, "w");
  console.log(`Application logs: ${path.relative(ROOT, logFile)}`);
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
