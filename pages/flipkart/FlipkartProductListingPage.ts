import { expect, Locator, Page } from '@playwright/test';

// Category listing page (/pr?sid=...): sidebar filters, product cards and pagination.
export class FlipkartProductListingPage {

    readonly listingUrlPattern = /\/pr\?/;

    private readonly productCards: Locator;
    private readonly clearAllFiltersButton: Locator;
    private readonly nextPageLink: Locator;

    constructor(private readonly page: Page) {

        this.productCards = page.locator('a[href*="/p/itm"]');

        this.clearAllFiltersButton = page.getByText('Clear all', { exact: true });

        this.nextPageLink = page.getByRole('link', { name: 'Next', exact: true });
    }

    // A sidebar filter block such as "Gender" or "Brand"; collapsed until its header is clicked
    private filterSection(filterName: string): Locator {

        return this.page
            .locator('section')
            .filter({ has: this.page.getByText(filterName, { exact: true }) })
            .first();
    }

    // Product title link on a card, matched on the whole title rather than its position
    productTitleLink(productTitle: string): Locator {

        return this.page.getByRole('link', { name: productTitle, exact: true });
    }

    // Shown in the "Filters" header once at least one filter is applied
    appliedFiltersIndicator(): Locator {

        return this.clearAllFiltersButton;
    }

    async verifyProductsDisplayed(): Promise<void> {

        await expect(this.productCards.first()).toBeVisible();
    }

    async applyFilter(filterName: string, optionName: string): Promise<void> {

        const section = this.filterSection(filterName);
        const option = section.getByText(optionName, { exact: true });

        await expect(section).toBeVisible();

        if (!(await option.isVisible())) {
            await section.getByText(filterName, { exact: true }).click();
        }

        await expect(option).toBeVisible();

        const startUrl = this.page.url();

        await option.click();

        // Applying a filter reloads the listing with the filter in the URL
        await this.page.waitForURL(url => url.href !== startUrl);

        await this.verifyProductsDisplayed();
    }

    // Look for the product on the current page, then on the following result pages.
    // Never falls back to a different product: fails if the exact title is not found.
    async findProductByTitle(productTitle: string, maxPages: number): Promise<Locator> {

        for (let pageNumber = 1; pageNumber <= maxPages; pageNumber++) {

            await this.verifyProductsDisplayed();

            // Cards render as the page scrolls; bringing the pager into view
            // makes sure every card on this page has been loaded.
            if (await this.nextPageLink.count()) {
                await this.nextPageLink.scrollIntoViewIfNeeded();
            }

            const product = this.productTitleLink(productTitle).first();

            if (await product.count()) {
                await product.scrollIntoViewIfNeeded();
                await expect(product).toHaveText(productTitle);
                return product;
            }

            if (!(await this.nextPageLink.count())) {
                break;
            }

            await this.nextPageLink.click();
            await this.page.waitForURL(new RegExp(`[?&]page=${pageNumber + 1}(&|$)`));
        }

        throw new Error(
            `Product "${productTitle}" was not found in the first ${maxPages} result page(s). ` +
            'No other product was selected.'
        );
    }

    // Product cards open the product details page in a new tab
    async openProductByTitle(productTitle: string, maxPages: number): Promise<Page> {

        const product = await this.findProductByTitle(productTitle, maxPages);

        const [productPage] = await Promise.all([
            this.page.context().waitForEvent('page'),
            product.click()
        ]);

        await productPage.waitForLoadState();

        return productPage;
    }
}
