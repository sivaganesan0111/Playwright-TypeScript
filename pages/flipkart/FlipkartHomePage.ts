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
}