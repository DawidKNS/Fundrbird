import path from "node:path";
import { readEnv } from "./env";

/**
 * Test environment configuration.
 *
 * The environment is selected with TEST_ENV (default: "local").
 * Every value can be overridden with an environment variable (e.g. BASE_URL) – no code changes.
 *
 * New environment = new entry in ENVIRONMENTS.
 */
interface EnvironmentDefinition {
  /** Application URL (UI and API are served from the same host). */
  baseURL: string;
  /** Whether Playwright should start a local application instance (webServer). */
  startLocalApp: boolean;
}

const ENVIRONMENTS = {
  /** Application from the .rolnopol/ directory, started automatically by Playwright. */
  local: { baseURL: "http://localhost:3000", startLocalApp: true },
  /** Application already running elsewhere (Docker, test server) – requires BASE_URL. */
  remote: { baseURL: "", startLocalApp: false },
} as const satisfies Record<string, EnvironmentDefinition>;

export type EnvironmentName = keyof typeof ENVIRONMENTS;

const API_PATH = "/api/v1";

const isEnvironmentName = (value: string): value is EnvironmentName => value in ENVIRONMENTS;

const resolveEnvironmentName = (): EnvironmentName => {
  const name = readEnv("TEST_ENV") ?? "local";
  if (!isEnvironmentName(name)) {
    throw new Error(
      `Unknown environment TEST_ENV="${name}". Available: ${Object.keys(ENVIRONMENTS).join(", ")}.`,
    );
  }
  return name;
};

const resolveBaseURL = (name: EnvironmentName): string => {
  const baseURL = readEnv("BASE_URL") ?? ENVIRONMENTS[name].baseURL;
  if (!baseURL) {
    throw new Error(`Environment "${name}" requires BASE_URL (e.g. http://localhost:3000).`);
  }
  try {
    return new URL(baseURL).origin;
  } catch {
    throw new Error(`BASE_URL="${baseURL}" is not a valid URL.`);
  }
};

const name = resolveEnvironmentName();
const baseURL = resolveBaseURL(name);

/**
 * Resolved configuration of the current run – the single source of truth for
 * playwright.config.ts, fixtures, API clients and mocks.
 */
export const AppTestConfig = Object.freeze({
  name,
  baseURL,
  apiPath: API_PATH,
  apiBaseURL: `${baseURL}${API_PATH}`,
  startLocalApp: ENVIRONMENTS[name].startLocalApp,
  isCI: !!readEnv("CI"),
  /** Directory with the local copy of the application (npm run app:install). */
  appDir: path.resolve(__dirname, "../.rolnopol"),
});

export type AppTestConfig = typeof AppTestConfig;
