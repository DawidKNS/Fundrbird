import js from "@eslint/js";
import tseslint from "typescript-eslint";
import globals from "globals";
import playwright from "eslint-plugin-playwright";
import unicorn from "eslint-plugin-unicorn";
import jsdoc from "eslint-plugin-jsdoc";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
  {
    ignores: [
      "node_modules/",
      ".rolnopol/",
      "test-results/",
      "playwright-report/",
      "blob-report/",
      "allure-results/",
      "allure-report/",
      "allure-history/",
    ],
  },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  /* Cały kod (Node) */
  {
    files: ["**/*.{ts,mjs,js}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: globals.node,
    },
    plugins: { unicorn, jsdoc },
    rules: {
      "no-console": "off",
      "no-useless-escape": "error",
      "unicorn/no-lonely-if": "warn",
      "jsdoc/check-alignment": "error",
      "jsdoc/lines-before-block": ["error", { lines: 1, ignoreSameLine: true }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },

  /* Testy, Page Objecty, fixture'y i klienci API – reguły Playwrighta */
  {
    files: ["tests/**/*.ts", "pages/**/*.ts", "api/**/*.ts", "utils/**/*.ts"],
    ...playwright.configs["flat/recommended"],
    rules: {
      ...playwright.configs["flat/recommended"].rules,
      "playwright/missing-playwright-await": "error",
      "playwright/no-focused-test": "error",
      "playwright/no-wait-for-timeout": "error",
      "playwright/no-page-pause": "error",
      "playwright/no-force-option": "error",
      "playwright/no-useless-await": "error",
      "playwright/no-skipped-test": ["warn", { allowConditional: true }],
      /* Tagi pochodzą ze stałych TAGS – reguła rozumie tylko literały */
      "playwright/valid-test-tags": "off",
      /* Asercje są też w metodach expect*() Page Objectów */
      "playwright/expect-expect": [
        "error",
        { assertFunctionPatterns: ["^expect", "\\.expect[A-Z]"] },
      ],
    },
  },

  /* Warstwa abstrakcji (Page Objecty, klienci API, helpery) może mieć logikę warunkową –
     zakaz warunków dotyczy samych testów, które mają być liniowe i czytelne. */
  {
    files: ["pages/**/*.ts", "api/**/*.ts", "utils/**/*.ts"],
    rules: {
      "playwright/no-conditional-in-test": "off",
    },
  },

  /* Musi być ostatni – wyłącza reguły kolidujące z Prettierem */
  eslintConfigPrettier,
);
