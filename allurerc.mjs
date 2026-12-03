import { defineConfig } from "allure";

/**
 * Allure 3 report – pure Node, no Java required.
 *   npm test               → results in allure-results/
 *   npm run allure:report  → generates allure-report/ and opens it in the browser
 */
export default defineConfig({
  name: "Rolnopol – test report",
  resultsDir: "./allure-results",
  output: "./allure-report",
  historyPath: "./allure-history/history.jsonl",
  historyLimit: 20,
  plugins: {
    awesome: {
      options: {
        reportLanguage: "en",
      },
    },
  },
});
