import { expect, Locator, Page } from '@playwright/test';

export class FlipkartSearchProduct {

    private readonly searchBox: Locator;

    constructor(private readonly page: Page) {

        this.searchBox = page.getByRole('textbox', {
            name: 'Search for Products, Brands and More'
        });
    }

    // Product card link on the search results page, matched on its full name
    // (e.g. "Samsung Galaxy S26 Ultra 5G (White, 256 GB)") so other colours or
    // storage variants are never picked.
    productLink(productName: string): Locator {

        const escaped = productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        return this.page.getByRole('link', {
            name: new RegExp(escaped, 'i')
        }).first();
    }

    async searchProduct(searchTerm: string): Promise<void> {

        await this.searchBox.fill(searchTerm);

        await this.searchBox.press('Enter');

        await this.page.waitForURL(/\/search\?q=/);
    }

    async clickProduct(productName: string): Promise<void> {

        const product = this.productLink(productName);

        await expect(product).toBeVisible();

        await product.click();
    }
}
