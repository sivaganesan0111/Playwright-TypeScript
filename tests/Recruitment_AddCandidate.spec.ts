import { test, expect } from '../fixtures/orangehrmFixtures';
import { LoginPage } from '../pages/orangehrm/LoginPage';
import { RecruitmentPage } from '../pages/RecruitmentPage';
import { loginData } from '../test-data/orangehrm/loginData';

test('OrangeHRM Recruitment - Add New Candidate', async ({
    page,
    dashboardPage,
    testLogger
}, testInfo) => {
    const loginPage = new LoginPage(page);
    const recruitmentPage = new RecruitmentPage(page);
    const uniqueId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const candidate = {
        firstName: 'Candidate',
        middleName: 'Test',
        lastName: uniqueId.slice(-8),
        email: `candidate.${uniqueId}@example.com`,
        contact: `9${uniqueId.slice(-9)}`,
        keywords: `playwright-${uniqueId}`,
        notes: `Automated recruitment candidate ${uniqueId}`
    };

    test.setTimeout(90000);
    await loginPage.navigate('https://opensource-demo.orangehrmlive.com/web/index.php/auth/login');
    await loginPage.expectLoaded();
    await loginPage.logIn(loginData.username, loginData.password);
    await dashboardPage.expectLoaded();
    await expect(page.getByRole('heading', { name: 'Dashboard', exact: true })).toBeVisible();

    await testLogger.step('01 - Add and save candidate',
        'Create a unique candidate, then verify the persisted profile.', async () => {
            await recruitmentPage.navigateToRecruitment();
            await recruitmentPage.clickAddCandidate();
            const vacancy = await recruitmentPage.fillCandidateDetails(candidate);
            await recruitmentPage.uploadResume();
            await recruitmentPage.captureBeforeSave(testInfo);
            await recruitmentPage.clickSave();
            await recruitmentPage.verifySavedCandidate(candidate);
            await recruitmentPage.captureAfterSave(testInfo);
            return `Candidate ${candidate.firstName} ${candidate.lastName} saved. Vacancy: ${vacancy}; email: ${candidate.email}.`;
        });

    await expect(page).toHaveURL(/recruitment/);
    console.log(`SUCCESS: Candidate created: ${candidate.firstName} ${candidate.lastName} (${candidate.email})`);
});
