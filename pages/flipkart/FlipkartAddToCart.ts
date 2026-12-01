import { expect, Locator, Page } from '@playwright/test';

export class FlipkartAddToCart {

    private readonly addToCartButton: Locator;
    private readonly cartButton: Locator;
    private readonly placeOrderButton: Locator;

    constructor(private readonly page: Page) {

        this.addToCartButton = page.locator(
            "xpath=//*[name()='svg'][.//*[name()='path' and starts-with(@d,'M17 18.375H7.35116')]]/ancestor::div[1]"
        );

        this.cartButton = page.getByRole('link', {
            name: /cart/i
        });

        this.placeOrderButton = page.getByText('Place order', {
            exact: true
        });
    }

    async clickAddToCartButton(): Promise<void> {

        await expect(this.addToCartButton).toBeVisible();
        await this.page.waitForTimeout(5000); // Wait for 2 seconds before clicking the button
        await this.addToCartButton.click();
    }

    async clickCartButton(): Promise<void> {

        await expect(this.cartButton).toBeVisible();
        await this.cartButton.click();
    }

    async verifyPlaceOrderButton(): Promise<void> {

        await expect(this.placeOrderButton).toBeVisible();
    }
}