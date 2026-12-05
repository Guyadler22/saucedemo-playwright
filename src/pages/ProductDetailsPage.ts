import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export class ProductDetailsPage extends BasePage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly image: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page, '/inventory-item.html');
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.image = page.locator('.inventory_details_img');
    this.backButton = page.getByTestId('back-to-products');
  }

  /** Product pages carry a query string (?id=4), so match the path only. */
  override get urlPattern(): RegExp {
    return /\/inventory-item\.html\?id=\d+$/;
  }

  async getPrice(): Promise<number> {
    return parsePrice((await this.price.textContent()) ?? '');
  }

  async backToProducts(): Promise<void> {
    await this.backButton.click();
  }
}
