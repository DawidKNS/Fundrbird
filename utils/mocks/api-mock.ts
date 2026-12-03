import type { Page, Request, Route } from "@playwright/test";
import type { ApiError, ApiSuccess } from "@api/models/api-response.model";

/**
 * Base of REST API mocks – intercepts the page's requests to a specific endpoint
 * (matched by path, regardless of the query string) and responds with an envelope
 * in Rolnopol format. Records intercepted requests so a test can check WHAT
 * the frontend sent (e.g. pagination parameters).
 */
export abstract class ApiMock {
  private readonly requests = new Map<string, Request[]>();

  protected constructor(
    protected readonly page: Page,
    private readonly apiPath: string,
  ) {}

  /**
   * Returns the frontend's requests to an endpoint intercepted by the mock.
   *
   * @param endpoint Path relative to the API prefix, e.g. "financial/transactions".
   * @returns Intercepted requests, in order.
   */
  requestsTo(endpoint: string): Request[] {
    return this.requests.get(endpoint) ?? [];
  }

  /**
   * Responds to requests to an endpoint with a success envelope `{ success: true, data }`.
   *
   * @param endpoint Path relative to the API prefix, e.g. "financial/account".
   * @param data Content of the `data` field.
   * @param status HTTP status (default 200).
   */
  protected async respondWithSuccess<T>(endpoint: string, data: T, status = 200): Promise<void> {
    const body: ApiSuccess<T> = { success: true, timestamp: new Date().toISOString(), data };
    await this.intercept(endpoint, (route) => route.fulfill({ status, json: body }));
  }

  /**
   * Responds to requests to an endpoint with an error envelope `{ success: false, error }`.
   *
   * @param endpoint Path relative to the API prefix.
   * @param status HTTP error status, e.g. 500.
   * @param error Error message.
   */
  protected async respondWithError(endpoint: string, status: number, error: string): Promise<void> {
    const body: ApiError = { success: false, timestamp: new Date().toISOString(), error };
    await this.intercept(endpoint, (route) => route.fulfill({ status, json: body }));
  }

  private async intercept(endpoint: string, handler: (route: Route) => Promise<void>) {
    const pathname = `${this.apiPath}/${endpoint}`;
    this.requests.set(endpoint, []);

    // page.route may be called again for the same endpoint – the newest handler wins.
    await this.page.route(
      (url) => url.pathname === pathname,
      async (route) => {
        this.requests.get(endpoint)?.push(route.request());
        await handler(route);
      },
    );
  }
}
