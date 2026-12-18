import { test as base, expect } from '@playwright/test';
import { FlipkartProductListingPage } from '../pages/flipkart/FlipkartProductListingPage';
import { FlipkartProductPage } from '../pages/flipkart/FlipkartProductPage';
import { FlipkartStoragePage } from '../pages/flipkart/FlipkartStoragePage';
import { ScreenshotUtil } from '../utils/ScreenshotUtil';
import { TestLogger } from '../utils/TestLogger';

type FlipkartFixtures = {
    testLogger: TestLogger;
    flipkartStoragePage: FlipkartStoragePage;
    flipkartProductPage: FlipkartProductPage;
    flipkartProductListingPage: FlipkartProductListingPage;
};

export const test = base.extend<FlipkartFixtures>({
    testLogger: async ({ }, use, testInfo) => {
        await use(new TestLogger(testInfo));
    },
    flipkartStoragePage: async ({ page }, use) => {
        await use(new FlipkartStoragePage(page));
    },
    flipkartProductPage: async ({ page }, use) => {
        await use(new FlipkartProductPage(page));
    },
    flipkartProductListingPage: async ({ page }, use) => {
        await use(new FlipkartProductListingPage(page));
    }
});

test.afterEach(async ({ page, testLogger }, testInfo) => {
    const failed =
        testInfo.status !== testInfo.expectedStatus && testInfo.status !== 'skipped';

    if (failed && !page.isClosed()) {
        try {
            await ScreenshotUtil.capture(page, testInfo, 'failure-page.png');
        } catch (error) {
            testLogger.error(
                `Could not attach the failure screenshot: ${error instanceof Error ? error.message : String(error)
                }`
            );
        }
    }

    await testLogger.attachExecutionSummary();
});

export { expect };
