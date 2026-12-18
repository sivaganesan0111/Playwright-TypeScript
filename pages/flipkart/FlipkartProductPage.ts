import { expect, Locator, Page } from '@playwright/test';

export class FlipkartProductPage {

    readonly productUrlPattern = /\/p\/itm/;

    readonly buyNowButton: Locator;

    // For a guest, Buy now opens the checkout login step as a side drawer
    readonly checkoutLoginTitle: Locator;
    readonly checkoutPhoneNumberField: Locator;
    readonly checkoutContinueButton: Locator;

    private readonly productHeading: Locator;
    private readonly addToCartButton: Locator;
    private readonly goToCartButton: Locator;

    constructor(private readonly page: Page) {

        this.buyNowButton = page.getByText(/^buy now$/i).first();

        this.checkoutLoginTitle = page.getByText('Log in to complete your shopping', { exact: true });

        this.checkoutPhoneNumberField = page.getByRole('textbox', { name: /phone number/i });

        this.checkoutContinueButton = page.getByText('Continue', { exact: true });

        // "<BRAND> <product title>", e.g. "METRONAUT Men Regular Fit Solid Spread Collar Casual Shirt"
        this.productHeading = page.getByRole('heading', { level: 1 });

        this.addToCartButton = page.getByText(/^add to cart$/i).first();

        // Add to cart turns into Go to cart once the item is in the cart
        this.goToCartButton = page.getByText(/^go to cart$/i).first();
    }

    async clickBuyNow(): Promise<void> {

        await this.buyNowButton.click();
    }

    productTitle(): Locator {

        return this.productHeading;
    }

    // The brand is the part of the heading before the product title
    async getBrandName(productTitle: string): Promise<string> {

        await expect(this.productHeading).toContainText(productTitle);

        const heading = (await this.productHeading.innerText()).trim();
        const brand = heading.slice(0, heading.indexOf(productTitle)).trim();

        if (!brand) {
            throw new Error(`Could not read the brand from the product heading "${heading}".`);
        }

        return brand;
    }

    // Size chips are links to that size's variant: the variant id is the link's pid
    sizeOption(size: string): Locator {

        return this.page.getByRole('link', { name: size, exact: true });
    }

    // No word boundary after the size: the label is followed directly by "Size Chart".
    // "Size: XL" still never matches XXL, since XL must follow "Size:" directly.
    selectedSizeLabel(size: string): Locator {

        return this.page.getByText(new RegExp(`Selected Size:\\s*${size}`)).first();
    }

    // Selects a size and returns that variant's product id (pid)
    async selectSize(size: string): Promise<string> {

        const option = this.sizeOption(size);

        await expect(option, `Size ${size} is not offered for this product`).toBeVisible();

        const href = await option.getAttribute('href');
        const variantPid = href ? new URL(href, this.page.url()).searchParams.get('pid') : null;

        if (!variantPid) {
            throw new Error(`Size ${size} is not available to select for this product.`);
        }

        const selectedLabel = this.selectedSizeLabel(size);

        // A click before the page is interactive is either ignored or followed as a
        // plain link: the variant page then loads with no size selected. So the size
        // counts as selected only when the URL is the size's variant AND the page
        // shows it as selected; until then, click it again.
        await expect(async () => {
            if (!(await selectedLabel.isVisible())) {
                await option.click();
            }
            await expect(this.page).toHaveURL(
                new RegExp(`[?&]pid=${variantPid}(&|$)`),
                { timeout: 5000 }
            );
            await expect(selectedLabel).toBeVisible({ timeout: 5000 });
        }, `Size ${size} could not be selected`).toPass({ timeout: 45000 });

        return variantPid;
    }

    async addToCart(): Promise<void> {

        await expect(this.addToCartButton).toBeVisible();

        await this.addToCartButton.click();

        // Some products ask for a confirmation before adding; continue it if shown
        await expect(this.goToCartButton.or(this.checkoutContinueButton).first()).toBeVisible();

        if (await this.checkoutContinueButton.isVisible()) {
            await this.checkoutContinueButton.click();
        }

        await expect(this.goToCartButton).toBeVisible();
    }

    goToCartLink(): Locator {

        return this.goToCartButton;
    }

    async goToCart(): Promise<void> {

        await this.goToCartButton.click();

        await this.page.waitForURL(/\/viewcart/);
    }
}
