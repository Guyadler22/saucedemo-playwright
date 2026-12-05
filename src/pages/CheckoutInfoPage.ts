import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { CheckoutInfo } from '../types';

/** Step 1 of checkout: "Checkout: Your Information". */
export class CheckoutInfoPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page, '/checkout-step-one.html');
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
  }

  /** Fills only the fields that are provided — handy for "missing field" tests. */
  async fillInfo(info: Partial<CheckoutInfo>): Promise<void> {
    if (info.firstName !== undefined) await this.firstNameInput.fill(info.firstName);
    if (info.lastName !== undefined) await this.lastNameInput.fill(info.lastName);
    if (info.postalCode !== undefined) await this.postalCodeInput.fill(info.postalCode);
  }

  async submit(info: Partial<CheckoutInfo>): Promise<void> {
    await this.fillInfo(info);
    await this.continueButton.click();
  }
}
