# QA Automation Portfolio

![Tests](https://github.com/andreiiiag07-gif/qa-automation-portfolio/actions/workflows/tests.yml/badge.svg)

A test automation project that covers three layers of web application quality, all running automatically in a CI pipeline:

| Layer | Tool | System under test |
| --- | --- | --- |
| End-to-end UI tests | Playwright + TypeScript | [SauceDemo](https://www.saucedemo.com) web shop |
| REST API tests | Playwright API testing | [Restful Booker](https://restful-booker.herokuapp.com) API |
| Performance tests | k6 | [QuickPizza](https://quickpizza.grafana.com) demo app |
| CI | GitHub Actions | runs on every push, pull request and weekly |

## What is tested

**E2E (UI)** – `tests/e2e/`
- Login: valid user, locked-out user, wrong password, wrong username, empty fields (data-driven)
- Inventory: product list, sorting by price and by name, cart badge when adding and removing items
- Cart: an added product appears in the cart; removing one product leaves the other in place
- Checkout: full order flow with a price-total check, required-field validation

**API** – `tests/api/`
- Full CRUD flow on bookings: create, read, full update (PUT), partial update (PATCH), delete
- Booking list and a 404 for a booking that does not exist
- Authentication: token generation, rejected update without a token, invalid credentials
- Delete without a token is rejected (403), and a follow-up GET confirms the booking still exists

**Performance** – `k6/`
- Ramp-up to 5 virtual users on two endpoints, with pass/fail thresholds:
  - fewer than 1% failed requests
  - 95% of requests under 800 ms

## Project structure

```
├── .github/workflows/tests.yml   # CI pipeline (Playwright + k6 jobs)
├── pages/                        # Page Object Model classes
├── tests/
│   ├── e2e/                      # UI tests
│   └── api/                      # API tests
├── test-data/                    # Test users and input data
├── k6/                           # Performance test scripts
└── playwright.config.ts          # Two projects: e2e and api
```

## Design choices

- **Page Object Model** keeps selectors and page actions out of the tests, so a UI change is fixed in one place.
- **Stable selectors** (`data-test` attributes and roles) instead of CSS classes or paths.
- **Two Playwright projects** (`e2e` and `api`) with their own base URLs; they can run separately, and CI runs both into a single HTML report.
- **Failure evidence**: traces, screenshots and videos are kept only for failed tests; the HTML report is uploaded as a CI artifact.
- **Thresholds in k6** turn the load test into a pass/fail check instead of just a measurement.

## Run locally

Requirements: [Node.js](https://nodejs.org) 20+ and, for performance tests, [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/).

```bash
npm install
npx playwright install chromium

npm run test:e2e     # UI tests
npm run test:api     # API tests
npm test             # both
npm run test:perf    # k6 load test
npm run report       # open the last HTML report
```

## Author

**Marius-Andrei Alexandru** – Test Automation Engineer
[LinkedIn](https://www.linkedin.com/in/marius-andrei-alexandru/)
