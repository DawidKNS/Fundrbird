import path from "node:path";
import { readEnv } from "./env";

/**
 * Konfiguracja środowisk testowych.
 *
 * Wybór środowiska: zmienna TEST_ENV (domyślnie "local").
 * Każdą wartość można nadpisać zmienną środowiskową (np. BASE_URL) – bez zmian w kodzie.
 *
 * Nowe środowisko = nowy wpis w ENVIRONMENTS.
 */
interface EnvironmentDefinition {
  /** Adres aplikacji (UI i API są serwowane z jednego hosta). */
  baseURL: string;
  /** Czy Playwright ma sam uruchomić lokalną instancję aplikacji (webServer). */
  startLocalApp: boolean;
}

const ENVIRONMENTS = {
  /** Aplikacja z katalogu .rolnopol/ uruchamiana automatycznie przez Playwright. */
  local: { baseURL: "http://localhost:3000", startLocalApp: true },
  /** Aplikacja działa już gdzie indziej (Docker, serwer testowy) – wymaga BASE_URL. */
  remote: { baseURL: "", startLocalApp: false },
} as const satisfies Record<string, EnvironmentDefinition>;

export type EnvironmentName = keyof typeof ENVIRONMENTS;

const API_PATH = "/api/v1";

const isEnvironmentName = (value: string): value is EnvironmentName => value in ENVIRONMENTS;

const resolveEnvironmentName = (): EnvironmentName => {
  const name = readEnv("TEST_ENV") ?? "local";
  if (!isEnvironmentName(name)) {
    throw new Error(
      `Nieznane środowisko TEST_ENV="${name}". Dostępne: ${Object.keys(ENVIRONMENTS).join(", ")}.`,
    );
  }
  return name;
};

const resolveBaseURL = (name: EnvironmentName): string => {
  const baseURL = readEnv("BASE_URL") ?? ENVIRONMENTS[name].baseURL;
  if (!baseURL) {
    throw new Error(`Środowisko "${name}" wymaga zmiennej BASE_URL (np. http://localhost:3000).`);
  }
  try {
    return new URL(baseURL).origin;
  } catch {
    throw new Error(`BASE_URL="${baseURL}" nie jest poprawnym adresem URL.`);
  }
};

const name = resolveEnvironmentName();
const baseURL = resolveBaseURL(name);

/**
 * Rozwiązana konfiguracja bieżącego uruchomienia – jedno źródło prawdy dla
 * playwright.config.ts, fixture'ów, klientów API i mocków.
 */
export const AppTestConfig = Object.freeze({
  name,
  baseURL,
  apiPath: API_PATH,
  apiBaseURL: `${baseURL}${API_PATH}`,
  startLocalApp: ENVIRONMENTS[name].startLocalApp,
  isCI: !!readEnv("CI"),
  /** Katalog z lokalną kopią aplikacji (npm run app:install). */
  appDir: path.resolve(__dirname, "../.rolnopol"),
});

export type AppTestConfig = typeof AppTestConfig;
