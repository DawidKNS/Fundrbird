import type { Page, Request, Route } from "@playwright/test";
import type { ApiError, ApiSuccess } from "@api/models/api-response.model";

/**
 * Baza mocków REST API – przechwytuje zapytania strony do konkretnego endpointu
 * (dopasowanie po ścieżce, niezależnie od query stringa) i odpowiada kopertą
 * w formacie Rolnopol. Zapamiętuje przechwycone zapytania, żeby test mógł
 * sprawdzić, CO frontend wysłał (np. parametry paginacji).
 */
export abstract class ApiMock {
  private readonly requests = new Map<string, Request[]>();

  protected constructor(
    protected readonly page: Page,
    private readonly apiPath: string,
  ) {}

  /** Zapytania frontendu do endpointu przechwycone przez mock. */
  requestsTo(endpoint: string): Request[] {
    return this.requests.get(endpoint) ?? [];
  }

  protected async respondWithSuccess<T>(endpoint: string, data: T, status = 200): Promise<void> {
    const body: ApiSuccess<T> = { success: true, timestamp: new Date().toISOString(), data };
    await this.intercept(endpoint, (route) => route.fulfill({ status, json: body }));
  }

  protected async respondWithError(endpoint: string, status: number, error: string): Promise<void> {
    const body: ApiError = { success: false, timestamp: new Date().toISOString(), error };
    await this.intercept(endpoint, (route) => route.fulfill({ status, json: body }));
  }

  private async intercept(endpoint: string, handler: (route: Route) => Promise<void>) {
    const pathname = `${this.apiPath}/${endpoint}`;
    this.requests.set(endpoint, []);

    // page.route może być wywołane ponownie dla tego samego endpointu – nowszy handler wygrywa.
    await this.page.route(
      (url) => url.pathname === pathname,
      async (route) => {
        this.requests.get(endpoint)?.push(route.request());
        await handler(route);
      },
    );
  }
}
