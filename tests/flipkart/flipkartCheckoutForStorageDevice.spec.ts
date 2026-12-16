import { test, expect } from '../../fixtures/flipkartFixtures';
import { FlipkartHomePage } from '../../pages/flipkart/FlipkartHomePage';
import { ScreenshotUtil } from '../../utils/ScreenshotUtil';

const productImageSrc =
    'https://rukminim2.flixcart.com/fk-p-flap/350/530/image/de0748887a19e455.png?q=80';

// Stops at the checkout page: never logs in, enters an address or pays.
test('Checkout for Storage Device', async ({
    page,
    flipkartStoragePage,
    flipkartProductPage,
    testLogger
}, testInfo) => {

    const homePage = new FlipkartHomePage(page, 'https://www.flipkart.com/');

    await testLogger.step(
        '01 - Open Flipkart home page',
        'Home page opens and the login popup is closed.',
        async () => {
            await homePage.navigateURL();
            await homePage.closeLoginPopup();
            return 'Home page opened and login popup closed.';
        }
    );

    await testLogger.step(
        '02 - Navigate Electronics > Storage',
        'Storage category page is displayed.',
        async () => {
            await homePage.navigateToCategory('Electronics', 'Storage');
            await expect(page).toHaveURL(flipkartStoragePage.storageUrlPattern);
            return `Storage page opened: ${page.url()}`;
        }
    );

    await testLogger.step(
        '03 - Select product by image',
        'Product page opens with a Buy now button.',
        async () => {
            await expect(flipkartStoragePage.productImage(productImageSrc)).toBeVisible();
            await flipkartStoragePage.selectProductByImage(productImageSrc);
            await expect(page).toHaveURL(flipkartProductPage.productUrlPattern);
            await expect(flipkartProductPage.buyNowButton).toBeVisible();
            return `Product page opened: ${page.url()}`;
        }
    );

    await testLogger.step(
        '04 - Click Buy now',
        'Buy now is clicked.',
        async () => {
            await flipkartProductPage.clickBuyNow();
            return 'Buy now clicked.';
        }
    );

    await testLogger.step(
        '05 - Verify checkout page',
        'Checkout login step (guest checkout) is displayed.',
        async () => {
            await expect(flipkartProductPage.checkoutLoginTitle).toBeVisible();
            await expect(flipkartProductPage.checkoutPhoneNumberField).toBeVisible();
            await expect(flipkartProductPage.checkoutContinueButton).toBeVisible();
            await ScreenshotUtil.capture(page, testInfo, 'flipkart-checkout.png');
            return 'Checkout login step displayed. Stopped before login/payment.';
        }
    );
});
