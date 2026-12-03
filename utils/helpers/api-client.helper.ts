import type { APIRequestContext, APIResponse } from "@playwright/test";

type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Options of a single request. */
export interface RequestOptions {
  /** User session token – sent as `Authorization: Bearer <token>`. */
  token?: string;
  /** Additional HTTP headers. */
  headers?: Record<string, string>;
  /** Query string parameters. */
  params?: Record<string, string | number | boolean>;
}

interface SendOptions extends RequestOptions {
  data?: unknown;
}

/**
 * ApiClient – a thin, stateless layer over Playwright's APIRequestContext.
 *
 *  - baseURL and default headers are set by the `apiClient` fixture
 *    (utils/lib/fixtures/api.fixture.ts), which also disposes the context after the test,
 *  - the token is passed per request (instead of being stored in the client) → one client
 *    can safely serve many users in a single test,
 *  - returns the raw APIResponse: assertions on statuses/bodies belong to tests
 *    and domain clients (api/clients).
 */
export class ApiClient {
  constructor(private readonly ctx: APIRequestContext) {}

  /**
   * Sends a GET request.
   *
   * @param path Path relative to baseURL, e.g. "users/profile".
   * @param opts Token, headers and query parameters.
   * @returns Raw response.
   */
  get(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("GET", path, opts);
  }

  /**
   * Sends a DELETE request.
   *
   * @param path Path relative to baseURL.
   * @param opts Token, headers and query parameters.
   * @returns Raw response.
   */
  delete(path: string, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("DELETE", path, opts);
  }

  /**
   * Sends a POST request with a JSON body.
   *
   * @param path Path relative to baseURL.
   * @param data Request body (serialized to JSON).
   * @param opts Token, headers and query parameters.
   * @returns Raw response.
   */
  post(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("POST", path, { ...opts, data });
  }

  /**
   * Sends a PUT request with a JSON body.
   *
   * @param path Path relative to baseURL.
   * @param data Request body (serialized to JSON).
   * @param opts Token, headers and query parameters.
   * @returns Raw response.
   */
  put(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("PUT", path, { ...opts, data });
  }

  /**
   * Sends a PATCH request with a JSON body.
   *
   * @param path Path relative to baseURL.
   * @param data Request body (serialized to JSON).
   * @param opts Token, headers and query parameters.
   * @returns Raw response.
   */
  patch(path: string, data?: unknown, opts: RequestOptions = {}): Promise<APIResponse> {
    return this.send("PATCH", path, { ...opts, data });
  }

  private send(method: HttpMethod, path: string, opts: SendOptions): Promise<APIResponse> {
    const headers: Record<string, string> = { ...opts.headers };
    if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

    // Relative path (no leading "/") so the baseURL prefix (e.g. /api/v1/) is kept.
    return this.ctx.fetch(path.replace(/^\/+/, ""), {
      method,
      headers,
      params: opts.params,
      data: opts.data,
    });
  }
}
