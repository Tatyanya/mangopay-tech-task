import { APIRequestContext, APIResponse } from '@playwright/test';
import type { GeocodingSuccessResponse } from '../types/geocoding';

/**
 * Thin wrapper around Playwright's APIRequestContext that encapsulates
 * the base path and common serialisation logic.
 */
export class GeocodingApiClient {
  private readonly basePath = '/v1/search';

  constructor(private readonly request: APIRequestContext) { }

  /**
   * Executes a GET request against the geocoding endpoint.
   *
   * @param params - Query parameters as a plain string-keyed object.
   *                 Use GeocodingQueryBuilder to construct them.
   */
  async search(params: Record<string, string>): Promise<APIResponse> {
    return this.request.get(this.basePath, { params });
  }

  /**
   * Convenience wrapper – asserts HTTP 200 and returns the parsed body.
   */
  async searchOk(params: Record<string, string>): Promise<GeocodingSuccessResponse> {
    const response = await this.search(params);
    if (response.status() !== 200) {
      throw new Error(
        `Expected HTTP 200 but got ${response.status()} for params: ${JSON.stringify(params)}`,
      );
    }
    return response.json() as Promise<GeocodingSuccessResponse>;
  }


}
