import type { APIRequestContext, APIResponse } from "@playwright/test";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  /** Token sesji użytkownika – wysyłany jako `Authorization: Bearer <token>`. */
  token?: string;
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean>;
}

interface SendOptions extends RequestOptions {
  data?: unknown;
}

/**
 * ApiClient – cienka, bezstanowa warstwa nad Playwright APIRequestContext.
 *
 *  - baseURL i domyślne nagłówki ustawia fixture `apiClient` (utils/lib/fixtures/api.fixture.ts),
 *    który też zamyka kontekst po teście,
 *  - token przekazywany per request (zamiast trzymać go w kliencie) → jeden klient
 *    może bezpiecznie obsłużyć wielu użytkowników w jednym teście,
 *  - zwraca surowy APIResponse: asercje na statusach/ciałach należą do testów
 *    i klientów domenowych (api/clients).
 */
export class ApiClient {
  constructor(private readonly ctx: APIRequestContext) {}

  get(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("GET", path, opts);
  }

  delete(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("DELETE", path, opts);
  }

  post(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("POST", path, { ...opts, data });
  }

  put(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("PUT", path, { ...opts, data });
  }

  patch(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("PATCH", path, { ...opts, data });
  }

  private send(method: HttpMethod, path: string, opts: SendOptions): Promise<APIResponse> {
    const headers: Record<string, string> = { ...opts.headers };
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

    // Ścieżka względna (bez wiodącego "/"), żeby nie zgubić prefiksu z baseURL (np. /api/v1/).
    return this.ctx.fetch(path.replace(/^\/+/, ""), {
      method,
      headers,
      params: opts.params,
      data: opts.data,
    });
  }
}
