import { expect, Locator, Page, TestInfo } from '@playwright/test';
import { ScreenshotUtil } from '../utils/ScreenshotUtil';

export type CandidateDetails = {
    firstName: string;
    middleName: string;
    lastName: string;
    email: string;
    contact: string;
    keywords: string;
    notes: string;
};

export class RecruitmentPage {
    private readonly recruitmentLink: Locator;
    private readonly addButton: Locator;
    private readonly successNotification: Locator;

    constructor(private readonly page: Page) {
        this.recruitmentLink = page.getByRole('link', {
            name: 'Recruitment',
            exact: true
        });
        this.addButton = page.getByRole('button', { name: 'Add' });
        this.successNotification = page.locator('.oxd-toast--success');
    }

    private field(label: string, type: 'input' | 'textarea' = 'input'): Locator {
        return this.page.locator('.oxd-input-group')
            .filter({ has: this.page.getByText(label, { exact: true }) })
            .locator(type)
            .first();
    }

    async navigateToRecruitment(): Promise<void> {
        await this.recruitmentLink.click();
        await expect(this.page).toHaveURL(/recruitment/);
        await expect(this.page.getByRole('heading', { name: 'Recruitment' })).toBeVisible();
    }

    async clickAddCandidate(): Promise<void> {
        await this.addButton.click();
        await expect(this.page.getByRole('heading', { name: 'Add Candidate' })).toBeVisible();
    }

    async fillCandidateDetails(candidate: CandidateDetails): Promise<string> {
        await this.page.getByRole('textbox', { name: 'First Name' }).fill(candidate.firstName);
        await this.page.getByRole('textbox', { name: 'Middle Name' }).fill(candidate.middleName);
        await this.page.getByRole('textbox', { name: 'Last Name' }).fill(candidate.lastName);

        const vacancy = this.page.locator('.oxd-input-group')
            .filter({ has: this.page.getByText('Vacancy', { exact: true }) })
            .locator('.oxd-select-text');
        await vacancy.click();
        const options = this.page.locator('.oxd-select-option').filter({
            hasNotText: /-- Select --|No Records Found/
        });
        const vacancyName = await options.count()
            ? (await options.first().innerText()).trim()
            : 'No vacancies available';
        if (vacancyName !== 'No vacancies available') {
            await options.first().click();
        }

        await this.field('Email').fill(candidate.email);
        await this.field('Contact Number').fill(candidate.contact);
        await this.field('Keywords').fill(candidate.keywords);

        const applicationDate = this.field('Date of Application');
        const placeholder = await applicationDate.getAttribute('placeholder') ?? 'yyyy-mm-dd';
        const now = new Date();
        const dateParts = {
            yyyy: String(now.getFullYear()),
            mm: String(now.getMonth() + 1).padStart(2, '0'),
            dd: String(now.getDate()).padStart(2, '0')
        };
        await applicationDate.fill(placeholder.replace(/yyyy|mm|dd/g, token =>
            dateParts[token as keyof typeof dateParts]
        ));
        await this.field('Notes', 'textarea').fill(candidate.notes);

        const consentGroup = this.page.locator('.oxd-input-group')
            .filter({ hasText: 'Consent to keep data' });
        const consent = consentGroup.getByRole('checkbox');
        await consentGroup.locator('.oxd-checkbox-input').click();
        await expect(consent).toBeChecked();
        return vacancyName;
    }

    async uploadResume(filePath?: string): Promise<void> {
        if (filePath) {
            await this.page.locator('input[type="file"]').setInputFiles(filePath);
        }
    }

    async captureBeforeSave(testInfo: TestInfo): Promise<void> {
        await ScreenshotUtil.capture(this.page, testInfo, 'recruitment-candidate-before-save.png');
    }

    async clickSave(): Promise<void> {
        await this.page.getByRole('button', { name: 'Save', exact: true }).click();
        await expect(this.successNotification).toBeVisible();
        await expect(this.successNotification).toContainText('Successfully Saved');
    }

    async verifySavedCandidate(candidate: CandidateDetails): Promise<void> {
        await expect(this.page.getByRole('textbox', { name: 'First Name' })).toHaveValue(candidate.firstName);
        await expect(this.page.getByRole('textbox', { name: 'Middle Name' })).toHaveValue(candidate.middleName);
        await expect(this.page.getByRole('textbox', { name: 'Last Name' })).toHaveValue(candidate.lastName);
        await expect(this.field('Email')).toHaveValue(candidate.email);
        await expect(this.field('Contact Number')).toHaveValue(candidate.contact);
        await expect(this.field('Keywords')).toHaveValue(candidate.keywords);
        await expect(this.field('Notes', 'textarea')).toHaveValue(candidate.notes);
        await expect(this.page.locator('.oxd-input-group')
            .filter({ hasText: 'Consent to keep data' })
            .getByRole('checkbox')).toBeChecked();
    }

    async captureAfterSave(testInfo: TestInfo): Promise<void> {
        await ScreenshotUtil.capture(this.page, testInfo, 'recruitment-candidate-after-save.png');
    }
}
