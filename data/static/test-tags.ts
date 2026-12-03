/**
 * Test tags – filter with: npx playwright test --grep @smoke
 *
 *  - layer:    @api, @ui, @mocked (UI on a mocked API)
 *  - scope:    @e2e (full user journey)
 *  - priority: @smoke (quick check), @critical (business-critical paths)
 *  - other:    @regression, @known-bug (the test documents a known application bug)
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
