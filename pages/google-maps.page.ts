import { type Locator, type Page, expect } from '@playwright/test';

/**
 * Page Object Model for Google Maps (https://www.google.com/maps?hl=en).
 */
export class GoogleMapsPage {
  readonly page: Page;

  // ── Locators ──────────────────────────────────────────────────────────────
  private readonly searchBox: Locator;
  private readonly searchButton: Locator;
  private readonly directionsButton: Locator;
  private readonly noResultsText: Locator;
  private readonly panelMainHeader: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchBox = page.locator('input[role="combobox"]');
    this.searchButton = page.locator('button[aria-label="Search"]').first();
    this.directionsButton = page.getByRole('button', { name: /directions/i });
    this.noResultsText = page.getByText(/no results found|can't find|didn't match/i);
    this.panelMainHeader = page.locator('[role="main"] h1');

  }

  //  Navigation 

  /** Navigate to Google Maps in English */
  async goto(): Promise<void> {
    await this.page.goto('');
    await this.acceptConsentIfPresent();
  }

  //  Consent handling 

  /**
   * Dismisses the GDPR consent overlay
   */
  async acceptConsentIfPresent(): Promise<void> {
    try {
      // The consent screen sometimes appears inside a same-domain frame
      const acceptButton = this.page
        .frameLocator('iframe[src*="consent"]')
        .getByRole('button', { name: /accept all/i })
        .or(
          this.page.frameLocator('iframe[src*="consent"]')
            .getByRole('button', { name: /reject all/i }),
        );

      // Also check for the non-framed version
      const topLevelAccept = this.page.getByRole('button', { name: /accept all/i });

      const didAppear = await Promise.race([
        acceptButton.first().waitFor({ timeout: 5_000 }).then(() => 'frame'),
        topLevelAccept.waitFor({ timeout: 5_000 }).then(() => 'top'),
        new Promise<'none'>((res) => setTimeout(() => res('none'), 5_500)),
      ]);

      if (didAppear === 'frame') {
        await acceptButton.first().click();
      } else if (didAppear === 'top') {
        await topLevelAccept.click();
      }
    } catch {
    }
  }

  //  Actions 

  /**
   * Types a query into the search box and submits.
   * Waits for the sidebar panel to be visible before returning.
   */
  async search(query: string): Promise<void> {
    await this.searchBox.waitFor({ state: 'visible' });
    await this.searchBox.clear();
    await this.searchBox.fill(query);
    await this.searchButton.click();
    // Wait for network to settle after the search
    await this.page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {
    });
  }

  /** Click the Directions button visible in the location panel */
  async clickDirections(): Promise<void> {
    await this.directionsButton.first().waitFor({ state: 'visible', timeout: 10_000 });
    await this.directionsButton.first().click();
  }

  //  Assertions 

  /**
   * Asserts that the left-side panel headline contains the expected text.
   */
  async assertPanelHeadlineContains(text: string): Promise<void> {
    // The sidebar heading is rendered as role=heading level=1
    const heading = this.panelMainHeader.first();

    await expect(heading).toBeVisible({ timeout: 15_000 });
    await expect(heading).toContainText(text, {
      ignoreCase: true,
      timeout: 15_000,
    });
  }

  /**
   * Asserts the destination input field in the Directions panel contains text.
   * After clicking Directions the UI renders a "Choose destination" input
   * pre-filled with the searched location.
   */
  async assertDirectionDestinationContains(text: string): Promise<void> {
    // The destination field has an accessible name indicating it is the
    // "Choose destination" or similar end-point input.
    const destinationField = this.page
      .getByRole('textbox', { name: /destination/i })
      .or(this.page.locator('[aria-label*="destination" i]'))
      .first();

    await expect(destinationField).toBeVisible({ timeout: 10_000 });
    await expect(destinationField).toHaveValue(new RegExp(text, 'i'), {
      timeout: 10_000,
    });
  }

  /**
   * Returns true if the sidebar panel is showing a "no results" or
   * "didn't match any locations" message.
   */
  async hasNoResultsMessage(): Promise<boolean> {

    return this.noResultsText.isVisible({ timeout: 8_000 }).catch(() => false);
  }


  /** Returns the heading value*/
  getPanelHeading(text: string | RegExp): Locator {
    return this.panelMainHeader.filter({ hasText: text });
  }
}
