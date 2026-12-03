/**
 * Tagi testów – filtrowanie: npx playwright test --grep @smoke
 *
 *  - warstwa:   @api, @ui, @mocked (UI na zamockowanym API)
 *  - zakres:    @e2e (pełna ścieżka użytkownika)
 *  - priorytet: @smoke (szybka weryfikacja), @critical (ścieżki biznesowo krytyczne)
 *  - inne:      @regression, @known-bug (test dokumentuje znany błąd aplikacji)
 */
export const TAGS = {
  API: "@api",
  UI: "@ui",
  MOCKED: "@mocked",
  E2E: "@e2e",
  SMOKE: "@smoke",
  REGRESSION: "@regression",
  CRITICAL: "@critical",
  KNOWN_BUG: "@known-bug",
} as const;

export type TestTag = (typeof TAGS)[keyof typeof TAGS];

export const tagSet = (...tags: TestTag[]): TestTag[] => tags;
