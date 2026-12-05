import { Locator, Page } from '@playwright/test';
import { HeaderComponent } from './components/HeaderComponent';

/**
 * Shared base for every page object.
 * Each page declares its own relative `path`, so navigation and URL checks
 * are defined in one place.
 */
export abstract class BasePage {
  readonly header: HeaderComponent;
  readonly title: Locator;

  protected constructor(
    readonly page: Page,
    readonly path: string,
  ) {
    this.header = new HeaderComponent(page);
    this.title = page.getByTestId('title');
  }

  /** Opens this page directly by URL (relative to baseURL). */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
  }

  /** Regex that matches this page's URL — use with expect(page).toHaveURL(). */
  get urlPattern(): RegExp {
    return new RegExp(`${this.path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
  }
}
