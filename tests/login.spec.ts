import { test, expect } from '../src/fixtures';
import { users } from '../src/data/users';
import { messages } from '../src/data/messages';

test.describe('Login', { tag: '@regression' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('TC-LOGIN-01: standard user logs in successfully', { tag: '@smoke' }, async ({
    loginPage,
    inventoryPage,
  }) => {
    await loginPage.login(users.standard);

    await expect(inventoryPage.page).toHaveURL(inventoryPage.urlPattern);
    // Independent checks on the same screen -> soft, so one run reports all problems
    await expect.soft(inventoryPage.title).toHaveText('Products');
    await expect.soft(inventoryPage.items).toHaveCount(6);
    await expect.soft(inventoryPage.header.cartLink).toBeVisible();
  });

  test('TC-LOGIN-02: locked out user is blocked', async ({ loginPage }) => {
    await loginPage.login(users.lockedOut);

    await expect(loginPage.errorMessage).toHaveText(messages.login.lockedOut);
    await expect(loginPage.page).toHaveURL(loginPage.urlPattern);
  });

  test('TC-LOGIN-03: invalid credentials show an error that can be dismissed', async ({
    loginPage,
  }) => {
    await loginPage.login(users.invalid);
    await expect(loginPage.errorMessage).toHaveText(messages.login.invalidCredentials);

    await loginPage.dismissError();
    await expect(loginPage.errorMessage).toBeHidden();
  });

  test('TC-LOGIN-04: username is required', async ({ loginPage }) => {
    await loginPage.login({ username: '', password: users.standard.password });

    await expect(loginPage.errorMessage).toHaveText(messages.login.usernameRequired);
  });

  test('TC-LOGIN-05: password is required', async ({ loginPage }) => {
    await loginPage.login({ username: users.standard.username, password: '' });

    await expect(loginPage.errorMessage).toHaveText(messages.login.passwordRequired);
  });

  test('TC-LOGIN-06: performance glitch user still logs in', async ({
    loginPage,
    inventoryPage,
  }) => {
    // This user is slowed down on purpose, so allow more time than the default 5s
    await loginPage.login(users.performanceGlitch);

    await expect(inventoryPage.title).toHaveText('Products', { timeout: 15_000 });
    await expect(inventoryPage.page).toHaveURL(inventoryPage.urlPattern);
  });
});
