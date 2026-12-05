import { test, expect } from '../src/fixtures';
import { allProducts, products } from '../src/data/products';
import { users } from '../src/data/users';
import { SortOption } from '../src/types';

test.describe('Products', { tag: '@regression' }, () => {
  test('TC-PROD-01: catalog shows all products with correct names and prices', { tag: '@smoke' }, async ({
    loggedIn,
  }) => {
    await expect(loggedIn.items).toHaveCount(allProducts.length);

    const displayed = await loggedIn.getProducts();
    // Compare as sets (order-independent): the default sort is tested separately
    expect(displayed).toEqual(expect.arrayContaining(allProducts));
    expect(displayed).toHaveLength(allProducts.length);
  });

  test('TC-PROD-02: sort by name A→Z and Z→A', async ({ loggedIn }) => {
    await loggedIn.sortBy(SortOption.NameAsc);
    expect(await loggedIn.getProductNames()).toBeSorted('asc');

    await loggedIn.sortBy(SortOption.NameDesc);
    expect(await loggedIn.getProductNames()).toBeSorted('desc');
  });

  test('TC-PROD-03: sort by price low → high', async ({ loggedIn }) => {
    await loggedIn.sortBy(SortOption.PriceAsc);

    expect(await loggedIn.getProductPrices()).toBeSorted('asc');
  });

  test('TC-PROD-04: sort by price high → low', async ({ loggedIn }) => {
    await loggedIn.sortBy(SortOption.PriceDesc);

    expect(await loggedIn.getProductPrices()).toBeSorted('desc');
  });

  test('TC-PROD-05: product details page matches the catalog card', async ({
    loggedIn,
    productDetailsPage,
  }) => {
    const product = products.backpack;

    await loggedIn.openProduct(product.name);

    await expect(productDetailsPage.page).toHaveURL(productDetailsPage.urlPattern);
    // The URL changes before React finishes rendering the new page, so wait for an
    // element that exists only on the details page before reading its content
    await expect(productDetailsPage.backButton).toBeVisible();
    await expect.soft(productDetailsPage.name).toHaveText(product.name);
    expect.soft(await productDetailsPage.getPrice()).toBe(product.price);
    await expect.soft(productDetailsPage.description).not.toBeEmpty();
    await expect.soft(productDetailsPage.image).toBeVisible();

    await productDetailsPage.backToProducts();
    await expect(loggedIn.page).toHaveURL(loggedIn.urlPattern);
  });

  test('TC-PROD-06: [known bug] problem_user sees the same image for every product', async ({
    loginPage,
    inventoryPage,
  }) => {
    test.info().annotations.push({
      type: 'known bug',
      description: 'problem_user gets one broken image for all products',
    });
    // Expected failure: the test describes correct behaviour and fails today.
    // If the bug is ever fixed, Playwright reports it, so the plan gets updated.
    test.fail();

    await loginPage.goto();
    await loginPage.login(users.problem);
    await expect(inventoryPage.items).toHaveCount(allProducts.length);

    const sources = await inventoryPage.getImageSources();
    expect(new Set(sources).size).toBe(allProducts.length);
  });
});
