import { test as base } from '@playwright/test';
import { CartPage,CheckoutCompletePage,CheckoutInfoPage,CheckoutOverviewPage,InventoryPage,LoginPage,ProductDetailsPage,} from '../pages';
import { users } from '../data/users';

/** Page objects injected into every test. */
type PageFixtures = {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutInfoPage: CheckoutInfoPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
};

/** Ready-made state for tests that don't test login itself. */
type StateFixtures = {
  /** Logged in as standard_user and sitting on the inventory page. */
  loggedIn: InventoryPage;
};

export const test = base.extend<PageFixtures & StateFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  productDetailsPage: async ({ page }, use) => {
    await use(new ProductDetailsPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutInfoPage: async ({ page }, use) => {
    await use(new CheckoutInfoPage(page));
  },
  checkoutOverviewPage: async ({ page }, use) => {
    await use(new CheckoutOverviewPage(page));
  },
  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  loggedIn: async ({ loginPage, inventoryPage }, use) => {
    await loginPage.goto();
    await loginPage.login(users.standard);
    await inventoryPage.title.waitFor();
    await use(inventoryPage);
  },
});

export { expect } from '@playwright/test';
