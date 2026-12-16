
import { expect, Locator, Page } from '@playwright/test';

export class FlipkartSearchProduct {

    private readonly searchBox: Locator;
    private readonly searchResults: Locator;
    private readonly firstProduct: Locator;

    constructor(private readonly page: Page) {

        this.searchBox = page.getByRole('textbox', {
            name: 'Search for Products, Brands and More'
        });

        this.searchResults = page.getByRole('link', {
            name: 'samsung galaxy s26 ultra 5g in Mobiles',
            exact: true
        });

        this.firstProduct = page.getByRole('link', {
            name: /Samsung Galaxy S26 Ultra 5G \(Black, 256 GB\)/
        }).first();
    }

    async searchProduct(searchTerm: string): Promise<void> {

        // The suggestion list is re-rendered per autosuggest response (an empty-query
        // call on focus, then one for the typed text), so wait for the final one.
        const suggestionsForTerm = this.page.waitForResponse(response =>
            response.url().includes('/discover/autosuggest') &&
            response.request().postDataJSON()?.query === searchTerm
        );

        await this.searchBox.fill(searchTerm);

        await suggestionsForTerm;

        await expect(this.searchResults).toBeVisible();

        await this.searchResults.click();

        await this.page.waitForURL(/\/search\?q=/);
    }

  async clickProduct(): Promise<void> {

    await expect(this.firstProduct).toBeVisible();

    await this.firstProduct.click();
}
}
