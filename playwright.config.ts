
import { defineConfig } from '@playwright/test';

export default defineConfig({

    testDir: './tests',

    fullyParallel: true,

    forbidOnly: !!process.env.CI,

    retries: process.env.CI ? 2 : 0,

    workers: process.env.CI ? 1 : undefined,

    timeout: 90000,

    expect: {
        timeout: 15000
    },

    reporter: [
        ['list', { printSteps: true }],
        ['html', {
            outputFolder: 'playwright-report',
            open: 'never'
        }]
    ],


    use: {

        // Use Google Chrome
        channel: 'chrome',

        // Headed locally, headless in CI
        headless: !!process.env.CI,

        // Headed: use the actual (maximized) window size.
        // Headless: --start-maximized has no effect and the default window is ~800x500,
        // which switches responsive sites (e.g. OrangeHRM) into their mobile layout.
        viewport: process.env.CI ? { width: 1920, height: 1080 } : null,

        // Start Chrome maximized
        launchOptions: {
            args: ['--start-maximized']
        },

        // Screenshot configuration
        screenshot: 'on',

        // Trace configuration
        trace: 'retain-on-failure',

    },


    projects: [
        {
            name: 'orangehrm',
            testDir: './tests',
            testMatch: ['orangehrm/**/*.spec.ts', 'Recruitment_AddCandidate.spec.ts']
        },
        {
            name: 'amazon',
            testDir: './tests/amazon'
        },
        {
            name: 'flipkart',
            testDir: './tests/flipkart'
        }
    ]

});
