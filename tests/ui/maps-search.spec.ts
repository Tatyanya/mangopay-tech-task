import { expect, test } from '../../fixtures';

/**
 * UI tests for Google Maps location search.
 */

test.describe('Google Maps Location Search', () => {
  //  AC1: Search for Paris 

  test('AC1 searching "Paris" shows Paris in the sidebar panel', async ({
    mapsPage,
  }) => {
    const parisString = 'Paris'

    await mapsPage.search(parisString);
    await mapsPage.assertPanelHeadlineContains(parisString);
  });

  //  AC2: Search for London and open directions 

  test('AC2 searching "London" shows London in the sidebar panel', async ({
    mapsPage,
  }) => {
    const londonString = 'London';
    await mapsPage.search(londonString);
    await mapsPage.assertPanelHeadlineContains(londonString);
  });

  test('AC2 clicking Directions pre-fills London as the destination', async ({
    mapsPage,
  }) => {
    const londonString = 'London';
    await mapsPage.search(londonString);
    await mapsPage.assertPanelHeadlineContains(londonString);
    await mapsPage.clickDirections();
    await mapsPage.assertDirectionDestinationContains(londonString);
  });

  //  Additional happy path: landmark search 
  //  parametrized test
  const landmarks = [
    { query: 'Eiffel Tower', expected: 'Eiffel Tower' },
    { query: 'Buckingham Palace', expected: 'Buckingham Palace' },
  ];

  landmarks.forEach(({ query, expected }) => {
    test(`searching for "${query}" shows ${expected} in the panel`, async ({
      mapsPage,
    }) => {
      await mapsPage.search(query);
      await mapsPage.assertPanelHeadlineContains(expected);
    });
  });

  //  Additional happy path: replacing a previous result 

  test('a new search replaces the previous result in the panel', async ({
    mapsPage,
  }) => {
    await mapsPage.search('Paris');
    await mapsPage.assertPanelHeadlineContains('Paris');
    // Confirm Paris heading is here
    await expect(mapsPage.getPanelHeading(/^Paris/i)).toHaveCount(1);

    // Perform a second search without a full page reload
    await mapsPage.search('Berlin');
    await mapsPage.assertPanelHeadlineContains('Berlin');

    // Confirm Paris heading is gone
    await expect(mapsPage.getPanelHeading(/^Paris/i)).toHaveCount(0);
    await expect(mapsPage.getPanelHeading(/^Berlin/i)).toHaveCount(1);

  });

  //  Unhappy path: empty search 

  test('submitting an empty search does not show a location panel', async ({
    mapsPage,
  }) => {
    // Clear then immediately submit with no text
    await mapsPage.search('')
    // The URL should not navigate to a location page
    const url = mapsPage.page.url();
    expect(url).not.toMatch(/\/place\//);
  });

  //  Unhappy path: nonsense query 

  test('searching a nonsense string shows no-results feedback', async ({
    mapsPage,
  }) => {
    await mapsPage.search('zzzzzzzzzzzznoplace1234');
    const noResults = await mapsPage.hasNoResultsMessage();
    expect(
      noResults,
      'Expected a "no results" or "could not find" message for a nonsense query',
    ).toBe(true);
  });

  //  Edge case: special characters 

  test('searching with special characters does not crash the page', async ({
    mapsPage,
  }) => {
    await mapsPage.search('<script>alert(1)</script>');
    // Page should remain on Maps
    await expect(mapsPage.page).toHaveURL(/google\.com\/maps/);
  });

  //  Edge case: very long query 

  test('a very long search query is handled gracefully', async ({ mapsPage }) => {
    const longQuery = 'a'.repeat(500);
    await mapsPage.search(longQuery);
    // Page stays on Maps and does not error
    await expect(mapsPage.page).toHaveURL(/google\.com\/maps/);
  });
});
