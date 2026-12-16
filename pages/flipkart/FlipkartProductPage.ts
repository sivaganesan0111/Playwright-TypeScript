import { Locator, Page } from '@playwright/test';

export class FlipkartProductPage {

    readonly productUrlPattern = /\/p\/itm/;

    readonly buyNowButton: Locator;

    // For a guest, Buy now opens the checkout login step as a side drawer
    readonly checkoutLoginTitle: Locator;
    readonly checkoutPhoneNumberField: Locator;
    readonly checkoutContinueButton: Locator;

    constructor(private readonly page: Page) {

        this.buyNowButton = page.getByText(/^buy now$/i).first();

        this.checkoutLoginTitle = page.getByText('Log in to complete your shopping', { exact: true });

        this.checkoutPhoneNumberField = page.getByRole('textbox', { name: /phone number/i });

        this.checkoutContinueButton = page.getByText('Continue', { exact: true });
    }

    async clickBuyNow(): Promise<void> {

        await this.buyNowButton.click();
    }
}
