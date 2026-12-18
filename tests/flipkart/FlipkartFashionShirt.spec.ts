import { Page, TestInfo } from '@playwright/test';
import { test, expect } from '../../fixtures/flipkartFixtures';
import { FlipkartAddToCart } from '../../pages/flipkart/FlipkartAddToCart';
import { FlipkartHomePage } from '../../pages/flipkart/FlipkartHomePage';
import { FlipkartProductListingPage } from '../../pages/flipkart/FlipkartProductListingPage';
import { FlipkartProductPage } from '../../pages/flipkart/FlipkartProductPage';
import { fashionShirtData as data } from '../../test-data/flipkart/fashionShirtData';
import { ScreenshotUtil } from '../../utils/ScreenshotUtil';
import { TestLogger } from '../../utils/TestLogger';

// Fashion > Shirts & Tees > Gender: Men > exact product > XL > Add to cart > cart check.
// Stops at the cart: never logs in, places an order or pays.
async function verifyMenShirtAddToCart(
    page: Page,
    listingPage: FlipkartProductListingPage,
    testLogger: TestLogger,
    testInfo: TestInfo
): Promise<void> {

    const homePage = new FlipkartHomePage(page, data.url);

    // The product page opens in a new tab: these are set once it is open
    let productTab!: Page;
    let productPage!: FlipkartProductPage;
    let brand = '';

    await testLogger.step(
        '01 - Launch Flipkart',
        'Home page opens and the login popup is closed.',
        async () => {
            await homePage.navigateURL();
            await homePage.closeLoginPopup();
            return 'Home page opened and login popup closed.';
        }
    );

    await testLogger.step(
        '02 - Navigate to Fashion',
        'Fashion page opens and shows the Shirts & Tees tile.',
        async () => {
            await homePage.openCategory(data.category);
            await expect(page).not.toHaveURL(data.url);
            await expect(homePage.subCategoryLink(data.subCategory)).toBeVisible();
            await ScreenshotUtil.capture(page, testInfo, '01-fashion-category.png');
            return `Fashion page opened: ${page.url()}`;
        }
    );

    await testLogger.step(
        '03 - Select Shirts & Tees',
        'Shirts & Tees listing opens with products.',
        async () => {
            await homePage.openSubCategory(data.subCategory);
            await expect(page).toHaveURL(data.subCategoryUrlPattern);
            await listingPage.verifyProductsDisplayed();
            return `Shirts & Tees listing opened: ${page.url()}`;
        }
    );

    await testLogger.step(
        '04 - Apply Gender filter: Men',
        'Listing is filtered to Men.',
        async () => {
            await listingPage.applyFilter(data.genderFilter, data.genderOption);
            await expect(page).toHaveURL(data.genderFilterUrlPattern);
            await expect(listingPage.appliedFiltersIndicator()).toBeVisible();
            await ScreenshotUtil.capture(page, testInfo, '02-men-filter-applied.png');
            return 'Gender filter "Men" applied.';
        }
    );

    await testLogger.step(
        '05 - Find and open the exact product',
        `Product page for "${data.productTitle}" opens.`,
        async () => {
            productTab = await listingPage.openProductByTitle(data.productTitle, data.maxResultPages);
            productPage = new FlipkartProductPage(productTab);
            await expect(productTab).toHaveURL(productPage.productUrlPattern);
            await expect(productPage.productTitle()).toContainText(data.productTitle);
            brand = await productPage.getBrandName(data.productTitle);
            await ScreenshotUtil.capture(productTab, testInfo, '03-product-details.png');
            return `Opened "${brand} ${data.productTitle}": ${productTab.url()}`;
        }
    );

    await testLogger.step(
        `06 - Select size ${data.size}`,
        `Size ${data.size} is selected.`,
        async () => {
            const variantPid = await productPage.selectSize(data.size);
            await expect(productTab).toHaveURL(new RegExp(`[?&]pid=${variantPid}(&|$)`));
            await expect(productPage.selectedSizeLabel(data.size)).toBeVisible();
            await ScreenshotUtil.capture(productTab, testInfo, '04-xl-size-selected.png');
            return `Size ${data.size} selected (variant ${variantPid}).`;
        }
    );

    await testLogger.step(
        '07 - Add to cart',
        'Product is added to the cart and Go to cart is shown.',
        async () => {
            await productPage.addToCart();
            await expect(productPage.goToCartLink()).toBeVisible();
            await ScreenshotUtil.capture(productTab, testInfo, '05-product-added-to-cart.png');
            return 'Product added to cart.';
        }
    );

    await testLogger.step(
        '08 - Verify the cart',
        `Cart contains the ${brand || 'selected'} shirt in size ${data.size}.`,
        async () => {
            await productPage.goToCart();
            const cartPage = new FlipkartAddToCart(productTab);
            await cartPage.waitForCartToLoad();
            await cartPage.verifyPlaceOrderButton();
            const cartItem = cartPage.cartItem(brand, data.size);
            await expect(cartItem).toBeVisible();
            await expect(cartItem).toContainText(brand, { ignoreCase: true });
            await expect(cartItem).toContainText(new RegExp(`Size:\\s*${data.size}`));
            await ScreenshotUtil.capture(productTab, testInfo, '06-cart-validation.png');
            return `Cart shows ${brand} shirt, size ${data.size}.`;
        }
    );
}

test(`${data.testCaseId} - verifyMenShirtAddToCart`, async ({
    page,
    flipkartProductListingPage,
    testLogger
}, testInfo) => {

    await verifyMenShirtAddToCart(page, flipkartProductListingPage, testLogger, testInfo);
});
