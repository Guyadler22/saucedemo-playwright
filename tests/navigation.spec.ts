import { test, expect } from '../src/fixtures';
import { messages } from '../src/data/messages';
import { products } from '../src/data/products';

test.describe('Logout & Navigation', { tag: '@regression' }, () => {
  test('TC-NAV-01: logout ends the session', { tag: '@smoke' }, async ({ loggedIn, loginPage }) => {
    await loggedIn.header.logout();

    await expect(loginPage.page).toHaveURL(loginPage.urlPattern);
    await expect(loginPage.loginButton).toBeVisible();

    // Browser "Back" must not return to a logged-in page
    await loginPage.page.goBack();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loggedIn.items).toHaveCount(0);
  });

  test('TC-NAV-02: inventory page requires login', async ({ inventoryPage, loginPage }) => {
    await inventoryPage.goto();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      messages.login.protectedPage(inventoryPage.path),
    );
  });

  test('TC-NAV-03: cart and checkout pages require login', async ({ page, loginPage }) => {
    for (const path of ['/cart.html', '/checkout-step-one.html']) {
      // test.step groups each page in the report, so a failure shows which page broke
      await test.step(`open ${path} without a session`, async () => {
        await page.goto(path);

        await expect(loginPage.loginButton).toBeVisible();
        await expect(loginPage.errorMessage).toHaveText(messages.login.protectedPage(path));
      });
    }
  });

  test('TC-NAV-04: "All Items" in the menu returns to the inventory', async ({
    loggedIn,
    cartPage,
  }) => {
    await loggedIn.header.openCart();
    await expect(cartPage.page).toHaveURL(cartPage.urlPattern);

    await cartPage.header.goToAllItems();

    await expect(loggedIn.page).toHaveURL(loggedIn.urlPattern);
    await expect(loggedIn.title).toHaveText('Products');
  });

  test('TC-NAV-05: "Reset App State" clears the cart', async ({ loggedIn }) => {
    await loggedIn.addToCart(products.backpack.name, products.bikeLight.name);
    await expect(loggedIn.header.cartBadge).toHaveText('2');

    await loggedIn.header.resetAppState();

    await expect(loggedIn.header.cartBadge).toBeHidden();
  });

  test('TC-NAV-06: "About" links to the Sauce Labs website', async ({ loggedIn }) => {
    await loggedIn.header.openMenu();

    // Check the link target instead of loading an external site we don't control
    await expect(loggedIn.header.aboutLink).toBeVisible();
    await expect(loggedIn.header.aboutLink).toHaveAttribute('href', /saucelabs\.com/);
  });
});
