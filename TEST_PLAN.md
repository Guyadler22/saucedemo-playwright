# Test Plan — saucedemo.com

## 1. Overview

**Application under test:** [Swag Labs](https://www.saucedemo.com), a demo e-commerce site with login, product catalog, shopping cart, a 3-step checkout and built-in "broken" users.

**Goal:** verify the core purchase flow end to end, plus validation, error handling and access control, using an automated Playwright + TypeScript suite.

## 2. Scope

### In scope
| Area | What is covered |
|---|---|
| Login | Valid login, locked user, invalid credentials, required-field validation, slow user |
| Products | Catalog content, all 4 sort options, product details page, known `problem_user` bug |
| Cart | Add/remove from inventory and from cart, badge count, persistence across navigation |
| Checkout | Full purchase, required-field validation, price/tax/total calculation, cancel |
| Logout & Navigation | Logout, protected pages without session, side menu links, Reset App State |

### Out of scope
| Item | Reason |
|---|---|
| Cross-browser (Firefox, WebKit) and mobile viewports | Not required; config is ready to add projects |
| Performance / load testing | Needs dedicated tools (k6, JMeter); only a basic slow-user check is included |
| Accessibility (WCAG) | Not part of the assignment |
| Full bug list of `problem_user` / `error_user` / `visual_user` | One representative bug is covered to show the approach |
| Payment / shipping logic | The site uses fixed mock values |
| Backend API | saucedemo.com has no public API |

## 3. Test Cases

Priority: **P1** = critical flow, **P2** = important, **P3** = edge case.
Each test ID appears in the test title, so a report line maps straight back to this table.

### 3.1 Login
| ID | Title | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-LOGIN-01 | Standard user logs in | Enter `standard_user` + valid password → Login | Redirected to `/inventory.html`, title "Products", 6 items shown | P1 |
| TC-LOGIN-02 | Locked out user is blocked | Enter `locked_out_user` + valid password → Login | Error "Sorry, this user has been locked out.", stays on login page | P1 |
| TC-LOGIN-03 | Invalid credentials | Enter wrong username/password → Login → click X on error | Error "Username and password do not match…"; error is dismissed after X | P2 |
| TC-LOGIN-04 | Username is required | Leave username empty, enter password → Login | Error "Username is required" | P2 |
| TC-LOGIN-05 | Password is required | Enter username, leave password empty → Login | Error "Password is required" | P2 |
| TC-LOGIN-06 | Slow user still logs in | Login as `performance_glitch_user` | Inventory page loads (within extended timeout) | P3 |

### 3.2 Products
| ID | Title | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-PROD-01 | Catalog shows all products | Login → inventory page | 6 products; names and prices match the known catalog | P1 |
| TC-PROD-02 | Sort by name A→Z / Z→A | Select "Name (A to Z)", then "Name (Z to A)" | Names sorted ascending, then descending | P2 |
| TC-PROD-03 | Sort by price low→high | Select "Price (low to high)" | Prices sorted ascending | P2 |
| TC-PROD-04 | Sort by price high→low | Select "Price (high to low)" | Prices sorted descending | P2 |
| TC-PROD-05 | Product details page | Click a product name → details → "Back to products" | Details show the same name/price as the card plus description and image; back returns to inventory | P2 |
| TC-PROD-06 | Known bug: `problem_user` images | Login as `problem_user` | Every product should have its own image. Currently all images are the same → marked as **expected failure** | P3 |

### 3.3 Cart
| ID | Title | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-CART-01 | Add one item | Click "Add to cart" on a product | Badge shows 1; button changes to "Remove" | P1 |
| TC-CART-02 | Add several items | Add 3 products → open cart | Badge shows 3; cart lists the 3 items with correct prices, quantity 1 each | P1 |
| TC-CART-03 | Remove from inventory page | Add 2 items → "Remove" one on inventory | Badge decreases to 1; button goes back to "Add to cart" | P2 |
| TC-CART-04 | Remove from cart page | Add 2 items → cart → "Remove" one | Item disappears from cart; badge updates | P2 |
| TC-CART-05 | Cart persists across navigation | Add item → open details → back → reload | Badge and cart content stay the same | P2 |
| TC-CART-06 | Continue shopping / empty cart | Open empty cart → "Continue Shopping" | Empty cart shows no items and no badge; returns to inventory | P3 |

### 3.4 Checkout
| ID | Title | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-CHK-01 | Complete purchase end to end | Add items → cart → Checkout → fill info → Continue → Finish | "Thank you for your order!"; cart badge cleared; "Back Home" returns to inventory | P1 |
| TC-CHK-02 | First name is required | Submit info with empty first name | Error "First Name is required", stays on step 1 | P2 |
| TC-CHK-03 | Last name is required | Submit info with empty last name | Error "Last Name is required" | P2 |
| TC-CHK-04 | Postal code is required | Submit info with empty postal code | Error "Postal Code is required" | P2 |
| TC-CHK-05 | Price summary is correct | Add 2+ items → reach Overview | Item total = sum of prices; tax = 8%; total = item total + tax | P1 |
| TC-CHK-06 | Cancel checkout keeps cart | Reach Overview → Cancel | Back on inventory; cart items still there | P3 |

### 3.5 Logout & Navigation
| ID | Title | Steps | Expected result | Priority |
|---|---|---|---|---|
| TC-NAV-01 | Logout | Login → menu → Logout | Back on login page; browser "Back" does not restore the session | P1 |
| TC-NAV-02 | Inventory requires login | Open `/inventory.html` without login | Redirected to login with "You can only access '/inventory.html' when you are logged in." | P1 |
| TC-NAV-03 | Other protected pages require login | Open `/cart.html`, `/checkout-step-one.html` without login | Redirected to login with matching error per page | P2 |
| TC-NAV-04 | "All Items" from menu | Login → cart → menu → All Items | Inventory page is shown | P3 |
| TC-NAV-05 | Reset App State | Add items → menu → Reset App State | Cart badge is cleared | P2 |
| TC-NAV-06 | About link | Menu → check "About" link | Link points to saucelabs.com | P3 |

## 4. Approach

- **Independent tests:** each test starts from a fresh browser context, so tests run in parallel with no shared state.
- **Page Object Model:** one class per page plus a shared header component; tests contain no raw selectors.
- **Stable locators:** `data-test` attributes via `getByTestId`, and role-based locators where no test ID exists.
- **Soft assertions** where several independent checks belong to one screen (e.g. price summary).
- **Retries:** 1 retry. Screenshots, video and trace are kept on failure.
- **Tags:** the P1 happy path of each area is tagged `@smoke` (5 tests); all 30 tests are tagged `@regression`.
- **CI:** the full suite runs on every push to `main` via GitHub Actions.

## 5. Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Public demo site is down or slow | False failures | Retry 1, trace on failure, clear failure reports |
| Site markup changes | Broken locators | Locators kept only in page objects; `data-test` preferred |
| `performance_glitch_user` delay varies | Flaky timeout | Extended timeout only for that test |
| Known bugs of special users | Tests marked failing forever | Marked as `test.fail()` with an annotation, so a fix is noticed |

## 6. Summary

| Area | Tests | Spec file |
|---|---|---|
| Login | 6 | `tests/login.spec.ts` |
| Products | 6 | `tests/products.spec.ts` |
| Cart | 6 | `tests/cart.spec.ts` |
| Checkout | 6 | `tests/checkout.spec.ts` |
| Logout & Navigation | 6 | `tests/navigation.spec.ts` |
| **Total** | **30** | |

**Known issue:** TC-PROD-06 documents a real bug for `problem_user` (all product images are the same). It is marked as an expected failure (`test.fail()`), so it shows as passed while the bug exists and will be reported if the behaviour changes.
