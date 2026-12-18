import { expect, Locator, Page } from '@playwright/test';

export class FlipkartHomePage {

    private readonly url: string;
    private readonly closeLoginPopupButton: Locator;
    private readonly validateForYouSection: Locator;

    constructor(
        private readonly page: Page,
        url: string
    ) {

        this.url = url;

        this.closeLoginPopupButton = page.getByText('✕', { exact: true });

        this.validateForYouSection = page.getByText('For You', { exact: true});
    }

    async navigateURL(): Promise<void> {

        console.log(`URL is: ${this.url}`);

        await this.page.goto(this.url);
    }

    async closeLoginPopup(): Promise<void> {

        await this.closeLoginPopupButton.click();
    }

    async validateHomePage(): Promise<void> {

        await expect(this.validateForYouSection).toBeVisible();
    }

    // Open a top-level category tile, then a sub-category tile on that category page
    async navigateToCategory(category: string, subCategory: string): Promise<void> {

        await this.openCategory(category);

        await this.openSubCategory(subCategory);
    }

    // Open a top-level category tile (e.g. Electronics, Fashion) from the home page
    async openCategory(category: string): Promise<void> {

        const startUrl = this.page.url();

        await this.page.getByText(category, { exact: true }).first().click();

        // The category page is a client-side route: wait until it is active
        // before looking for its sub-category tiles.
        await this.page.waitForURL(url => url.href !== startUrl);
    }

    // Target the sub-category link itself rather than a bare text node: the page
    // re-renders its tiles while loading, and a role locator re-resolves after that.
    subCategoryLink(subCategory: string): Locator {

        return this.page
            .getByRole('link', { name: subCategory, exact: true })
            .first();
    }

    async openSubCategory(subCategory: string): Promise<void> {

        const subCategoryLink = this.subCategoryLink(subCategory);

        await expect(subCategoryLink).toBeVisible();

        await subCategoryLink.click();
    }
}