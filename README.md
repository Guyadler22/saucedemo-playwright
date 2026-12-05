# Saucedemo E2E Automation — Playwright + TypeScript

End-to-end test suite for [saucedemo.com](https://www.saucedemo.com) (Swag Labs), a demo e-commerce site with login, product catalog, shopping cart and checkout.

The suite covers **30 tests** in 5 areas: Login, Products, Cart, Checkout, and Logout & Navigation. Test cases are described in [TEST_PLAN.md](./TEST_PLAN.md).

## Prerequisites

- [Node.js](https://nodejs.org/) 20 or newer (LTS recommended)
- npm (comes with Node.js)
- Git

## Installation

The project runs in three steps:

```bash
git clone <repository-url> && cd saucedemo-playwright   # 1. clone
npm install                                              # 2. install
npm test                                                 # 3. test
```

`npm install` also runs a `postinstall` step that:
- installs the Chromium browser for Playwright
- creates `.env` from `.env.example` if `.env` does not exist yet (an existing `.env` is never overwritten)

`.env` holds the site URL and the demo users. It is not committed to Git; `.env.example` shows the required keys:

| Variable | Description |
|---|---|
| `BASE_URL` | Site under test |
| `PASSWORD` | Password shared by all demo users |
| `STANDARD_USER`, `LOCKED_OUT_USER`, `PROBLEM_USER`, `PERFORMANCE_GLITCH_USER` | Demo usernames |

If a variable is missing, the run stops with a clear message naming it.

## Running the tests

| Command | What it does |
|---|---|
| `npm test` | Run all tests, headless, in parallel |
| `npm run test:smoke` | Run only the 5 critical `@smoke` tests (one per area) |
| `npm run test:regression` | Run the full `@regression` suite |
| `npm run test:headed` | Run all tests with a visible browser |
| `npm run test:ui` | Open Playwright UI mode (pick, watch and debug tests) |
| `npx playwright test tests/cart.spec.ts` | Run one spec file |
| `npx playwright test -g "TC-CHK-01"` | Run a single test by its ID |
| `npx playwright test --debug -g "TC-CHK-01"` | Debug a single test step by step |
| `npm run typecheck` | TypeScript type check without running tests |

## Tags

Every test is tagged with Playwright's `tag` option, so subsets can be run with `--grep`:

| Tag | Tests | When to run |
|---|---|---|
| `@smoke` | 5: the main happy path of each area (TC-LOGIN-01, TC-PROD-01, TC-CART-01, TC-CHK-01, TC-NAV-01) | Fast check on every change |
| `@regression` | All 30 (set once per `describe` block, inherited by its tests) | Full suite, before a release |

Tags also appear as labels in the HTML report.

## Continuous Integration

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs on every push and pull request to `main` (and manually from the **Actions** tab):

1. `npm ci`: installs dependencies, Chromium and `.env` (through `postinstall`)
2. Installs the browser's Linux system dependencies
3. `npm run typecheck`
4. `npm test`
5. Uploads the HTML report as a downloadable artifact, even when tests fail

No secrets are needed: the demo site's values come from `.env.example`.

## Viewing the report

After a run, open the built-in HTML report:

```bash
npm run report
```

For a failed test, the report includes a **screenshot**, a **video** and a **trace** (open the trace for a step-by-step timeline with DOM snapshots and network calls). Every failing test is retried once.

## Project structure

```
saucedemo-playwright/
├── .github/workflows/        # GitHub Actions CI pipeline
├── playwright.config.ts      # Runner config: parallel, retries, reporters, screenshots/video/trace
├── .env.example              # Template for .env (URL + users)
├── src/
│   ├── config/env.ts         # Loads .env and validates required variables
│   ├── pages/                # Page Object Model — one class per page
│   │   ├── BasePage.ts       #   shared base: path, goto(), urlPattern, header
│   │   ├── components/
│   │   │   └── HeaderComponent.ts  # menu, logout, reset, cart link and badge
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   ├── ProductDetailsPage.ts
│   │   ├── CartPage.ts
│   │   ├── CheckoutInfoPage.ts
│   │   ├── CheckoutOverviewPage.ts
│   │   └── CheckoutCompletePage.ts
│   ├── fixtures/
│   │   ├── index.ts          # Custom fixtures: injects page objects + "loggedIn" state
│   │   └── matchers.ts       # Custom matcher: expect(list).toBeSorted('asc' | 'desc')
│   ├── data/                 # Test data: users, product catalog, messages, checkout info
│   ├── types/index.ts        # Interfaces and enums (UserCredentials, Product, SortOption…)
│   └── utils/price.ts        # Price parsing and rounding helpers
└── tests/                    # Spec files, one per area
    ├── login.spec.ts
    ├── products.spec.ts
    ├── cart.spec.ts
    ├── checkout.spec.ts
    └── navigation.spec.ts
```

## Design decisions

- **Page Object Model.** Locators and actions live only in page classes. Tests read as user steps and contain no selectors.
- **Custom fixtures.** Page objects are injected into tests (`async ({ cartPage }) => …`). The `loggedIn` fixture logs in as `standard_user` and opens the inventory page, so tests that are not about login start from a ready state.
- **Locators.** `data-test` attributes via `getByTestId` (configured with `testIdAttribute: 'data-test'`), role-based locators where no test ID exists.
- **Assertions.** Playwright web-first assertions (auto-waiting). **Soft assertions** where several independent checks belong to one screen, so a single run reports all mismatches.
- **Custom matcher.** `toBeSorted('asc' | 'desc')` replaces repeated sort-and-compare code in the sorting tests and gives a clear failure message (expected vs. received order).
- **Independent tests.** Each test gets a fresh browser context, with no shared state, so `fullyParallel: true` is safe.
- **Type safety.** `strict` TypeScript, typed test data (`satisfies Record<string, Product>`), typed fixtures.

## Tech stack

- [Playwright Test](https://playwright.dev/) — test runner and browser automation
- TypeScript (strict mode)
- dotenv — environment variables
- Playwright HTML Reporter
- GitHub Actions — CI
