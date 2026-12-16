import { Locator, Page } from '@playwright/test';

export class FlipkartStoragePage {

    readonly storageUrlPattern = /storagedevices/;

    constructor(private readonly page: Page) {}

    // Flipkart serves images from rotating CDN hosts (rukminim1, rukminim2, ...),
    // so match on the stable image path instead of the full src.
    productImage(imageSrc: string): Locator {

        const imagePath = new URL(imageSrc).pathname;

        return this.page.locator(`img[src*="${imagePath}"]`).first();
    }

    async selectProductByImage(imageSrc: string): Promise<void> {

        await this.productImage(imageSrc).click();
    }
}
