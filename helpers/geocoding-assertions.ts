import { expect } from '@playwright/test';
import type { GeocodingResult, GeocodingSuccessResponse } from '../types/geocoding';

/**
 * Domain-specific assertion helpers.
 */

/** Assert response has at least one result */
export function assertHasResults(body: GeocodingSuccessResponse): void {
  expect(body.results, 'Response should contain a results array').toBeDefined();
  expect(
    (body.results ?? []).length,
    'Results array should be non-empty',
  ).toBeGreaterThan(0);
}

/** Assert response has no usable results (empty or missing array) */
export function assertNoUsableResults(body: GeocodingSuccessResponse): void {
  const count = body.results?.length ?? 0;
  expect(count, 'Weak search term should return no usable location results').toBe(0);
}

/** Assert a result is a valid geographic coordinate pair */
export function assertValidCoordinates(result: GeocodingResult): void {
  expect(typeof result.latitude).toBe('number');
  expect(typeof result.longitude).toBe('number');
  expect(isFinite(result.latitude)).toBe(true);
  expect(isFinite(result.longitude)).toBe(true);
}

/** Assert response count does not exceed the requested limit */
export function assertResultCountWithinLimit(
  body: GeocodingSuccessResponse,
  limit: number,
): void {
  const count = body.results?.length ?? 0;
  expect(count, `Result count should be ≤ ${limit}`).toBeLessThanOrEqual(limit);
}
