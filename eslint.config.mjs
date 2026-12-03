import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";
import globals from "globals";
import playwright from "eslint-plugin-playwright";
import unicorn from "eslint-plugin-unicorn";
import jsdoc from "eslint-plugin-jsdoc";
import eslintConfigPrettier from "eslint-config-prettier";

export default defineConfig(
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

  /* All code (Node) */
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

  /* Tests, Page Objects, fixtures and API clients – Playwright rules */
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
      /* Tags come from TAGS constants – the rule only understands literals */
      "playwright/valid-test-tags": "off",
      /* Assertions also live in expect*() methods of Page Objects */
      "playwright/expect-expect": [
        "error",
        { assertFunctionPatterns: ["^expect", "\\.expect[A-Z]"] },
      ],
    },
  },

  /* The abstraction layer (Page Objects, API clients, helpers) may contain conditional logic –
     the ban applies to tests only, which should stay linear and readable. */
  {
    files: ["pages/**/*.ts", "api/**/*.ts", "utils/**/*.ts"],
    rules: {
      "playwright/no-conditional-in-test": "off",
    },
  },

  /* JSDoc is required in shared layers (classes, public methods, exported functions) –
     every test uses them and the description shows up in the IDE. Tests are described by their title. */
  {
    files: ["pages/**/*.ts", "api/**/*.ts", "utils/**/*.ts", "config/**/*.ts"],
    rules: {
      "jsdoc/require-jsdoc": [
        "error",
        {
          publicOnly: true,
          require: {
            ClassDeclaration: true,
            MethodDefinition: true,
            FunctionDeclaration: true,
            ArrowFunctionExpression: true,
          },
          checkConstructors: false,
          exemptEmptyFunctions: false,
        },
      ],
    },
  },

  /* Must be last – disables rules that conflict with Prettier */
  eslintConfigPrettier,
);
