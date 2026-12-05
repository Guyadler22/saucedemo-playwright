import { test, expect } from '../src/fixtures';
import { products } from '../src/data/products';

test.describe('Cart', { tag: '@regression' }, () => {
  test('TC-CART-01: add one item', { tag: '@smoke' }, async ({ loggedIn }) => {
    await loggedIn.addToCart(products.backpack.name);

    await expect(loggedIn.header.cartBadge).toHaveText('1');
    await expect(loggedIn.removeButton(products.backpack.name)).toBeVisible();
  });

  test('TC-CART-02: add several items and see them in the cart', async ({
    loggedIn,
    cartPage,
  }) => {
    const selected = [products.backpack, products.bikeLight, products.onesie];

    await loggedIn.addToCart(...selected.map((p) => p.name));
    await expect(loggedIn.header.cartBadge).toHaveText(String(selected.length));

    await loggedIn.header.openCart();
    await expect(cartPage.page).toHaveURL(cartPage.urlPattern);
    await expect(cartPage.items).toHaveCount(selected.length);
    expect(await cartPage.getItems()).toEqual(selected);
    // Each product is added once, so every quantity is 1
    for (const quantity of await cartPage.itemQuantities.allTextContents()) {
      expect.soft(quantity).toBe('1');
    }
  });

  test('TC-CART-03: remove an item from the inventory page', async ({ loggedIn }) => {
    await loggedIn.addToCart(products.backpack.name, products.bikeLight.name);
    await expect(loggedIn.header.cartBadge).toHaveText('2');

    await loggedIn.removeFromCart(products.backpack.name);

    await expect(loggedIn.header.cartBadge).toHaveText('1');
    await expect(loggedIn.addToCartButton(products.backpack.name)).toBeVisible();
  });

  test('TC-CART-04: remove an item from the cart page', async ({ loggedIn, cartPage }) => {
    await loggedIn.addToCart(products.backpack.name, products.bikeLight.name);
    await loggedIn.header.openCart();

    await cartPage.removeItem(products.backpack.name);

    await expect(cartPage.item(products.backpack.name)).toHaveCount(0);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });

  test('TC-CART-05: cart persists across navigation and page reload', async ({
    loggedIn,
    productDetailsPage,
    cartPage,
  }) => {
    await loggedIn.addToCart(products.fleeceJacket.name);

    await loggedIn.openProduct(products.backpack.name);
    await expect(productDetailsPage.header.cartBadge).toHaveText('1');

    await productDetailsPage.backToProducts();
    await loggedIn.page.reload();
    await expect(loggedIn.header.cartBadge).toHaveText('1');

    await loggedIn.header.openCart();
    expect(await cartPage.getItems()).toEqual([products.fleeceJacket]);
  });

  test('TC-CART-06: empty cart and "Continue Shopping"', async ({ loggedIn, cartPage }) => {
    await loggedIn.header.openCart();

    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.header.cartBadge).toBeHidden();

    await cartPage.continueShopping();
    await expect(loggedIn.page).toHaveURL(loggedIn.urlPattern);
  });
});
