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

        // Flipkart renders "Place order" or "Place Order" depending on the cart layout
        this.placeOrderButton = page.getByText(/place order/i).first();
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

    // The cart sometimes shows "Something went wrong! Please try again later." with a
    // Retry button instead of the items: retry a few times before giving up.
    // (A loaded cart can also show a Retry under "Could not load content" for its
    // recommendations strip; that one is ignored, since Place order is shown.)
    async waitForCartToLoad(maxAttempts = 3): Promise<void> {

        const cartErrorMessage = this.page.getByText(/^something went wrong/i).first();
        const retryButton = this.page.getByText('Retry', { exact: true }).first();

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {

            await expect(this.placeOrderButton.or(cartErrorMessage).first()).toBeVisible();

            if (await this.placeOrderButton.isVisible()) {
                return;
            }

            await retryButton.click();
        }

        throw new Error(`The cart page still showed an error after ${maxAttempts} retries.`);
    }

    // The cart line for a product of this brand in this size. The cart names products
    // differently from the listing (e.g. "METRONAUT Men Solid Casual Purple Shirt"),
    // so the line is matched on brand and size. Matching elements are the ancestors
    // of the "Size:" text, and the last one in document order is the innermost.
    cartItem(brand: string, size: string): Locator {

        const escapedBrand = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        return this.page
            .locator('div')
            .filter({ hasText: new RegExp(`\\b${escapedBrand}\\b`, 'i') })
            .filter({ hasText: new RegExp(`Size:\\s*${size}`) })
            .last();
    }
}