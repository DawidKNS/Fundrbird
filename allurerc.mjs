import { defineConfig } from "allure";

/**
 * Raport Allure 3 – czysty Node, bez Javy.
 *   npm test               → wyniki w allure-results/
 *   npm run allure:report  → generuje allure-report/ i otwiera w przeglądarce
 */
export default defineConfig({
  name: "Playwright – raport testów",
  resultsDir: "./allure-results",
  output: "./allure-report",
  historyPath: "./allure-history/history.jsonl",
  historyLimit: 20,
  plugins: {
    awesome: {
      options: {
        reportLanguage: "pl",
      },
    },
  },
});
