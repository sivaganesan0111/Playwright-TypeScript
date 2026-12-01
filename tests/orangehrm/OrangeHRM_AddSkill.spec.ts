import { test } from '../../fixtures/orangehrmFixtures';
import { ScreenshotUtil } from '../../utils/ScreenshotUtil';

test('OrangeHRM Admin - Add Qualification Skill', async ({
    page,
    loginPage,
    dashboardPage,
    skillsPage,
    testLogger,
}, testInfo) => {
    test.setTimeout(90000);

    const uniqueSkillName = `Playwright TS ${Date.now()}`;
    const skillDescription = 'Automated end-to-end UI testing with Playwright and TypeScript';

    await testLogger.step(
        '01 - Open OrangeHRM Login Page',
        'Login page is displayed.',
        async () => {
            await loginPage.navigate('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
            await loginPage.expectLoaded();
            return `Login page loaded at ${page.url()}.`;
        }
    
    );

    await testLogger.step(
        '02 - Log in as Admin',
        'Dashboard is displayed after login.',
        async () => {
            await loginPage.logIn('Admin', 'admin123');
            await dashboardPage.expectLoaded();
            return 'Logged in successfully.';
        }
    );

    await testLogger.step(
        '03 - Navigate to Admin > Qualifications > Skills',
        'Skills page is displayed.',
        async () => {
            await skillsPage.navigateToSkills();
            return 'Navigated to Admin > Qualifications > Skills.';
        }
    );

    await testLogger.step(
        '04 - Click Add and enter Skill details',
        'Skill Name and Description fields are populated.',
        async () => {
            await skillsPage.addSkill(uniqueSkillName, skillDescription);
            await ScreenshotUtil.capture(page, testInfo, 'before-save-skill.png');
            return `Entered skill "${uniqueSkillName}".`;
        }
    );

    await testLogger.step(
        '05 - Save Skill and verify notification',
        '"Successfully Saved" toast notification appears and skill is listed.',
        async () => {
            await skillsPage.clickSave();
            await skillsPage.expectSaveSucceeded(uniqueSkillName);
            await ScreenshotUtil.capture(page, testInfo, 'after-save-skill.png');
            return `Skill "${uniqueSkillName}" saved and verified in the table.`;
        }
    );
});
