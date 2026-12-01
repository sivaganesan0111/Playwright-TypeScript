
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

        await this.searchBox.fill(searchTerm);

        await expect(this.searchResults).toBeVisible();

        await this.searchResults.click();
    }

    async clickProduct(): Promise<void> {

        await expect(this.firstProduct).toBeVisible();

        await this.firstProduct.click();
    }
}
