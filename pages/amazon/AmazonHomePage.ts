
import { expect, Locator, Page, Response } from '@playwright/test';

export class AmazonHomePage {

    private readonly searchBox: Locator;
    private readonly continueShoppingButton: Locator;
    private readonly trafficErrorMessage: Locator;

    constructor(private readonly page: Page) {

        this.searchBox = page.locator('#twotabsearchtextbox');

        this.continueShoppingButton = page.getByRole('button', {
            name: 'Continue shopping',
            exact: true
        });

        // Amazon's throttling page: "Oops! It's rush hour and traffic is piling up on that page."
        this.trafficErrorMessage = page.getByText(/rush hour and traffic is piling up/i);
    }

    // Fail with a clear diagnostic when Amazon serves its server-side error/throttling
    // page, instead of a misleading "locator not found" on the next step.
    private async expectAmazonAvailable(
        response: Response | null,
        pageName: string
    ): Promise<void> {

        const status = response?.status();

        const trafficErrorShown = await this.trafficErrorMessage.isVisible();

        console.log(`Amazon ${pageName}: HTTP ${status ?? 'unknown'} - ${this.page.url()}`);

        if ((status !== undefined && status >= 500) || trafficErrorShown) {
            throw new Error(
                `Amazon is unavailable (server-side): the ${pageName} returned HTTP ${status ?? 'unknown'}` +
                `${trafficErrorShown ? ' with the "It\'s rush hour and traffic is piling up" page' : ''}` +
                ` at ${this.page.url()}. This is not an automation/locator failure.`
            );
        }
    }

    async navigate(url: string): Promise<void> {

        console.log(`Navigating to Amazon: ${url}`);

        const response = await this.page.goto(url, {
            waitUntil: 'domcontentloaded',
            timeout: 45000
        });

        await this.expectAmazonAvailable(response, 'home page');

        // Check for Amazon Continue Shopping interstitial.
        if (
            await this.continueShoppingButton
                .isVisible()
                .catch(() => false)
        ) {

            console.log('Continue Shopping interstitial detected.');

            await this.continueShoppingButton.click();

            console.log('Continue Shopping button clicked.');
        }

        // Wait for Amazon homepage search box.
        await expect(this.searchBox).toBeVisible({
            timeout: 20000
        });

        console.log('Amazon homepage loaded successfully.');
    }

    async search(
        searchTerm: string,
        suggestionLabel: string
    ): Promise<void> {

        await expect(this.searchBox).toBeVisible();

        await this.searchBox.fill(searchTerm);

        const suggestion = this.page.locator(
            `[aria-label="${suggestionLabel}"]`
        );

        await expect(suggestion).toBeVisible({
            timeout: 10000
        });

        // Selecting the suggestion loads the search results document.
        const resultsResponse = this.page.waitForResponse(
            response =>
                response.request().isNavigationRequest() &&
                response.frame() === this.page.mainFrame() &&
                (response.status() < 300 || response.status() >= 400),
            { timeout: 45000 }
        );

        await suggestion.click();

        const response = await resultsResponse;

        await this.page.waitForLoadState('domcontentloaded');

        await this.expectAmazonAvailable(response, 'search results page');

        console.log(`Amazon search submitted: ${searchTerm}`);
    }
}
