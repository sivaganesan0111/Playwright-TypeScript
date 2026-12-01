import { expect, Locator, Page } from '@playwright/test';

export class SkillsPage {
    private readonly adminMenu: Locator;
    private readonly qualificationsTopMenu: Locator;
    private readonly skillsDropdownOption: Locator;
    private readonly skillsHeading: Locator;
    private readonly addButton: Locator;
    private readonly nameInput: Locator;
    private readonly descriptionInput: Locator;
    private readonly saveButton: Locator;

    constructor(private readonly page: Page) {
        this.adminMenu = page.getByRole('link', { name: 'Admin' });
        this.qualificationsTopMenu = page.getByText('Qualifications', { exact: true });
        this.skillsDropdownOption = page.getByRole('menuitem', { name: 'Skills' });
        this.skillsHeading = page.getByRole('heading', { name: 'Skills' });
        this.addButton = page.getByRole('button', { name: 'Add' });
        this.nameInput = page
            .locator('.oxd-input-group')
            .filter({ hasText: 'Name' })
            .locator('input');
        this.descriptionInput = page
            .locator('.oxd-input-group')
            .filter({ hasText: 'Description' })
            .locator('textarea');
        this.saveButton = page.getByRole('button', { name: 'Save' });
    }

    private async waitForLoader(): Promise<void> {
        await this.page.locator('.oxd-form-loader').waitFor({
            state: 'hidden',
            timeout: 15000,
        });
    }

    async navigateToSkills(): Promise<void> {
        await this.adminMenu.click();
        await this.qualificationsTopMenu.click();
        await this.skillsDropdownOption.click();
        await this.waitForLoader();
        await expect(this.skillsHeading).toBeVisible({ timeout: 15000 });
    }

    async addSkill(skillName: string, description: string): Promise<void> {
        await this.addButton.click();
        await this.waitForLoader();
        await this.nameInput.fill(skillName);
        await this.descriptionInput.fill(description);
    }

    async clickSave(): Promise<void> {
        await this.saveButton.click();
    }

    async expectSaveSucceeded(skillName: string): Promise<void> {
        await expect(
            this.page.getByText('Successfully Saved', { exact: false })
        ).toBeVisible({ timeout: 15000 });
        await this.waitForLoader();
        await expect(this.page.getByText(skillName, { exact: true })).toBeVisible({
            timeout: 15000,
        });
    }
}
