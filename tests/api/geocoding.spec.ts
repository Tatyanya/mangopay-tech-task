import { expect, test } from '../../fixtures';
import * as GeoAssert from '../../helpers/geocoding-assertions';
import { QueryFixtures } from '../../test-data/geocoding-query-builder';
import type { GeocodingErrorResponse } from '../../types/geocoding';

/**
 * API tests for Open-Meteo Geocoding API
 * Base URL: https://geocoding-api.open-meteo.com/v1/search
 *
 * Test approach:
 *  - The GeocodingApiClient abstracts the HTTP layer.
 *  - QueryFixtures/GeocodingQueryBuilder separate test data from test logic.
 */

test.describe('Geocoding API Happy Paths', () => {
  //  Scenario 1: Search for Paris 
  // Request: name=Paris&count=1&language=en&format=json
  test('SC1 Paris search returns HTTP 200 with valid Paris/FR result', async ({
    geoClient,
  }) => {
    const response = await geoClient.search(QueryFixtures.parisCount1);
    expect(response.status()).toBe(200);

    const body = await response.json();
    GeoAssert.assertHasResults(body);
    expect(body.results![0].name).toBe('Paris');
    expect(body.results![0].country_code?.toUpperCase()).toBe('FR');
  });

  test('SC1 Paris latitude and longitude are valid numbers', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.parisCount1);
    const result = body.results![0];
    GeoAssert.assertValidCoordinates(result);

  });

  //  Scenario 2: Search for London 
  //Request: name=London&count=3&language=en&format=json
  test('SC2 London search returns HTTP 200', async ({ geoClient }) => {
    const response = await geoClient.search(QueryFixtures.londonCount3);
    expect(response.status()).toBe(200);
  });

  test('SC2 London results include at least one GB entry', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.londonCount3);
    GeoAssert.assertHasResults(body);
    expect(body.results![0].country_code?.toUpperCase()).toBe('GB');

  });

  test('SC2 London search with count=3 returns ≤3 results', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.londonCount3);
    GeoAssert.assertResultCountWithinLimit(body, 3);
  });

  //  Scenario 3: Filter by country 
  //Request: ?name=Paris&countryCode=FR&count=1&language=en&format=json

  // I guess is make sence to check non 1 count here to be sure that only one result returned
  test('SC3 Paris filtered by countryCode=FR returns only French results', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.parisFranceOnly);
    GeoAssert.assertHasResults(body);
    // verify that only one result for Paris
    expect(body.results!.length).toBe(1);
    const result = body.results![0]
    expect(result.country_code?.toUpperCase()).toBe('FR');
    expect(result.name).toBe('Paris');

  });

  //  Scenario 4: Boundary / weak search term 
  // Request: name=x&count=3&language=en&format=json
  test('SC4  single character "x" returns HTTP 200', async ({ geoClient }) => {
    const response = await geoClient.search(QueryFixtures.weakTermX);
    expect(response.status()).toBe(200);
  });

  test('SC4 single character "x" returns no usable location results', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.weakTermX);
    GeoAssert.assertNoUsableResults(body);
  });

  //  Scenario 5: Invalid parameter 
  // Request: name=Paris&count=0&language=en&format=json
  test('SC5 count=0 returns HTTP 400', async ({ geoClient }) => {
    const response = await geoClient.search(QueryFixtures.invalidCountZero);
    expect(response.status()).toBe(400);
  });

  test('SC5 count=0 response body contains an error object and reason', async ({
    geoClient,
  }) => {
    const response = await geoClient.search(QueryFixtures.invalidCountZero);
    const body = (await response.json()) as GeocodingErrorResponse;

    expect(body.error, 'error field should be true').toBe(true);
    expect(body.reason).toBe('Parameter count must be between 1 and 100.');
  });
});

test.describe('Geocoding API Additional Coverage', () => {
  // Boundary: minimum valid count 

  test('count=1 (minimum valid) returns exactly one result for Berlin', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.minCount);
    GeoAssert.assertHasResults(body);
    GeoAssert.assertResultCountWithinLimit(body, 1);
  });

  // Boundary: maximum count 

  test('count=100 (maximum) returns HTTP 200 and ≤100 results', async ({
    geoClient,
  }) => {
    const response = await geoClient.search(QueryFixtures.maxCount);
    expect(response.status()).toBe(200);
    const body = await response.json();
    GeoAssert.assertResultCountWithinLimit(body, 100);
  });

  //  Nonsense name 

  test('nonsense name returns HTTP 200 with no results', async ({ geoClient }) => {
    const response = await geoClient.search(QueryFixtures.nonsenseName);
    expect(response.status()).toBe(200);
    const body = await response.json();
    GeoAssert.assertNoUsableResults(body);
  });

  //  Contract: response always includes generationtime_ms 

  test('successful response includes generationtime_ms metadata', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.parisCount1);
    expect(typeof body.generationtime_ms).toBe('number');
    expect(body.generationtime_ms).toBeGreaterThanOrEqual(0);
  });

  //  Contract: result fields are well-typed 

  test('Paris result fields conform to expected API contract shape', async ({
    geoClient,
  }) => {
    const body = await geoClient.searchOk(QueryFixtures.parisCount1);
    const result = body.results![0];

    expect(typeof result.id).toBe('number');
    expect(typeof result.name).toBe('string');
    expect(typeof result.country).toBe('string');
    expect(typeof result.country_code).toBe('string');
    expect(result.country_code).toHaveLength(2);
    expect(typeof result.timezone).toBe('string');
    GeoAssert.assertValidCoordinates(result);
  });

  //  Negative: missing required parameter 

  test('request without "name" parameter returns HTTP 400', async ({ request }) => {
    const response = await request.get('/v1/search', {
      params: { count: '5', language: 'en', format: 'json' },
    });
    // The API requires "name"; omitting it should be a bad request
    expect([400, 422]).toContain(response.status());
  });

  //  Negative: invalid format value 

  test('invalid format parameter is handled gracefully', async ({ geoClient }) => {
    const response = await geoClient.search(QueryFixtures.xmlParam);
    // API may return 400 or fall back to JSON – either is acceptable
    expect(response.status()).toBeLessThan(500);
  });


});
