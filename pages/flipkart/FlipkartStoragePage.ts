import { Locator, Page } from '@playwright/test';

export class FlipkartStoragePage {

    readonly storageUrlPattern = /storagedevices/;

    constructor(private readonly page: Page) {}

    // Storage page tiles are image-only promo cards whose image URLs rotate,
    // so locate the product by its stable Flipkart product id in the link (/p/<id>).
    productLink(productId: string): Locator {

        return this.page
            .locator(`a[href*="/p/${productId}"]`)
            .filter({ visible: true })
            .first();
    }

    async selectProduct(productId: string): Promise<void> {

        await this.productLink(productId).click();
    }
}
