import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { OrderSummary } from '../types';
import { parsePrice } from '../utils/price';

/** Step 2 of checkout: "Checkout: Overview". */
export class CheckoutOverviewPage extends BasePage {
  readonly items: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page, '/checkout-step-two.html');
    this.items = page.getByTestId('inventory-item');
    this.subtotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  async getSummary(): Promise<OrderSummary> {
    return {
      itemTotal: parsePrice((await this.subtotalLabel.textContent()) ?? ''),
      tax: parsePrice((await this.taxLabel.textContent()) ?? ''),
      total: parsePrice((await this.totalLabel.textContent()) ?? ''),
    };
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }
}
