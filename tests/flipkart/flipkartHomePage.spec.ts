import { test } from '@playwright/test';
import { FlipkartHomePage } from '../../pages/flipkart/FlipkartHomePage';
import { FlipkartSearchProduct } from '../../pages/flipkart/FlipkartSearchProduct';
import { FlipkartAddToCart } from '../../pages/flipkart/FlipkartAddToCart';

test('Search product and add to cart in Flipkart', async ({ page, context }) => {

    // Step 1: Open Flipkart homepage
    const homePage = new FlipkartHomePage(
        page,
        'https://www.flipkart.com/'
    );

    await homePage.navigateURL();
    await homePage.closeLoginPopup();

    // Step 2: Search for a product
    const searchProductFlipkart = new FlipkartSearchProduct(page);

    await searchProductFlipkart.searchProduct('samsung galaxy s26 ultra 5g');

    // Step 3: Select the exact variant and capture the newly opened product tab
    // The product-click action is inside Promise.all so the popup event is not missed.
    const [newPage] = await Promise.all([
        context.waitForEvent('page'),
        searchProductFlipkart.clickProduct('Samsung Galaxy S26 Ultra 5G (White, 256 GB)'),
    ]);

    await newPage.waitForLoadState();

    const addToCartFlipkart = new FlipkartAddToCart(newPage);

    await addToCartFlipkart.clickAddToCartButton();
    await addToCartFlipkart.clickCartButton();
    await addToCartFlipkart.verifyPlaceOrderButton();
});