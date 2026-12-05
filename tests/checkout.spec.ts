import { test, expect } from '../src/fixtures';
import { products, TAX_RATE } from '../src/data/products';
import { validCheckoutInfo } from '../src/data/checkout';
import { messages } from '../src/data/messages';
import { CheckoutInfo } from '../src/types';
import { roundMoney } from '../src/utils/price';

test.describe('Checkout', { tag: '@regression' }, () => {
  test('TC-CHK-01: complete a purchase end to end', { tag: '@smoke' }, async ({
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await loggedIn.addToCart(products.backpack.name, products.bikeLight.name);
    await loggedIn.header.openCart();
    await cartPage.checkout();

    await expect(checkoutInfoPage.page).toHaveURL(checkoutInfoPage.urlPattern);
    await checkoutInfoPage.submit(validCheckoutInfo);

    await expect(checkoutOverviewPage.page).toHaveURL(checkoutOverviewPage.urlPattern);
    await expect(checkoutOverviewPage.items).toHaveCount(2);
    await checkoutOverviewPage.finish();

    await expect(checkoutCompletePage.page).toHaveURL(checkoutCompletePage.urlPattern);
    await expect(checkoutCompletePage.completeHeader).toHaveText(
      messages.checkout.completeHeader,
    );
    await expect(checkoutCompletePage.header.cartBadge).toBeHidden();

    await checkoutCompletePage.backHome();
    await expect(loggedIn.page).toHaveURL(loggedIn.urlPattern);
  });

  /**
   * Data-driven: the same flow with a different missing field each time.
   * Generates TC-CHK-02, TC-CHK-03 and TC-CHK-04 as three separate tests.
   */
  const requiredFieldCases: Array<{
    id: string;
    field: string;
    info: Partial<CheckoutInfo>;
    error: string;
  }> = [
    {
      id: 'TC-CHK-02',
      field: 'first name',
      info: { ...validCheckoutInfo, firstName: '' },
      error: messages.checkout.firstNameRequired,
    },
    {
      id: 'TC-CHK-03',
      field: 'last name',
      info: { ...validCheckoutInfo, lastName: '' },
      error: messages.checkout.lastNameRequired,
    },
    {
      id: 'TC-CHK-04',
      field: 'postal code',
      info: { ...validCheckoutInfo, postalCode: '' },
      error: messages.checkout.postalCodeRequired,
    },
  ];

  for (const { id, field, info, error } of requiredFieldCases) {
    test(`${id}: ${field} is required`, async ({ loggedIn, cartPage, checkoutInfoPage }) => {
      await loggedIn.addToCart(products.backpack.name);
      await loggedIn.header.openCart();
      await cartPage.checkout();

      await checkoutInfoPage.submit(info);

      await expect(checkoutInfoPage.errorMessage).toHaveText(error);
      await expect(checkoutInfoPage.page).toHaveURL(checkoutInfoPage.urlPattern);
    });
  }

  test('TC-CHK-05: price summary is calculated correctly', async ({
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    const selected = [products.backpack, products.boltTShirt, products.onesie];
    const expectedItemTotal = roundMoney(selected.reduce((sum, p) => sum + p.price, 0));
    const expectedTax = roundMoney(expectedItemTotal * TAX_RATE);

    await loggedIn.addToCart(...selected.map((p) => p.name));
    await loggedIn.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(validCheckoutInfo);

    const summary = await checkoutOverviewPage.getSummary();
    // Three related numbers -> soft, so a wrong tax doesn't hide a wrong total
    expect.soft(summary.itemTotal).toBe(expectedItemTotal);
    expect.soft(summary.tax).toBe(expectedTax);
    expect.soft(summary.total).toBe(roundMoney(expectedItemTotal + expectedTax));
  });

  test('TC-CHK-06: cancel on the overview step keeps the cart', async ({
    loggedIn,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
  }) => {
    await loggedIn.addToCart(products.backpack.name);
    await loggedIn.header.openCart();
    await cartPage.checkout();
    await checkoutInfoPage.submit(validCheckoutInfo);

    await checkoutOverviewPage.cancel();

    await expect(loggedIn.page).toHaveURL(loggedIn.urlPattern);
    await expect(loggedIn.header.cartBadge).toHaveText('1');
  });
});
