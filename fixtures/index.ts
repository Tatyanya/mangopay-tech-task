import { test as base, expect } from '@playwright/test';
import { GeocodingApiClient } from '../helpers/geocoding-api-client';
import { GoogleMapsPage } from '../pages/google-maps.page';

/**
 * Extended fixture types.
 */
type Fixtures = {
  mapsPage: GoogleMapsPage;
  geoClient: GeocodingApiClient;
};

/**
 * Custom test fixtures.
 */
export const test = base.extend<Fixtures>({
  /**
   * Provides a GoogleMapsPage already navigated to the Maps homepage.
   */
  mapsPage: async ({ page }, use) => {
    const mapsPage = new GoogleMapsPage(page);
    await mapsPage.goto();
    await use(mapsPage);
  },

  /**
   * Provides a GeocodingApiClient bound to the test's APIRequestContext.
   */
  geoClient: async ({ request }, use) => {
    const client = new GeocodingApiClient(request);
    await use(client);
  },
});

export { expect };
