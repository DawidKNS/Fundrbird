import path from "node:path";
import dotenv from "dotenv";

/**
 * Loads the optional .env file into process.env.
 * Imported once, at the top of playwright.config.ts – before anything reads variables.
 *
 * The .env file is NOT required: every variable has a sensible default
 * (see config/app-test-config.ts); .env only overrides them locally.
 */
dotenv.config({ path: path.resolve(__dirname, "../.env"), quiet: true });

/**
 * Reads an environment variable; an empty string is treated as "not set".
 *
 * @param name Variable name.
 * @returns Trimmed value, or undefined when missing or empty.
 */
export const readEnv = (name: string): string | undefined => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};
